import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowUpRight,
  CheckCircle2,
  ShieldAlert,
  ShieldCheck,
  Star,
  LayoutDashboard,
  Sparkles,
  Wand2,
  AlertTriangle
} from 'lucide-react';
import './UserTicketForm.css';

const SAMPLE_PRESETS = [
  {
    label: 'DB Outage',
    name: 'Aarav Mehta',
    department: 'Engineering',
    age: '29',
    subject: 'Production API returning 504 Gateway Timeout',
    description:
      'Critical issue in production cluster: PostgreSQL read replica connection pool exhausted causing checkout failures for all enterprise users.'
  },
  {
    label: 'Billing Issue',
    name: 'Neha Kapoor',
    department: 'Billing & Finance',
    age: '34',
    subject: 'Duplicate invoice charge on annual renewal',
    description:
      'Our October enterprise subscription invoice was charged twice on the corporate card. Need ledger reconciliation and credit memo.'
  },
  {
    label: 'Refund Request',
    name: 'Kabir Joshi',
    department: 'Product Operations',
    age: '26',
    subject: 'Requesting refund for cancelled add-on seats',
    description:
      'We downgraded 12 unused seats within the 7-day grace window and would like a prorated refund processed back to our account.'
  },
  {
    label: 'Spam Test',
    name: 'External Bot',
    department: 'General Admin',
    age: '30',
    subject: 'URGENT WINNER: Claim your free $1000 gift card now!!!',
    description:
      'Congratulations! Click http://free-prize-claim-fast.top immediately to claim your exclusive cash reward before it expires today!'
  }
];

export default function UserTicketForm() {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    name: '',
    department: 'IT Support',
    age: '28',
    subject: '',
    description: ''
  });

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [ticketResult, setTicketResult] = useState(null);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errorMsg) setErrorMsg('');
  };

  const applyPreset = (preset) => {
    setFormData({
      name: preset.name,
      department: preset.department,
      age: preset.age,
      subject: preset.subject,
      description: preset.description
    });
    setErrorMsg('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    setErrorMsg('');

    try {
      const res = await fetch('http://localhost:8000/api/tickets/create', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      });

      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        throw new Error(errData.error || 'Failed to classify and submit ticket.');
      }

      const data = await res.json();
      setTicketResult(data);
    } catch (err) {
      setErrorMsg(
        err.message || 'Unable to connect to the AI classification backend on port 8000.'
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const resetForm = () => {
    setTicketResult(null);
    setErrorMsg('');
    setFormData({
      name: '',
      department: 'IT Support',
      age: '28',
      subject: '',
      description: ''
    });
  };

  return (
    <div className="portal-container">
      <div className="bg-grid-subtle"></div>
      <div className="bg-aurora aurora-1"></div>
      <div className="bg-aurora aurora-2"></div>

      <div className="form-frame">
        <header className="form-top-bar">
          <button className="nav-back-button" onClick={() => navigate('/')}>
            <ArrowLeft size={16} />
            <span>Back to Hub</span>
          </button>

          <div className="top-bar-right">
            <span className="step-pill">
              <Sparkles size={12} />
              <span>AI Ticket Intake</span>
            </span>
            <button className="nav-switch-button" onClick={() => navigate('/dashboard')}>
              <LayoutDashboard size={15} />
              <span>Dashboard</span>
            </button>
          </div>
        </header>

        <div className="glass-canvas">
          <div className="edge-lighting"></div>

          {!ticketResult ? (
            <>
              <div className="form-intro">
                <h2>Raise a Support Ticket</h2>
                <p>
                  Submit your request below. Our BiLSTM &amp; ML pipeline will instantly predict
                  category, priority, spam risk, and expected CSAT score.
                </p>
              </div>

              <div className="preset-bar">
                <span className="preset-label">
                  <Wand2 size={13} />
                  <span>Quick Test Presets:</span>
                </span>
                <div className="preset-chips">
                  {SAMPLE_PRESETS.map((preset) => (
                    <button
                      key={preset.label}
                      type="button"
                      className="preset-chip"
                      onClick={() => applyPreset(preset)}
                    >
                      {preset.label}
                    </button>
                  ))}
                </div>
              </div>

              {errorMsg && (
                <div className="form-error-banner">
                  <AlertTriangle size={16} />
                  <span>{errorMsg}</span>
                </div>
              )}

              <form onSubmit={handleSubmit} className="pure-form">
                <div className="input-grid-triple">
                  <div className="input-cell">
                    <label>Requester Name</label>
                    <input
                      type="text"
                      name="name"
                      required
                      placeholder="Jane Cooper"
                      value={formData.name}
                      onChange={handleInputChange}
                    />
                  </div>

                  <div className="input-cell">
                    <label>Department</label>
                    <div className="select-wrapper">
                      <select
                        name="department"
                        value={formData.department}
                        onChange={handleInputChange}
                      >
                        <option value="IT Support">IT Support</option>
                        <option value="Billing & Finance">Billing &amp; Finance</option>
                        <option value="Product Operations">Product Operations</option>
                        <option value="Engineering">Engineering</option>
                        <option value="Infrastructure">Infrastructure</option>
                        <option value="General Admin">General Admin</option>
                      </select>
                    </div>
                  </div>

                  <div className="input-cell">
                    <label>Customer Age</label>
                    <input
                      type="number"
                      name="age"
                      min="18"
                      max="100"
                      required
                      value={formData.age}
                      onChange={handleInputChange}
                    />
                  </div>
                </div>

                <div className="input-cell">
                  <div className="label-counter-row">
                    <label>Ticket Subject</label>
                    <span className="counter-tag">{formData.subject.length}/200</span>
                  </div>
                  <input
                    type="text"
                    name="subject"
                    required
                    maxLength={200}
                    placeholder="Concise summary of the issue or inquiry"
                    value={formData.subject}
                    onChange={handleInputChange}
                  />
                </div>

                <div className="input-cell">
                  <div className="label-counter-row">
                    <label>Problem Description</label>
                    <span className="counter-tag">{formData.description.length}/3000</span>
                  </div>
                  <textarea
                    name="description"
                    required
                    rows={5}
                    maxLength={3000}
                    placeholder="Describe symptoms, error codes, billing details, or steps to reproduce..."
                    value={formData.description}
                    onChange={handleInputChange}
                  ></textarea>
                </div>

                <button type="submit" className="action-submit-btn" disabled={isSubmitting}>
                  <span>{isSubmitting ? 'Analyzing & Classifying...' : 'Classify & Submit Ticket'}</span>
                  <ArrowUpRight size={18} />
                </button>
              </form>
            </>
          ) : (
            <div className="status-terminal">
              <div className={`terminal-icon ${ticketResult.is_spam ? 'danger' : 'success'}`}>
                {ticketResult.is_spam ? <ShieldAlert size={34} /> : <CheckCircle2 size={34} />}
              </div>

              <div className="terminal-title-row">
                <span className="ticket-code-pill">{ticketResult.ticket_number}</span>
                <span
                  className={`status-badge-pill ${
                    ticketResult.is_spam ? 'quarantined' : 'open'
                  }`}
                >
                  {ticketResult.status || 'Open'}
                </span>
              </div>

              <h3>
                {ticketResult.is_spam
                  ? 'Flagged & Quarantined by Spam Shield'
                  : 'Ticket Classified & Logged'}
              </h3>
              <p>
                {ticketResult.is_spam
                  ? 'Our AI security gatekeeper detected suspicious patterns and isolated this ticket in quarantine.'
                  : 'Your ticket has been analyzed by our neural classification models and added to the live operations queue.'}
              </p>

              <div className="telemetry-grid">
                <div className="telemetry-card-item">
                  <span className="telemetry-caption">AI Category</span>
                  <span className="telemetry-chip">
                    {ticketResult.category || 'Technical Support'}
                  </span>
                  {typeof ticketResult.category_confidence === 'number' && (
                    <div className="confidence-row">
                      <div className="confidence-track">
                        <div
                          className="confidence-fill cyan"
                          style={{ width: `${Math.min(100, ticketResult.category_confidence)}%` }}
                        ></div>
                      </div>
                      <span className="confidence-val">{ticketResult.category_confidence}%</span>
                    </div>
                  )}
                </div>

                <div className="telemetry-card-item">
                  <span className="telemetry-caption">AI Priority</span>
                  <span
                    className={`telemetry-priority ${(
                      ticketResult.priority || 'medium'
                    ).toLowerCase()}`}
                  >
                    {(ticketResult.priority || 'Medium').toUpperCase()}
                  </span>
                  {typeof ticketResult.priority_confidence === 'number' && (
                    <div className="confidence-row">
                      <div className="confidence-track">
                        <div
                          className="confidence-fill indigo"
                          style={{ width: `${Math.min(100, ticketResult.priority_confidence)}%` }}
                        ></div>
                      </div>
                      <span className="confidence-val">{ticketResult.priority_confidence}%</span>
                    </div>
                  )}
                </div>

                <div className="telemetry-card-item">
                  <span className="telemetry-caption">Security Screening</span>
                  <span
                    className={`security-inline ${ticketResult.is_spam ? 'danger' : 'clean'}`}
                  >
                    {ticketResult.is_spam ? (
                      <ShieldAlert size={15} />
                    ) : (
                      <ShieldCheck size={15} />
                    )}
                    <span>{ticketResult.is_spam ? 'Spam Detected' : 'Verified Clean'}</span>
                  </span>
                  {typeof ticketResult.spam_probability === 'number' && (
                    <span className="sub-metric">
                      Spam probability: {ticketResult.spam_probability}%
                    </span>
                  )}
                </div>

                <div className="telemetry-card-item">
                  <span className="telemetry-caption">Predicted CSAT</span>
                  <div className="telemetry-csat">
                    <div className="stars-row">
                      {[1, 2, 3, 4, 5].map((n) => (
                        <Star
                          key={n}
                          size={15}
                          className={
                            n <= (ticketResult.csat_rating || 4) ? 'star-fill' : 'star-empty'
                          }
                        />
                      ))}
                    </div>
                    <span>{ticketResult.csat_rating || 4} / 5</span>
                  </div>
                  <span className="sub-metric">Estimated satisfaction</span>
                </div>
              </div>

              <div className="terminal-actions">
                <button className="btn-terminal-primary" onClick={() => navigate('/dashboard')}>
                  <LayoutDashboard size={16} />
                  <span>View in Dashboard</span>
                </button>
                <button className="btn-terminal-ghost" onClick={resetForm}>
                  Raise Another Ticket
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
