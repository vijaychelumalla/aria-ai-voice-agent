
import { useEffect, useState } from "react";
import axios from "axios";
import "./CallHistory.css";

const API_URL = "https://aria-backend-lsq9.onrender.com/api";

function CallHistory() {
  const [calls, setCalls] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");
  const [selectedCall, setSelectedCall] = useState(null);

  const fetchCalls = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await axios.get(`${API_URL}/calls`);
      setCalls(response.data.calls || []);
    } catch (err) {
      setError("Unable to load call history.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCalls();
  }, []);

  const filteredCalls = calls.filter((call) => {
    const matchesSearch = [
      call.customerName,
      call.callId,
      call.customerIntent,
      call.orderId,
    ]
      .join(" ")
      .toLowerCase()
      .includes(search.toLowerCase());

    const matchesFilter =
      filter === "All" || call.resolutionStatus === filter;

    return matchesSearch && matchesFilter;
  });

  const formatDate = (date) => {
    if (!date) return "Date unavailable";
    return new Date(date).toLocaleString();
  };

  const formatDuration = (seconds = 0) => {
    const minutes = Math.floor(seconds / 60);
    const remaining = seconds % 60;
    return `${minutes}m ${remaining}s`;
  };

  const resolvedCount = calls.filter(
    (call) => call.resolutionStatus === "Resolved"
  ).length;

  const pendingCount = calls.filter(
    (call) => call.resolutionStatus === "Pending"
  ).length;

  const unresolvedCount = calls.filter(
    (call) => call.resolutionStatus === "Unresolved"
  ).length;

  return (
    <div className="history-page">
      <div className="history-header">
        <div>
          <h2>Call History</h2>
          <p>Monitor and review customer conversations with Aria.</p>
        </div>

        <button
          className="history-refresh-btn"
          onClick={fetchCalls}
          disabled={loading}
        >
          ↻ {loading ? "Loading..." : "Refresh"}
        </button>
      </div>

      <div className="history-stats">
        <div className="history-stat-card">
          <span>Total Calls</span>
          <strong>{calls.length}</strong>
        </div>
        <div className="history-stat-card">
          <span>Resolved</span>
          <strong>{resolvedCount}</strong>
        </div>
        <div className="history-stat-card">
          <span>Pending</span>
          <strong>{pendingCount}</strong>
        </div>
        <div className="history-stat-card">
          <span>Unresolved</span>
          <strong>{unresolvedCount}</strong>
        </div>
      </div>

      <div className="history-toolbar">
        <input
          type="text"
          placeholder="Search customer, intent, order ID..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />

        <select
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
        >
          <option value="All">All Calls</option>
          <option value="Resolved">Resolved</option>
          <option value="Pending">Pending</option>
          <option value="Unresolved">Unresolved</option>
        </select>
      </div>

      <div className="history-content">
        {loading ? (
          <div className="history-empty">Loading call records...</div>
        ) : error ? (
          <div className="history-empty history-error">{error}</div>
        ) : filteredCalls.length === 0 ? (
          <div className="history-empty">No matching calls found.</div>
        ) : (
          <div className="history-list">
            {filteredCalls.map((call) => (
              <div className="history-card" key={call.callId}>
                <div className="history-card-top">
                  <div>
                    <h3>{call.customerName || "Unknown Customer"}</h3>
                    <span className="history-call-id">
                      {call.callId}
                    </span>
                  </div>

                  <span
                    className={`history-status ${
                      (call.resolutionStatus || "Pending").toLowerCase()
                    }`}
                  >
                    {call.resolutionStatus || "Pending"}
                  </span>
                </div>

                <div className="history-details-grid">
                  <div>
                    <span>Customer Intent</span>
                    <strong>{call.customerIntent || "Unknown"}</strong>
                  </div>
                  <div>
                    <span>Order ID</span>
                    <strong>{call.orderId || "N/A"}</strong>
                  </div>
                  <div>
                    <span>Duration</span>
                    <strong>{formatDuration(call.durationSeconds)}</strong>
                  </div>
                  <div>
                    <span>Language</span>
                    <strong>{call.language || "Unknown"}</strong>
                  </div>
                </div>

                <p className="history-summary">
                  {call.callSummary || "No summary available."}
                </p>

                <div className="history-card-footer">
                  <span>{formatDate(call.startedAt || call.endedAt)}</span>

                  <button
                    onClick={() => setSelectedCall(call)}
                  >
                    View Details →
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {selectedCall && (
        <div
          className="history-modal-overlay"
          onClick={() => setSelectedCall(null)}
        >
          <div
            className="history-modal"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="history-modal-header">
              <div>
                <h3>Call Details</h3>
                <p>{selectedCall.customerName || "Unknown Customer"}</p>
              </div>
              <button onClick={() => setSelectedCall(null)}>✕</button>
            </div>

            <div className="history-modal-body">
              <div className="history-modal-grid">
                <p><span>Call ID</span><strong>{selectedCall.callId}</strong></p>
                <p><span>Intent</span><strong>{selectedCall.customerIntent || "Unknown"}</strong></p>
                <p><span>Resolution</span><strong>{selectedCall.resolutionStatus || "Pending"}</strong></p>
                <p><span>Order ID</span><strong>{selectedCall.orderId || "N/A"}</strong></p>
                <p><span>Language</span><strong>{selectedCall.language || "Unknown"}</strong></p>
                <p><span>Sentiment</span><strong>{selectedCall.customerSentiment || "Neutral"}</strong></p>
                <p><span>Customer Verified</span><strong>{selectedCall.customerVerified ? "Yes" : "No"}</strong></p>
                <p><span>Human Handoff</span><strong>{selectedCall.handedOffToHuman ? "Yes" : "No"}</strong></p>
                <p><span>Duration</span><strong>{formatDuration(selectedCall.durationSeconds)}</strong></p>
                <p><span>Tools Used</span><strong>{selectedCall.toolsUsed?.join(", ") || "None"}</strong></p>
              </div>

              <div className="history-modal-summary">
                <h4>Call Summary</h4>
                <p>{selectedCall.callSummary || "No summary available."}</p>
              </div>

              <h4>Conversation Transcript</h4>

              <div className="history-transcript">
                {selectedCall.transcript?.length ? (
                  selectedCall.transcript.map((message, index) => (
                    <div
                      key={index}
                      className={`history-transcript-message ${
                        message.speaker === "Customer" ? "customer" : "aria"
                      }`}
                    >
                      <strong>{message.speaker}</strong>
                      <p>{message.message}</p>
                    </div>
                  ))
                ) : (
                  <p>No transcript available.</p>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default CallHistory;
