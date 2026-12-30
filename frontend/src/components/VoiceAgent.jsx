import { useEffect, useState } from "react";
import {
  LiveKitRoom,
  RoomAudioRenderer,
  useLocalParticipant,
  useTranscriptions,
  useVoiceAssistant,
} from "@livekit/components-react";
import "@livekit/components-styles";
import "./VoiceAgentScroll.css";

function CallControls({ onEndCall }) {
  const { localParticipant } = useLocalParticipant();
  const [muted, setMuted] = useState(false);

  const toggleMic = async () => {
    try {
      const newMutedState = !muted;

      await localParticipant.setMicrophoneEnabled(!newMutedState);
      setMuted(newMutedState);
    } catch (error) {
      console.error("Microphone error:", error);
    }
  };

  return (
    <div className="aria-call-controls">
      <button
        className={`aria-control-btn ${muted ? "muted" : ""}`}
        onClick={toggleMic}
      >
        {muted ? "🎙️ Unmute" : "🎤 Mute"}
      </button>

      <button className="aria-end-btn" onClick={onEndCall}>
        ☎ End Call
      </button>
    </div>
  );
}

function SettingsSync() {
  const { localParticipant } = useLocalParticipant();

  useEffect(() => {
    if (!localParticipant) return;

    const sendSettings = async (settings) => {
      try {
        if (!settings) return;

        const data = new TextEncoder().encode(
          JSON.stringify({
            type: "aria_settings",
            settings,
          })
        );

        await localParticipant.publishData(data, {
          reliable: true,
          topic: "aria-settings",
        });

        console.log("Settings sent to Aria:", settings);
      } catch (error) {
        console.error("Settings sync error:", error);
      }
    };

    const loadAndSendSettings = () => {
      try {
        const savedSettings = localStorage.getItem("ariaSettings");

        if (savedSettings) {
          sendSettings(JSON.parse(savedSettings));
        }
      } catch (error) {
        console.error("Settings loading error:", error);
      }
    };

    loadAndSendSettings();

    const handleSettingsUpdate = (event) => {
      sendSettings(event.detail);
    };

    window.addEventListener(
      "ariaSettingsUpdated",
      handleSettingsUpdate
    );

    return () => {
      window.removeEventListener(
        "ariaSettingsUpdated",
        handleSettingsUpdate
      );
    };
  }, [localParticipant]);

  return null;
}

function AgentStatus() {
  const { state } = useVoiceAssistant();

  const statusConfig = {
    listening: { text: "Listening", icon: "🎤" },
    thinking: { text: "Thinking", icon: "🧠" },
    speaking: { text: "Speaking", icon: "🔊" },
    idle: { text: "Waiting", icon: "⏳" },
  };

  const current = statusConfig[state] || {
    text: "Connecting",
    icon: "⏳",
  };

  return (
    <div className="aria-agent-status">
      <span className="aria-status-dot" />
      {current.icon} {current.text}
    </div>
  );
}

function ConversationTranscript() {
  const transcriptions = useTranscriptions();
  const { localParticipant } = useLocalParticipant();

  return (
    <div className="aria-transcript-list">
      {transcriptions.length === 0 ? (
        <div className="aria-empty-transcript">
          <div className="aria-empty-icon">💬</div>
          <h3>Start a conversation</h3>
          <p>
            Your conversation with Aria will appear here in real time.
          </p>
        </div>
      ) : (
        transcriptions.map((item, index) => {
          const isCustomer =
            item.participantInfo?.identity ===
            localParticipant?.identity;

          return (
            <div
              key={`${item.participantInfo?.identity || "speaker"}-${index}`}
              className={`aria-message-row ${
                isCustomer ? "customer-row" : "agent-row"
              }`}
            >
              <div
                className={`aria-message ${
                  isCustomer ? "customer-message" : "agent-message"
                }`}
              >
                <span className="aria-message-speaker">
                  {isCustomer ? "You" : "Aria"}
                </span>
                <p>{item.text}</p>
              </div>
            </div>
          );
        })
      )}
    </div>
  );
}

function VoiceAgentLayout({
  roomData,
  loading,
  callStatus,
  callDuration,
  formatDuration,
  settings,
  errorMessage,
  startCall,
  endCall,
}) {
  const connected = Boolean(roomData);

  return (
    <div className="aria-page">
      <style>{`
        .aria-page {
          width: 100%;
          color: #242424;
        }

        .aria-page * {
          box-sizing: border-box;
        }

        .aria-page-header {
          margin-bottom: 22px;
        }

        .aria-page-header h2 {
          margin: 0 0 6px;
          font-size: 25px;
          font-weight: 700;
        }

        .aria-page-header p {
          margin: 0;
          color: #777;
          font-size: 14px;
        }

        .aria-split-layout {
          display: grid;
          grid-template-columns: minmax(260px, 0.85fr) minmax(0, 1.4fr);
          gap: 20px;
          align-items: stretch;
        }

        .aria-panel {
          background: #fff;
          border: 1px solid #e8e8e8;
          border-radius: 18px;
          padding: 24px;
          min-width: 0;
          box-shadow: 0 4px 18px rgba(0,0,0,0.035);
        }

        .aria-left-panel {
          display: flex;
          flex-direction: column;
          align-items: center;
          text-align: center;
          min-height: 530px;
        }

        .aria-profile-icon {
          width: 104px;
          height: 104px;
          border-radius: 50%;
          background: linear-gradient(135deg, #f3e5db, #e7c6b2);
          display: flex;
          justify-content: center;
          align-items: center;
          font-size: 42px;
          margin: 28px 0 18px;
          box-shadow: 0 0 0 9px #faf3ef;
        }

        .aria-profile-name {
          font-size: 23px;
          font-weight: 700;
          margin: 0 0 5px;
        }

        .aria-profile-description {
          color: #888;
          font-size: 13px;
          margin: 0;
        }

        .aria-connection-status {
          margin-top: 22px;
          color: #777;
          font-size: 13px;
        }

        .aria-agent-status {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          margin-top: 13px;
          padding: 9px 15px;
          border-radius: 30px;
          background: #f5f5f5;
          font-size: 13px;
          font-weight: 600;
        }

        .aria-status-dot {
          width: 8px;
          height: 8px;
          border-radius: 50%;
          background: #22a06b;
        }

        .aria-duration {
          font-size: 28px;
          font-weight: 700;
          letter-spacing: 2px;
          margin-top: 24px;
        }

        .aria-duration-label {
          color: #999;
          font-size: 12px;
          margin-top: 3px;
        }

        .aria-start-btn {
          width: 100%;
          max-width: 260px;
          border: none;
          border-radius: 12px;
          padding: 14px 20px;
          margin-top: 30px;
          background: #252525;
          color: white;
          font-size: 14px;
          font-weight: 600;
          cursor: pointer;
        }

        .aria-start-btn:disabled {
          opacity: 0.6;
          cursor: not-allowed;
        }

        .aria-call-controls {
          display: flex;
          gap: 10px;
          justify-content: center;
          flex-wrap: wrap;
          width: 100%;
          margin-top: 28px;
        }

        .aria-control-btn,
        .aria-end-btn {
          border: none;
          border-radius: 10px;
          padding: 12px 17px;
          font-size: 13px;
          font-weight: 600;
          cursor: pointer;
        }

        .aria-control-btn {
          background: #f1f1f1;
          color: #333;
        }

        .aria-control-btn.muted {
          background: #fff0e9;
          color: #bd542c;
        }

        .aria-end-btn {
          background: #e74c3c;
          color: white;
        }

        .aria-settings-card {
          width: 100%;
          margin-top: auto;
          padding: 16px;
          border-radius: 12px;
          background: #faf8f6;
          text-align: left;
        }

        .aria-settings-card h4 {
          margin: 0 0 13px;
          font-size: 14px;
        }

        .aria-settings-grid {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 12px;
        }

        .aria-setting-item span {
          display: block;
          color: #999;
          font-size: 11px;
          margin-bottom: 4px;
        }

        .aria-setting-item strong {
          font-size: 13px;
          font-weight: 600;
        }

        .aria-right-panel {
          min-height: 530px;
          display: flex;
          flex-direction: column;
        }

        .aria-transcript-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 10px;
          padding-bottom: 18px;
          border-bottom: 1px solid #eee;
        }

        .aria-transcript-header h3 {
          margin: 0 0 5px;
          font-size: 17px;
        }

        .aria-transcript-header p {
          margin: 0;
          color: #999;
          font-size: 12px;
        }

        .aria-live-label {
          padding: 6px 10px;
          background: #eaf7ef;
          color: #24834d;
          border-radius: 20px;
          font-size: 11px;
          font-weight: 700;
          white-space: nowrap;
        }

        .aria-transcript-list {
          flex: 1;
          min-height: 390px;
          max-height: 510px;
          overflow-y: auto;
          padding: 20px 4px;
        }

        .aria-message-row {
          display: flex;
          margin-bottom: 16px;
        }

        .customer-row {
          justify-content: flex-end;
        }

        .agent-row {
          justify-content: flex-start;
        }

        .aria-message {
          max-width: 82%;
          padding: 12px 15px;
          border-radius: 13px;
          font-size: 13px;
          line-height: 1.55;
          overflow-wrap: anywhere;
        }

        .customer-message {
          background: #252525;
          color: white;
          border-bottom-right-radius: 4px;
        }

        .agent-message {
          background: #f4f1ee;
          color: #333;
          border-bottom-left-radius: 4px;
        }

        .aria-message-speaker {
          display: block;
          font-size: 11px;
          font-weight: 700;
          margin-bottom: 5px;
          opacity: 0.7;
        }

        .aria-message p {
          margin: 0;
        }

        .aria-empty-transcript {
          min-height: 340px;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          text-align: center;
          padding: 20px;
        }

        .aria-empty-icon {
          font-size: 35px;
          margin-bottom: 12px;
        }

        .aria-empty-transcript h3 {
          margin: 0 0 7px;
          font-size: 16px;
        }

        .aria-empty-transcript p {
          max-width: 260px;
          color: #999;
          font-size: 13px;
          line-height: 1.6;
          margin: 0;
        }

        .aria-transcript-footer {
          padding-top: 13px;
          border-top: 1px solid #eee;
          color: #999;
          font-size: 11px;
        }

        .aria-error {
          color: #d93636;
          background: #fff1f1;
          border-radius: 9px;
          padding: 10px;
          margin-top: 15px;
          font-size: 12px;
          overflow-wrap: anywhere;
        }

        @media (max-width: 850px) {
          .aria-split-layout {
            grid-template-columns: 1fr;
          }

          .aria-left-panel {
            min-height: auto;
          }

          .aria-settings-card {
            margin-top: 25px;
          }

          .aria-right-panel {
            min-height: 430px;
          }
        }

        @media (max-width: 480px) {
          .aria-panel {
            padding: 17px;
          }

          .aria-page-header h2 {
            font-size: 21px;
          }

          .aria-profile-icon {
            width: 85px;
            height: 85px;
            font-size: 35px;
          }

          .aria-message {
            max-width: 94%;
          }
        }
          .aria-page {
  height: calc(100vh - 100px);
  overflow: hidden;
  display: flex;
  flex-direction: column;
}

.aria-page-header {
  flex-shrink: 0;
}

.aria-split-layout {
  flex: 1;
  min-height: 0;
  overflow: hidden;
}

.aria-left-panel,
.aria-right-panel {
  height: 100%;
  min-height: 0;
  overflow: hidden;
}

.aria-transcript-list {
  min-height: 0;
  flex: 1;
  overflow-y: auto;
}
      `}
      </style>

      <div className="aria-page-header">
        <h2>Aria AI Voice Agent</h2>
        <p>Real-time AI customer support voice assistant</p>
      </div>

      <div className="aria-split-layout">
        {/* LEFT PANEL */}
        <section className="aria-panel aria-left-panel">
          <div className="aria-profile-icon">🤖</div>

          <h3 className="aria-profile-name">Aria</h3>
          <p className="aria-profile-description">
            Aura Skincare Virtual Assistant
          </p>

          <div className="aria-connection-status">
            Call Status: <strong>{callStatus}</strong>
          </div>

          {connected && <AgentStatus />}

          <div className="aria-duration">
            {formatDuration(callDuration)}
          </div>
          <div className="aria-duration-label">CALL DURATION</div>

          {!connected ? (
            <button
              className="aria-start-btn"
              onClick={startCall}
              disabled={loading}
            >
              {loading ? "Connecting..." : "📞 Start Conversation"}
            </button>
          ) : (
            <CallControls onEndCall={endCall} />
          )}

          {errorMessage && (
            <div className="aria-error">{errorMessage}</div>
          )}

          <div className="aria-settings-card">
            <h4>⚙️ Voice Settings</h4>

            {settings ? (
              <div className="aria-settings-grid">
                <div className="aria-setting-item">
                  <span>Speed</span>
                  <strong>{settings.speed}x</strong>
                </div>
                <div className="aria-setting-item">
                  <span>Tone</span>
                  <strong>{settings.tone}</strong>
                </div>
                <div className="aria-setting-item">
                  <span>Voice</span>
                  <strong>{settings.voice}</strong>
                </div>
                <div className="aria-setting-item">
                  <span>Language</span>
                  <strong>{settings.language}</strong>
                </div>
                <div className="aria-setting-item">
                  <span>Reply Length</span>
                  <strong>{settings.replyLength}</strong>
                </div>
              </div>
            ) : (
              <p style={{ color: "#999", fontSize: "12px", margin: 0 }}>
                No saved voice settings found.
              </p>
            )}
          </div>
        </section>

        {/* RIGHT PANEL */}
        <section className="aria-panel aria-right-panel">
          <div className="aria-transcript-header">
            <div>
              <h3>Live Conversation</h3>
              <p>Customer and Aria conversation transcript</p>
            </div>

            <span className="aria-live-label">
              {connected ? "● LIVE" : "● OFFLINE"}
            </span>
          </div>

          {connected ? (
            <ConversationTranscript />
          ) : (
            <div className="aria-transcript-list">
              <div className="aria-empty-transcript">
                <div className="aria-empty-icon">💬</div>
                <h3>Your conversation appears here</h3>
                <p>
                  Start a call with Aria to see the live transcript
                  and customer responses in this panel.
                </p>
              </div>
            </div>
          )}

          <div className="aria-transcript-footer">
            LiveKit real-time conversation interface
          </div>
        </section>
      </div>

      {connected && (
        <>
          <SettingsSync />
          <RoomAudioRenderer />
        </>
      )}
    </div>
  );
}

export default function VoiceAgent() {
  const [roomData, setRoomData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [callStatus, setCallStatus] = useState("Disconnected");
  const [callDuration, setCallDuration] = useState(0);
  const [settings, setSettings] = useState(null);
  const [errorMessage, setErrorMessage] = useState("");

  // Load Control Panel settings
  useEffect(() => {
    const loadSettings = () => {
      try {
        const savedSettings = localStorage.getItem("ariaSettings");
        setSettings(savedSettings ? JSON.parse(savedSettings) : null);
      } catch (error) {
        console.error("Settings loading error:", error);
      }
    };

    loadSettings();
    window.addEventListener("storage", loadSettings);

    return () => {
      window.removeEventListener("storage", loadSettings);
    };
  }, []);

  // Update settings immediately when Control Panel changes
  useEffect(() => {
    const handleSettingsUpdate = (event) => {
      setSettings(event.detail);
    };

    window.addEventListener("ariaSettingsUpdated", handleSettingsUpdate);

    return () => {
      window.removeEventListener(
        "ariaSettingsUpdated",
        handleSettingsUpdate
      );
    };
  }, []);

  // Call duration timer
  useEffect(() => {
    if (callStatus !== "Connected") return;

    const timer = setInterval(() => {
      setCallDuration((previous) => previous + 1);
    }, 1000);

    return () => clearInterval(timer);
  }, [callStatus]);

  const formatDuration = (seconds) => {
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;

    return `${String(minutes).padStart(2, "0")}:${String(
      remainingSeconds
    ).padStart(2, "0")}`;
  };

  // Start call
  const startCall = async () => {
    try {
      setLoading(true);
      setErrorMessage("");
      setCallDuration(0);
      setCallStatus("Connecting");

      const response = await fetch(
        "https://aria-backend-lsq9.onrender.com/api/livekit/token"
      );

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Unable to connect");
      }

      setRoomData(data);
    } catch (error) {
      console.error("Call connection error:", error);

      setCallStatus("Disconnected");
      setErrorMessage(error.message || "Unable to connect");
    } finally {
      setLoading(false);
    }
  };

  // End call
  const endCall = () => {
    setRoomData(null);
    setCallStatus("Disconnected");
    setCallDuration(0);
  };

  const layoutProps = {
    roomData,
    loading,
    callStatus,
    callDuration,
    formatDuration,
    settings,
    errorMessage,
    startCall,
    endCall,
  };

  return roomData ? (
    <LiveKitRoom
      serverUrl={roomData.url}
      token={roomData.token}
      connect={true}
      audio={true}
      video={false}
      onConnected={() => setCallStatus("Connected")}
      onDisconnected={endCall}
    >
      <VoiceAgentLayout {...layoutProps} />
    </LiveKitRoom>
  ) : (
    <VoiceAgentLayout {...layoutProps} />
  );
}