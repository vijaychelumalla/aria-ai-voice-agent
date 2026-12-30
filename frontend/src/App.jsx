
import { useEffect, useState } from "react";
import axios from "axios";
import {
  LayoutDashboard,
  Phone,
  History,
  Settings,
  Headphones,
  Activity,
  CheckCircle2,
  Clock,
  Users,
  Bot,
  RefreshCw,
} from "lucide-react";

import "./App.css";
import VoiceAgent from "./components/VoiceAgent";
import ControlPanel from "./components/ControlPanel";
import CallHistory from "./components/CallHistory";
import HumanSupport from "./components/HumanSupport";

const API_URL = "https://aria-backend-lsq9.onrender.com/api";

function App() {
  const [dashboard, setDashboard] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [activePage, setActivePage] = useState("Dashboard");

  const fetchDashboard = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await axios.get(
        `${API_URL}/dashboard/summary`
      );

      setDashboard(response.data.dashboard);
    } catch (err) {
      setError(
        "Unable to connect to backend. Check your server."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboard();
  }, []);

  const stats = [
    {
      title: "Total Calls",
      value: dashboard?.totalCalls ?? 0,
      icon: Phone,
    },
    {
      title: "Resolved Calls",
      value: dashboard?.resolvedCalls ?? 0,
      icon: CheckCircle2,
    },
    {
      title: "Resolution Rate",
      value: `${dashboard?.resolutionRate ?? 0}%`,
      icon: Activity,
    },
    {
      title: "Human Handoffs",
      value: dashboard?.humanHandoffs ?? 0,
      icon: Users,
    },
  ];

  return (
    
    <div className="app-container">

      {/* SIDEBAR */}
      <aside className="sidebar">

        <div className="brand">
          <div className="brand-icon">
            <Bot size={25} />
          </div>

          <div>
            <h2>ARIA</h2>
            <span>AI VOICE AGENT</span>
          </div>
        </div>

        <div className="nav-section">
          <p className="nav-heading">WORKSPACE</p>

          <button
            className={`nav-item ${
              activePage === "Dashboard" ? "active" : ""
            }`}
            onClick={() => setActivePage("Dashboard")}
          >
            <LayoutDashboard size={19} />
            Dashboard
          </button>

          <button
            className={`nav-item ${
              activePage === "Voice Agent" ? "active" : ""
            }`}
            onClick={() => setActivePage("Voice Agent")}
          >
            <Phone size={19} />
            Voice Agent
          </button>

          <button
            className={`nav-item ${
              activePage === "Call History" ? "active" : ""
            }`}
            onClick={() => setActivePage("Call History")}
          >
            <History size={19} />
            Call History
          </button>

          <button
            className={`nav-item ${
              activePage === "Human Support" ? "active" : ""
            }`}
            onClick={() => setActivePage("Human Support")}
          >
            <Headphones size={19} />
            Human Support
          </button>
        </div>

        <div className="nav-section">
          <p className="nav-heading">PREFERENCES</p>

          <button
            className={`nav-item ${
              activePage === "Control Panel" ? "active" : ""
            }`}
            onClick={() => setActivePage("Control Panel")}
          >
            <Settings size={19} />
            Control Panel
          </button>
        </div>

        <div className="sidebar-bottom">
          <div className="profile-avatar">A</div>

          <div>
            <h4>Aura Skincare</h4>
            <span>Manager Account</span>
          </div>
        </div>

      </aside>

      {/* MAIN CONTENT */}
      <main className="main-content">

        {activePage === "Dashboard" ? (

          <>
            <header className="topbar">
              <div>
                <p className="breadcrumb">
                  Workspace / Dashboard
                </p>

                <h1>Dashboard Overview</h1>
              </div>

              <div className="system-status">
                <span className="status-dot"></span>
                System Online
              </div>
            </header>

            <section className="welcome-section">
              <div>
                <span className="welcome-label">
                  AURA SKINCARE
                </span>

                <h2>Welcome to Aria Dashboard</h2>

                <p>
                  Monitor your AI voice agent performance
                  and customer interactions.
                </p>
              </div>

              <div className="aria-avatar">
                <Bot size={38} />
              </div>
            </section>

            <section className="stats-section">
              <div className="section-heading">
                <div>
                  <h3>Performance Overview</h3>
                  <p>Your customer support statistics</p>
                </div>

                <button
                  className="refresh-button"
                  onClick={fetchDashboard}
                  disabled={loading}
                >
                  <RefreshCw size={16} />
                  Refresh
                </button>
              </div>

              {loading ? (
                <p className="loading-message">
                  Loading dashboard...
                </p>
              ) : error ? (
                <div className="error-message">
                  {error}
                  <button onClick={fetchDashboard}>
                    Retry
                  </button>
                </div>
              ) : (
                <div className="stats-grid">
                  {stats.map((item) => {
                    const Icon = item.icon;

                    return (
                      <div
                        className="stat-card"
                        key={item.title}
                      >
                        <div className="stat-top">
                          <span>{item.title}</span>

                          <div className="stat-icon">
                            <Icon size={20} />
                          </div>
                        </div>

                        <h2>{item.value}</h2>
                      </div>
                    );
                  })}
                </div>
              )}
            </section>

            <section className="details-grid">

              <div className="panel-card">
                <div className="panel-heading">
                  <div>
                    <h3>Call Performance</h3>
                    <p>Current call statistics</p>
                  </div>

                  <Activity size={20} />
                </div>

                <div className="performance-row">
                  <span>Resolved Calls</span>
                  <strong>
                    {dashboard?.resolvedCalls ?? 0}
                  </strong>
                </div>

                <div className="performance-row">
                  <span>Pending Calls</span>
                  <strong>
                    {dashboard?.pendingCalls ?? 0}
                  </strong>
                </div>

                <div className="performance-row">
                  <span>Unresolved Calls</span>
                  <strong>
                    {dashboard?.unresolvedCalls ?? 0}
                  </strong>
                </div>

                <div className="performance-row">
                  <span>Total Call Duration</span>
                  <strong>
                    {dashboard?.totalDurationSeconds ?? 0} sec
                  </strong>
                </div>
              </div>

              <div className="panel-card">
                <div className="panel-heading">
                  <div>
                    <h3>Top Customer Intents</h3>
                    <p>Most common customer requests</p>
                  </div>

                  <Clock size={20} />
                </div>

                {dashboard?.topIntents?.length ? (
                  dashboard.topIntents.map((intent) => (
                    <div
                      className="intent-row"
                      key={intent._id}
                    >
                      <span>{intent._id}</span>
                      <strong>{intent.count} calls</strong>
                    </div>
                  ))
                ) : (
                  <p className="empty-message">
                    No customer requests recorded yet.
                  </p>
                )}
              </div>

            </section>

            <footer className="footer">
              <span>ARIA AI Voice Agent</span>
              <span>Powered by Aura Skincare</span>
            </footer>
          </>

        ) : activePage === "Voice Agent" ? (

  <VoiceAgent />
) : activePage === "Control Panel" ? (

  <ControlPanel />

) : activePage === "Call History" ? (

  <CallHistory />

) : activePage === "Human Support" ? (

  <HumanSupport />

) : (

  <div className="page-placeholder">
    <h2>{activePage}</h2>
    <p>This page is coming soon.</p>
  </div>

)}

      </main>
    </div>
  );
}

export default App;
