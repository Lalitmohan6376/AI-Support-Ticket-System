import gc
import os
import pickle
import threading

os.environ.setdefault("CUDA_VISIBLE_DEVICES", "-1")
os.environ.setdefault("TF_CPP_MIN_LOG_LEVEL", "3")
os.environ.setdefault("TF_ENABLE_ONEDNN_OPTS", "0")

import joblib
import numpy as np
import pandas as pd

BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
MODELS_DIR = os.path.join(BASE_DIR, "models")

CATEGORY_CLASSES = [
    "Billing Inquiry",
    "Cancellation Request",
    "Product Inquiry",
    "Refund Request",
    "Technical Support"
]

_lock = threading.Lock()
_light_loaded = False
_keras_loaded = False
_keras_failed = False

spam_model = None
csat_model = None
tokenizer = None
priority_encoder = None
priority_model = None
category_model = None


def _ensure_light_models():
    global _light_loaded, spam_model, csat_model, tokenizer, priority_encoder
    if _light_loaded:
        return
    with _lock:
        if _light_loaded:
            return
        spam_model = joblib.load(os.path.join(MODELS_DIR, "ticket_spam_detector.joblib"))
        csat_model = joblib.load(os.path.join(MODELS_DIR, "customer_satisfaction_model.joblib"))
        with open(os.path.join(MODELS_DIR, "priority_tokenizer.pkl"), "rb") as f:
            tokenizer = pickle.load(f)
        with open(os.path.join(MODELS_DIR, "priority_label_encoder.pkl"), "rb") as f:
            priority_encoder = pickle.load(f)
        _light_loaded = True


def _ensure_keras_models():
    global _keras_loaded, _keras_failed, priority_model, category_model
    if _keras_loaded or _keras_failed:
        return
    with _lock:
        if _keras_loaded or _keras_failed:
            return
        try:
            import keras
            priority_model = keras.models.load_model(
                os.path.join(MODELS_DIR, "ticket_priority_bilstm.keras"),
                compile=False,
            )
            category_model = keras.models.load_model(
                os.path.join(MODELS_DIR, "ticket_category_bilstm.keras"),
                compile=False,
            )
            gc.collect()
            _keras_loaded = True
        except Exception:
            _keras_failed = True


def _fallback_priority(text_lower):
    if any(k in text_lower for k in ("504", "outage", "down", "critical", "urgent", "crash", "timeout", "failed")):
        return "high", 84.0
    if any(k in text_lower for k in ("duplicate", "invoice", "refund", "billing", "error", "issue")):
        return "medium", 76.0
    return "low", 72.0


def _fallback_category(text_lower, default_cat="Technical Support"):
    if any(k in text_lower for k in ("invoice", "gst", "billing", "charged", "payment")):
        return "Billing Inquiry", 82.0
    if any(k in text_lower for k in ("refund", "money back", "reimburse")):
        return "Refund Request", 82.0
    if any(k in text_lower for k in ("cancel", "unsubscribe", "close account")):
        return "Cancellation Request", 80.0
    if any(k in text_lower for k in ("plan", "feature", "pricing", "support okta", "upgrade")):
        return "Product Inquiry", 78.0
    if default_cat in CATEGORY_CLASSES:
        return default_cat, 78.0
    return "Technical Support", 78.0


def predict_ticket(text, age=30, fallback_category="Technical Support"):
    text_clean = str(text or "").strip() or "General support inquiry"
    text_lower = text_clean.lower()

    _ensure_light_models()

    spam_pred = int(spam_model.predict([text_clean])[0])
    spam_prob = float(spam_model.predict_proba([text_clean])[0][1])
    is_spam = bool(spam_pred == 1)

    _ensure_keras_models()

    if _keras_loaded and priority_model is not None and category_model is not None:
        from tensorflow.keras.preprocessing.sequence import pad_sequences

        p_seq = pad_sequences(tokenizer.texts_to_sequences([text_clean]), maxlen=160)
        p_pred = priority_model.predict(p_seq, verbose=0)[0]
        p_idx = int(np.argmax(p_pred))
        priority = str(priority_encoder.inverse_transform([p_idx])[0])
        priority_conf = float(np.max(p_pred)) * 100.0

        c_seq = np.array(pad_sequences(tokenizer.texts_to_sequences([text_clean]), maxlen=120))
        c_seq[c_seq >= 20000] = 0
        c_pred = category_model.predict(c_seq, verbose=0)[0]
        c_idx = int(np.argmax(c_pred))
        category = CATEGORY_CLASSES[c_idx]
        category_conf = float(np.max(c_pred)) * 100.0
    else:
        priority, priority_conf = _fallback_priority(text_lower)
        category, category_conf = _fallback_category(text_lower, fallback_category)

    csat_df = pd.DataFrame([{
        "Ticket_Text": text_clean,
        "Ticket Type": category,
        "Ticket Priority": priority.capitalize(),
        "Ticket Channel": "Email",
        "Customer Age": age
    }])
    csat = int(csat_model.predict(csat_df)[0])

    return {
        "is_spam": is_spam,
        "spam_probability": round(spam_prob * 100, 2),
        "priority": priority,
        "priority_confidence": round(priority_conf, 2),
        "category": category,
        "category_confidence": round(category_conf, 2),
        "csat_rating": csat
    }
