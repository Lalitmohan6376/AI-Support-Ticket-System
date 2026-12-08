import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { API_BASE_URL } from '../config';
import {
  FilePlus2,
  LayoutDashboard,
  ArrowRight,
  Sparkles,
  CheckCircle2,
  Cpu,
  ShieldCheck,
  Gauge,
  Star
} from 'lucide-react';
import './LandingPage.css';

export default function LandingPage() {
  const navigate = useNavigate();

  useEffect(() => {
    fetch(`${API_BASE_URL}/api/health`).catch(() => {});
  }, []);

  return (
    <div className="landing-viewport">
      <div className="bg-grid-overlay"></div>
      <div className="ambient-spot spot-top"></div>
      <div className="ambient-spot spot-bottom"></div>

      <div className="landing-shell">
        <header className="brand-header">
          <div className="brand-mark">
            <div className="brand-icon-box">
              <Sparkles size={18} />
            </div>
            <div className="brand-title-group">
              <span className="brand-name">SupportAI</span>
              <span className="brand-sub">Ticket Triage System</span>
            </div>
          </div>

          <div className="system-live-pill">
            <span className="dot-pulse"></span>
            <span>AI Classification Engine Ready</span>
          </div>
        </header>

        <main className="content-core">
          <div className="hero-badge">
            <Cpu size={13} />
            <span>BiLSTM Neural Routing • Spam Shield • CSAT Forecast</span>
          </div>

          <h1 className="headline">
            AI Support <span className="headline-accent">Ticket Classification</span>
          </h1>
          <p className="sub-headline">
            Select a dedicated workspace below. Raise a support request for instant neural triage,
            or open the operations dashboard to inspect live predictions and manage tickets.
          </p>

          <div className="cards-wrapper">
            <article
              className="portal-card card-intake"
              onClick={() => navigate('/submit-ticket')}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => e.key === 'Enter' && navigate('/submit-ticket')}
            >
              <div className="card-glow-border"></div>
              <div className="card-top-row">
                <div className="card-icon-box cyan">
                  <FilePlus2 size={24} strokeWidth={1.85} />
                </div>
                <span className="card-tag intake">Ticket Form</span>
              </div>

              <h2>Raise Support Ticket</h2>
              <p>
                Describe your issue and let our AI pipeline automatically classify category, assign
                priority, screen for spam, and estimate satisfaction.
              </p>

              <ul className="card-features">
                <li className="feature-item">
                  <CheckCircle2 size={15} />
                  <span>Instant AI category &amp; priority scoring</span>
                </li>
                <li className="feature-item">
                  <CheckCircle2 size={15} />
                  <span>Category dropdown with AI verification</span>
                </li>
                <li className="feature-item">
                  <CheckCircle2 size={15} />
                  <span>Direct submission without login friction</span>
                </li>
              </ul>

              <div className="card-footer-action">
                <span>Open Ticket Form</span>
                <ArrowRight size={16} />
              </div>
            </article>

            <article
              className="portal-card card-dashboard"
              onClick={() => navigate('/dashboard')}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => e.key === 'Enter' && navigate('/dashboard')}
            >
              <div className="card-glow-border"></div>
              <div className="card-top-row">
                <div className="card-icon-box indigo">
                  <LayoutDashboard size={24} strokeWidth={1.85} />
                </div>
                <span className="card-tag dashboard">Live Console</span>
              </div>

              <h2>Operations Dashboard</h2>
              <p>
                Inspect classified tickets, visualize category and priority distributions, manage
                quarantined spam, and update ticket statuses in real time.
              </p>

              <ul className="card-features">
                <li className="feature-item">
                  <CheckCircle2 size={15} />
                  <span>Real-time queue &amp; visual analytics charts</span>
                </li>
                <li className="feature-item">
                  <CheckCircle2 size={15} />
                  <span>AI confidence inspector &amp; internal notes</span>
                </li>
                <li className="feature-item">
                  <CheckCircle2 size={15} />
                  <span>Automated spam quarantine management</span>
                </li>
              </ul>

              <div className="card-footer-action">
                <span>Open Dashboard</span>
                <ArrowRight size={16} />
              </div>
            </article>
          </div>
        </main>

        <footer className="models-footer">
          <div className="model-chip">
            <Cpu size={13} />
            <span>Category BiLSTM</span>
          </div>
          <div className="model-chip">
            <Gauge size={13} />
            <span>Priority BiLSTM</span>
          </div>
          <div className="model-chip">
            <ShieldCheck size={13} />
            <span>Spam Gatekeeper</span>
          </div>
          <div className="model-chip">
            <Star size={13} />
            <span>CSAT Predictor</span>
          </div>
        </footer>
      </div>
    </div>
  );
}
