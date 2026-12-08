import { useState, useEffect, useMemo, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Inbox,
  ShieldAlert,
  RefreshCw,
  Search,
  X,
  Eye,
  Trash2,
  Menu,
  Clock,
  AlertCircle,
  Star,
  Send,
  MessageSquare,
  Plus,
  Home,
  Sparkles,
  Cpu,
  BarChart3,
  PieChart as PieChartIcon
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  PieChart,
  Pie,
  Cell
} from 'recharts';
import { API_BASE_URL } from '../config';
import './StaffDashboard.css';

const PRIORITY_COLORS = {
  High: '#EF4444',
  Medium: '#F59E0B',
  Low: '#10B981'
};

export default function StaffDashboard() {
  const navigate = useNavigate();

  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [apiError, setApiError] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [priorityFilter, setPriorityFilter] = useState('All');
  const [selectedTicket, setSelectedTicket] = useState(null);
  const [newNote, setNewNote] = useState('');
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [activeTab, setActiveTab] = useState('all');

  const fetchTickets = useCallback(async (isManual = false) => {
    if (isManual) setRefreshing(true);
    try {
      const res = await fetch(`${API_BASE_URL}/api/tickets`);
      if (!res.ok) {
        throw new Error(`API returned status ${res.status}`);
      }
      const data = await res.json();
      setTickets(data);
      setApiError('');
    } catch (err) {
      console.error(err);
      setApiError(
        'Cannot reach backend API right now. If Render is waking up, wait a few seconds and click Refresh.'
      );
    } finally {
      setLoading(false);
      if (isManual) setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    let timerId = null;

    const pollTickets = async () => {
      try {
        const res = await fetch(`${API_BASE_URL}/api/tickets`);
        if (!res.ok) {
          throw new Error(`API returned status ${res.status}`);
        }
        const data = await res.json();
        if (active) {
          setTickets(data);
          setApiError('');
        }
      } catch (err) {
        console.error(err);
        if (active) {
          setApiError(
            'Cannot reach backend API right now. If Render is waking up, wait a few seconds and click Refresh.'
          );
        }
      } finally {
        if (active) {
          setLoading(false);
          timerId = setTimeout(pollTickets, 8000);
        }
      }
    };

    pollTickets();

    return () => {
      active = false;
      if (timerId) clearTimeout(timerId);
    };
  }, []);

  const handleStatusChange = async (ticketId, nextStatus) => {
    setTickets((prev) =>
      prev.map((t) => (t.id === ticketId ? { ...t, status: nextStatus } : t))
    );
    if (selectedTicket && selectedTicket.id === ticketId) {
      setSelectedTicket((prev) => ({ ...prev, status: nextStatus }));
    }

    try {
      await fetch(`${API_BASE_URL}/api/tickets/${ticketId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: nextStatus })
      });
    } catch (err) {
      console.error(err);
    }
  };

  const handleDelete = async (e, ticketId) => {
    if (e) e.stopPropagation();

    setTickets((prev) => prev.filter((t) => t.id !== ticketId));
    if (selectedTicket && selectedTicket.id === ticketId) {
      setSelectedTicket(null);
    }

    try {
      await fetch(`${API_BASE_URL}/api/tickets/${ticketId}`, {
        method: 'DELETE'
      });
    } catch (err) {
      console.error(err);
    }
  };

  const handleDeleteAll = async () => {
    if (tickets.length === 0) return;

    setTickets([]);
    setSelectedTicket(null);

    try {
      await fetch(`${API_BASE_URL}/api/tickets/clear`, {
        method: 'DELETE'
      });
    } catch (err) {
      console.error(err);
    }
  };

  const handleAddNote = async (e) => {
    e.preventDefault();
    if (!newNote.trim() || !selectedTicket) return;

    const noteText = newNote.trim();
    const updatedNotes = [...(selectedTicket.notes || []), noteText];

    setSelectedTicket((prev) => ({ ...prev, notes: updatedNotes }));
    setTickets((prev) =>
      prev.map((t) => (t.id === selectedTicket.id ? { ...t, notes: updatedNotes } : t))
    );
    setNewNote('');

    try {
      await fetch(`${API_BASE_URL}/api/tickets/${selectedTicket.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ note: noteText })
      });
    } catch (err) {
      console.error(err);
    }
  };

  const filteredTickets = tickets.filter((t) => {
    if (activeTab === 'quarantine' && !t.is_spam) return false;
    if (activeTab === 'all' && t.is_spam && statusFilter !== 'Quarantined') return false;

    if (statusFilter !== 'All' && t.status !== statusFilter) return false;
    if (
      priorityFilter !== 'All' &&
      t.priority?.toLowerCase() !== priorityFilter.toLowerCase()
    ) {
      return false;
    }

    if (searchTerm.trim()) {
      const q = searchTerm.toLowerCase();
      const matchNumber = t.ticket_number?.toLowerCase().includes(q);
      const matchSubject = t.subject?.toLowerCase().includes(q);
      const matchName = t.requester_name?.toLowerCase().includes(q);
      const matchDept = t.department?.toLowerCase().includes(q);
      const matchCategory = t.category?.toLowerCase().includes(q);
      return matchNumber || matchSubject || matchName || matchDept || matchCategory;
    }
    return true;
  });

  const totalCount = tickets.length;
  const pendingCount = tickets.filter((t) => t.status === 'Open').length;
  const highPriorityCount = tickets.filter(
    (t) => t.priority?.toLowerCase() === 'high' && !t.is_spam
  ).length;
  const spamCount = tickets.filter((t) => t.is_spam).length;

  const categoryChartData = useMemo(() => {
    const counts = {};
    tickets.forEach((t) => {
      const cat = t.category || 'General';
      const shortLabel = cat.replace(' Inquiry', '').replace(' Request', '').replace(' Support', '');
      counts[shortLabel] = (counts[shortLabel] || 0) + 1;
    });
    return Object.entries(counts).map(([name, count]) => ({ name, count }));
  }, [tickets]);

  const priorityChartData = useMemo(() => {
    const map = { High: 0, Medium: 0, Low: 0 };
    tickets.forEach((t) => {
      const p = (t.priority || 'medium').toLowerCase();
      if (p === 'high') map.High += 1;
      else if (p === 'low') map.Low += 1;
      else map.Medium += 1;
    });
    return Object.entries(map)
      .filter(([, value]) => value > 0)
      .map(([name, value]) => ({ name, value, color: PRIORITY_COLORS[name] }));
  }, [tickets]);

  return (
    <div className="desk-shell">
      {mobileSidebarOpen && (
        <div className="desk-backdrop" onClick={() => setMobileSidebarOpen(false)}></div>
      )}

      <aside className={`desk-sidebar ${mobileSidebarOpen ? 'drawer-open' : ''}`}>
        <div className="desk-brand">
          <div className="brand-badge">
            <Sparkles size={18} />
          </div>
          <div className="brand-details">
            <h2>SupportAI</h2>
            <span>Classification Desk</span>
          </div>
          <button className="drawer-close-btn" onClick={() => setMobileSidebarOpen(false)}>
            <X size={18} />
          </button>
        </div>

        <nav className="desk-navigation">
          <span className="nav-section-label">Queues</span>
          <button
            className={`nav-link ${activeTab === 'all' ? 'active' : ''}`}
            onClick={() => {
              setActiveTab('all');
              setStatusFilter('All');
              setMobileSidebarOpen(false);
            }}
          >
            <Inbox size={18} />
            <span>Ticket Queue</span>
            <span className="badge-count">{totalCount - spamCount}</span>
          </button>

          <button
            className={`nav-link ${activeTab === 'quarantine' ? 'active' : ''}`}
            onClick={() => {
              setActiveTab('quarantine');
              setStatusFilter('All');
              setMobileSidebarOpen(false);
            }}
          >
            <ShieldAlert size={18} />
            <span>Spam Quarantine</span>
            {spamCount > 0 && <span className="badge-count danger">{spamCount}</span>}
          </button>

          <span className="nav-section-label workspace-label">Workspace</span>
          <button
            className="nav-link"
            onClick={() => {
              setMobileSidebarOpen(false);
              navigate('/submit-ticket');
            }}
          >
            <Plus size={18} />
            <span>Raise New Ticket</span>
          </button>

          <button
            className="nav-link"
            onClick={() => {
              setMobileSidebarOpen(false);
              navigate('/');
            }}
          >
            <Home size={18} />
            <span>Portal Hub</span>
          </button>
        </nav>

        <div className="desk-engine-card">
          <div className="engine-icon">
            <Cpu size={16} />
          </div>
          <div className="engine-text">
            <span className="engine-title">AI Pipeline Online</span>
            <span className="engine-sub">BiLSTM • Spam • CSAT</span>
          </div>
          <span className="engine-dot"></span>
        </div>
      </aside>

      <main className="desk-viewport">
        <header className="desk-header">
          <div className="header-left">
            <button
              className="mobile-menu-trigger"
              onClick={() => setMobileSidebarOpen(true)}
            >
              <Menu size={20} />
            </button>
            <div className="header-titles">
              <h1>
                {activeTab === 'quarantine'
                  ? 'Spam Quarantine Queue'
                  : 'Ticket Operations Dashboard'}
              </h1>
              <p>Live AI triage, classification analytics, and queue resolution</p>
            </div>
          </div>

          <div className="header-right">
            <div className="pulse-indicator">
              <span className="beacon-ring"></span>
              <span className="beacon-text">Live Sync</span>
            </div>
            <button
              className={`refresh-btn ${refreshing ? 'spinning' : ''}`}
              onClick={() => fetchTickets(true)}
              title="Refresh queue"
            >
              <RefreshCw size={15} />
              <span>Refresh</span>
            </button>
            <button
              className="delete-all-btn"
              onClick={handleDeleteAll}
              disabled={tickets.length === 0}
              title="Delete all tickets"
            >
              <Trash2 size={15} />
              <span>Delete All</span>
            </button>
            <button
              className="primary-cta-btn"
              onClick={() => navigate('/submit-ticket')}
            >
              <Plus size={16} />
              <span>Raise Ticket</span>
            </button>
          </div>
        </header>

        {apiError && (
          <div className="dashboard-error-banner">
            <AlertCircle size={16} />
            <span>{apiError}</span>
            <button onClick={() => fetchTickets(true)}>Retry</button>
          </div>
        )}

        <section className="stats-row">
          <div className="stat-card">
            <div className="stat-top">
              <span className="stat-title">Total Classified</span>
              <div className="stat-icon-wrap neutral">
                <Inbox size={17} />
              </div>
            </div>
            <div className="stat-number">{totalCount}</div>
            <span className="stat-footnote">Tickets processed by AI</span>
          </div>

          <div className="stat-card">
            <div className="stat-top">
              <span className="stat-title">Open Queue</span>
              <div className="stat-icon-wrap amber">
                <Clock size={17} />
              </div>
            </div>
            <div className="stat-number">{pendingCount}</div>
            <span className="stat-footnote">Awaiting resolution</span>
          </div>

          <div className="stat-card">
            <div className="stat-top">
              <span className="stat-title">High Priority</span>
              <div className="stat-icon-wrap red">
                <AlertCircle size={17} />
              </div>
            </div>
            <div className="stat-number">{highPriorityCount}</div>
            <span className="stat-footnote">Urgent active issues</span>
          </div>

          <div className="stat-card">
            <div className="stat-top">
              <span className="stat-title">Spam Blocked</span>
              <div className="stat-icon-wrap purple">
                <ShieldAlert size={17} />
              </div>
            </div>
            <div className="stat-number">{spamCount}</div>
            <span className="stat-footnote">Auto-quarantined threats</span>
          </div>
        </section>

        <section className="analytics-grid">
          <div className="chart-card">
            <div className="chart-card-head">
              <div className="chart-title-wrap">
                <BarChart3 size={16} />
                <h3>AI Category Breakdown</h3>
              </div>
              <span className="chart-sub">Predicted classes</span>
            </div>
            <div className="chart-body">
              {categoryChartData.length === 0 ? (
                <div className="chart-empty">No ticket data available</div>
              ) : (
                <ResponsiveContainer width="100%" height={175}>
                  <BarChart
                    data={categoryChartData}
                    margin={{ top: 8, right: 12, left: -22, bottom: 0 }}
                  >
                    <XAxis
                      dataKey="name"
                      tick={{ fill: '#94A3B8', fontSize: 11 }}
                      axisLine={{ stroke: '#1E293B' }}
                      tickLine={false}
                    />
                    <YAxis
                      allowDecimals={false}
                      tick={{ fill: '#64748B', fontSize: 11 }}
                      axisLine={false}
                      tickLine={false}
                    />
                    <Tooltip
                      cursor={{ fill: 'rgba(99, 102, 241, 0.08)' }}
                      contentStyle={{
                        backgroundColor: '#0B1020',
                        border: '1px solid rgba(255,255,255,0.12)',
                        borderRadius: '10px',
                        fontSize: '12px',
                        color: '#F8FAFC'
                      }}
                    />
                    <Bar dataKey="count" fill="#6366F1" radius={[6, 6, 0, 0]} maxBarSize={42} />
                  </BarChart>
                </ResponsiveContainer>
              )}
            </div>
          </div>

          <div className="chart-card">
            <div className="chart-card-head">
              <div className="chart-title-wrap">
                <PieChartIcon size={16} />
                <h3>Priority Distribution</h3>
              </div>
              <span className="chart-sub">BiLSTM urgency mix</span>
            </div>
            <div className="chart-body pie-layout">
              {priorityChartData.length === 0 ? (
                <div className="chart-empty">No ticket data available</div>
              ) : (
                <>
                  <div className="pie-wrapper">
                    <ResponsiveContainer width="100%" height={170}>
                      <PieChart>
                        <Pie
                          data={priorityChartData}
                          dataKey="value"
                          nameKey="name"
                          cx="50%"
                          cy="50%"
                          innerRadius={44}
                          outerRadius={68}
                          paddingAngle={4}
                        >
                          {priorityChartData.map((entry) => (
                            <Cell key={entry.name} fill={entry.color} stroke="none" />
                          ))}
                        </Pie>
                        <Tooltip
                          contentStyle={{
                            backgroundColor: '#0B1020',
                            border: '1px solid rgba(255,255,255,0.12)',
                            borderRadius: '10px',
                            fontSize: '12px',
                            color: '#F8FAFC'
                          }}
                        />
                      </PieChart>
                    </ResponsiveContainer>
                  </div>
                  <div className="pie-legend">
                    {priorityChartData.map((item) => (
                      <div key={item.name} className="legend-row">
                        <span
                          className="legend-dot"
                          style={{ backgroundColor: item.color }}
                        ></span>
                        <span className="legend-name">{item.name}</span>
                        <span className="legend-val">{item.value}</span>
                      </div>
                    ))}
                  </div>
                </>
              )}
            </div>
          </div>
        </section>

        <section className="control-toolbar">
          <div className="search-wrap">
            <Search size={17} className="search-icon" />
            <input
              type="text"
              placeholder="Search by ticket #, requester, department, subject, or category..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
            {searchTerm && (
              <button className="clear-search-btn" onClick={() => setSearchTerm('')}>
                <X size={14} />
              </button>
            )}
          </div>

          <div className="filter-controls">
            <div className="filter-pills-group">
              {['All', 'Open', 'In Progress', 'Resolved', 'Quarantined'].map((st) => (
                <button
                  key={st}
                  className={`status-pill-btn ${statusFilter === st ? 'selected' : ''}`}
                  onClick={() => setStatusFilter(st)}
                >
                  {st}
                </button>
              ))}
            </div>

            <select
              className="priority-filter-select"
              value={priorityFilter}
              onChange={(e) => setPriorityFilter(e.target.value)}
            >
              <option value="All">All Priorities</option>
              <option value="high">High Priority</option>
              <option value="medium">Medium Priority</option>
              <option value="low">Low Priority</option>
            </select>
          </div>
        </section>

        <section className="table-card">
          <div className="table-responsive-scroll">
            <table className="desk-table">
              <thead>
                <tr>
                  <th>Ticket</th>
                  <th>Requester &amp; Selected</th>
                  <th>AI Category</th>
                  <th>Priority</th>
                  <th>Security</th>
                  <th>CSAT</th>
                  <th>Status</th>
                  <th className="align-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr>
                    <td colSpan="8" className="empty-message-cell">
                      Loading classified support tickets...
                    </td>
                  </tr>
                ) : filteredTickets.length === 0 ? (
                  <tr>
                    <td colSpan="8" className="empty-message-cell">
                      No matching tickets found.
                    </td>
                  </tr>
                ) : (
                  filteredTickets.map((t) => (
                    <tr
                      key={t.id}
                      className="ticket-table-row"
                      onClick={() => setSelectedTicket(t)}
                    >
                      <td className="cell-ticket-id">
                        <span className="code-tag">{t.ticket_number}</span>
                        <span
                          className="ticket-subject-preview"
                          title={
                            t.subject && t.subject !== 'Support Request'
                              ? t.subject
                              : t.description
                          }
                        >
                          {t.subject && t.subject !== 'Support Request'
                            ? t.subject
                            : t.description}
                        </span>
                        <span className="timestamp-text">{t.created_at}</span>
                      </td>

                      <td className="cell-requester">
                        <span className="requester-name">{t.requester_name}</span>
                        <span className="requester-dept">{t.department || 'IT Support'}</span>
                      </td>

                      <td className="cell-category">
                        <div className="stacked-metric">
                          <span className="category-pill">
                            {t.category || 'General Support'}
                          </span>
                          {typeof t.category_confidence === 'number' && (
                            <span className="conf-mini">{t.category_confidence}% conf</span>
                          )}
                        </div>
                      </td>

                      <td className="cell-priority">
                        <div className="stacked-metric">
                          <span className={`priority-pill ${t.priority?.toLowerCase()}`}>
                            {(t.priority || 'medium').toUpperCase()}
                          </span>
                          {typeof t.priority_confidence === 'number' && (
                            <span className="conf-mini">{t.priority_confidence}% conf</span>
                          )}
                        </div>
                      </td>

                      <td className="cell-security">
                        {t.is_spam ? (
                          <span className="security-tag danger">Flagged</span>
                        ) : (
                          <span className="security-tag clean">Clean</span>
                        )}
                      </td>

                      <td className="cell-rating">
                        <div className="rating-wrap">
                          <Star size={13} className="star-icon" />
                          <span>{t.csat_rating || 3}/5</span>
                        </div>
                      </td>

                      <td className="cell-status" onClick={(e) => e.stopPropagation()}>
                        <select
                          className={`status-dropdown-pill ${t.status
                            ?.toLowerCase()
                            .replace(' ', '-')}`}
                          value={t.status || 'Open'}
                          onChange={(e) => handleStatusChange(t.id, e.target.value)}
                        >
                          <option value="Open">Open</option>
                          <option value="In Progress">In Progress</option>
                          <option value="Resolved">Resolved</option>
                          <option value="Quarantined">Quarantined</option>
                        </select>
                      </td>

                      <td
                        className="cell-actions align-right"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <button
                          className="action-icon-button"
                          onClick={() => setSelectedTicket(t)}
                          title="Inspect Details"
                        >
                          <Eye size={15} />
                        </button>
                        <button
                          className="action-icon-button delete"
                          onClick={(e) => handleDelete(e, t.id)}
                          title="Delete Ticket"
                        >
                          <Trash2 size={15} />
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </section>
      </main>

      {selectedTicket && (
        <div className="modal-overlay" onClick={() => setSelectedTicket(null)}>
          <div className="inspector-card" onClick={(e) => e.stopPropagation()}>
            <div className="inspector-head">
              <div className="inspector-head-title">
                <span className="code-tag">{selectedTicket.ticket_number}</span>
                <h3>
                  {selectedTicket.subject && selectedTicket.subject !== 'Support Request'
                    ? selectedTicket.subject
                    : selectedTicket.department || 'Support Ticket'}
                </h3>
              </div>
              <button
                className="inspector-close-btn"
                onClick={() => setSelectedTicket(null)}
              >
                <X size={18} />
              </button>
            </div>

            <div className="inspector-content">
              <div className="inspector-meta-bar">
                <div className="meta-pair">
                  <span className="meta-label">Requester</span>
                  <span className="meta-val">{selectedTicket.requester_name}</span>
                </div>
                <div className="meta-pair">
                  <span className="meta-label">Selected Category</span>
                  <span className="meta-val">{selectedTicket.department || 'Technical Support'}</span>
                </div>
                <div className="meta-pair">
                  <span className="meta-label">Logged At</span>
                  <span className="meta-val">{selectedTicket.created_at}</span>
                </div>
              </div>

              <div className="inspector-section">
                <h4>Problem Description</h4>
                <div className="description-text-box">{selectedTicket.description}</div>
              </div>

              <div className="inspector-section">
                <h4>AI Classification Breakdown</h4>
                <div className="attributes-grid">
                  <div className="attribute-card">
                    <span className="attr-label">Predicted Category</span>
                    <span className="attr-value">
                      {selectedTicket.category || 'General Support'}
                    </span>
                    {typeof selectedTicket.category_confidence === 'number' && (
                      <span className="attr-sub">
                        Confidence: {selectedTicket.category_confidence}%
                      </span>
                    )}
                  </div>
                  <div className="attribute-card">
                    <span className="attr-label">Predicted Priority</span>
                    <span
                      className={`attr-value priority-${selectedTicket.priority?.toLowerCase()}`}
                    >
                      {(selectedTicket.priority || 'Medium').toUpperCase()}
                    </span>
                    {typeof selectedTicket.priority_confidence === 'number' && (
                      <span className="attr-sub">
                        Confidence: {selectedTicket.priority_confidence}%
                      </span>
                    )}
                  </div>
                  <div className="attribute-card">
                    <span className="attr-label">Security Screening</span>
                    <span
                      className={`attr-value ${
                        selectedTicket.is_spam ? 'security-danger' : 'security-clean'
                      }`}
                    >
                      {selectedTicket.is_spam ? 'Suspicious / Flagged' : 'Verified Clean'}
                    </span>
                    {typeof selectedTicket.spam_probability === 'number' && (
                      <span className="attr-sub">
                        Spam score: {selectedTicket.spam_probability}%
                      </span>
                    )}
                  </div>
                  <div className="attribute-card">
                    <span className="attr-label">Predicted CSAT</span>
                    <span className="attr-value rating-val">
                      <Star size={14} className="star-icon" /> {selectedTicket.csat_rating || 3} / 5
                    </span>
                    <span className="attr-sub">Customer satisfaction forecast</span>
                  </div>
                </div>
              </div>

              <div className="inspector-section">
                <h4>Internal Notes</h4>
                <div className="notes-container">
                  {!selectedTicket.notes || selectedTicket.notes.length === 0 ? (
                    <div className="no-notes-text">No notes added yet for this ticket.</div>
                  ) : (
                    selectedTicket.notes.map((nt, idx) => (
                      <div key={idx} className="note-bubble">
                        <MessageSquare size={14} className="note-bubble-icon" />
                        <span>{nt}</span>
                      </div>
                    ))
                  )}
                </div>

                <form onSubmit={handleAddNote} className="note-input-form">
                  <input
                    type="text"
                    placeholder="Add an internal note and press Enter..."
                    value={newNote}
                    onChange={(e) => setNewNote(e.target.value)}
                  />
                  <button type="submit" disabled={!newNote.trim()}>
                    <Send size={15} />
                    <span>Add Note</span>
                  </button>
                </form>
              </div>
            </div>

            <div className="inspector-footer">
              <div className="footer-status-selector">
                <span>Status:</span>
                <select
                  value={selectedTicket.status || 'Open'}
                  onChange={(e) => handleStatusChange(selectedTicket.id, e.target.value)}
                >
                  <option value="Open">Open</option>
                  <option value="In Progress">In Progress</option>
                  <option value="Resolved">Resolved</option>
                  <option value="Quarantined">Quarantined</option>
                </select>
              </div>
              <div className="inspector-footer-actions">
                <button
                  className="btn-delete-modal"
                  onClick={(e) => handleDelete(e, selectedTicket.id)}
                >
                  <Trash2 size={14} />
                  <span>Delete</span>
                </button>
                <button
                  className="btn-close-modal"
                  onClick={() => setSelectedTicket(null)}
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
