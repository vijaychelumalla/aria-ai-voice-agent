
import { useEffect, useState } from "react";
import axios from "axios";
import "./HumanSupport.css";

const API_URL = "https://aria-backend-lsq9.onrender.com/api";

function HumanSupport() {
  const [handoffs, setHandoffs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [filter, setFilter] = useState("All");
  const [search, setSearch] = useState("");
  const [selectedHandoff, setSelectedHandoff] = useState(null);

  const fetchHandoffs = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await axios.get(`${API_URL}/agent/handoffs`);
      setHandoffs(response.data.handoffs || []);
    } catch (err) {
      setError("Unable to load human support requests.");
    } finally {
      setLoading(false);
    }
  };

  const resolveHandoff = async (id) => {
    try {
      const response = await axios.patch(
        `${API_URL}/agent/handoffs/${id}/resolve`
      );

      if (response.data.success) {
        setHandoffs((prev) =>
          prev.map((item) =>
            item._id === id
              ? { ...item, status: "Resolved" }
              : item
          )
        );

        setSelectedHandoff((prev) =>
          prev?._id === id ? { ...prev, status: "Resolved" } : prev
        );

        alert("Handoff marked as resolved!");
      }
    } catch (error) {
      alert("Unable to resolve handoff.");
    }
  };

  useEffect(() => {
    fetchHandoffs();
  }, []);

  const pendingCount = handoffs.filter(
    (item) => item.status === "Pending"
  ).length;

  const resolvedCount = handoffs.filter(
    (item) => item.status === "Resolved"
  ).length;

  const filteredHandoffs = handoffs.filter((item) => {
    const matchesFilter =
      filter === "All" || item.status === filter;

    const matchesSearch = [
      item.customerName,
      item.orderId,
      item.reason,
      item.summary,
    ]
      .join(" ")
      .toLowerCase()
      .includes(search.toLowerCase());

    return matchesFilter && matchesSearch;
  });

  return (
    <div className="support-page">
      <div className="support-header">
        <div>
          <h2>Human Support</h2>
          <p>Manage customer requests transferred by Aria.</p>
        </div>

        <button
          className="support-refresh-btn"
          onClick={fetchHandoffs}
          disabled={loading}
        >
          ↻ {loading ? "Loading..." : "Refresh"}
        </button>
      </div>

      <div className="support-stats">
        <div className="support-stat-card">
          <span>Total Requests</span>
          <strong>{handoffs.length}</strong>
        </div>

        <div className="support-stat-card">
          <span>Pending</span>
          <strong>{pendingCount}</strong>
        </div>

        <div className="support-stat-card">
          <span>Resolved</span>
          <strong>{resolvedCount}</strong>
        </div>
      </div>

      <div className="support-toolbar">
        <input
          type="text"
          placeholder="Search customer, order ID or reason..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />

        <select
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
        >
          <option value="All">All Requests</option>
          <option value="Pending">Pending</option>
          <option value="Resolved">Resolved</option>
        </select>
      </div>

      <div className="support-content">
        {loading ? (
          <div className="support-empty">Loading requests...</div>
        ) : error ? (
          <div className="support-empty support-error">{error}</div>
        ) : filteredHandoffs.length === 0 ? (
          <div className="support-empty">
            <div className="support-empty-icon">🤝</div>
            <h3>No support requests found</h3>
            <p>Customer handoffs from Aria will appear here.</p>
          </div>
        ) : (
          <div className="support-list">
            {filteredHandoffs.map((item) => (
              <div className="support-card" key={item._id}>
                <div className="support-card-header">
                  <div className="support-customer">
                    <div className="support-avatar">
                      {(item.customerName || "U").charAt(0).toUpperCase()}
                    </div>

                    <div>
                      <h3>{item.customerName || "Unknown Customer"}</h3>
                      <span>Order: {item.orderId || "N/A"}</span>
                    </div>
                  </div>

                  <span
                    className={`support-status ${
                      (item.status || "Pending").toLowerCase()
                    }`}
                  >
                    {item.status || "Pending"}
                  </span>
                </div>

                <div className="support-reason">
                  <span>HANDOFF REASON</span>
                  <p>{item.reason || "Reason not provided"}</p>
                </div>

                <div className="support-summary">
                  <span>CONVERSATION SUMMARY</span>
                  <p>{item.summary || "No summary available."}</p>
                </div>

                <div className="support-card-footer">
                  <button
                    className="support-details-btn"
                    onClick={() => setSelectedHandoff(item)}
                  >
                    View Details →
                  </button>

                  {item.status === "Pending" && (
                    <button
                      className="support-resolve-btn"
                      onClick={() => resolveHandoff(item._id)}
                    >
                      ✓ Mark as Resolved
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {selectedHandoff && (
        <div
          className="support-modal-overlay"
          onClick={() => setSelectedHandoff(null)}
        >
          <div
            className="support-modal"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="support-modal-header">
              <div>
                <h3>Support Request Details</h3>
                <p>{selectedHandoff.customerName || "Unknown Customer"}</p>
              </div>

              <button onClick={() => setSelectedHandoff(null)}>
                ✕
              </button>
            </div>

            <div className="support-modal-body">
              <div className="support-detail-item">
                <span>Order ID</span>
                <strong>{selectedHandoff.orderId || "N/A"}</strong>
              </div>

              <div className="support-detail-item">
                <span>Status</span>
                <strong>{selectedHandoff.status || "Pending"}</strong>
              </div>

              <div className="support-detail-item">
                <span>Reason</span>
                <strong>{selectedHandoff.reason || "Not provided"}</strong>
              </div>

              <div className="support-modal-summary">
                <h4>Handoff Summary</h4>
                <p>{selectedHandoff.summary || "No summary available."}</p>
              </div>

              {selectedHandoff.status === "Pending" && (
                <button
                  className="support-resolve-btn support-modal-resolve"
                  onClick={() => resolveHandoff(selectedHandoff._id)}
                >
                  ✓ Mark as Resolved
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default HumanSupport;
