
import { useState } from "react";
import "./ControlPanel.css";

const defaultSettings = {
  speed: 1,
  tone: "Friendly",
  voice: "Kore",
  language: "Auto",
  replyLength: "Short",
  customInstructions: "",
};

function ControlPanel() {
  const [settings, setSettings] = useState(() => {
    try {
      const saved = localStorage.getItem("ariaSettings");
      return saved
        ? { ...defaultSettings, ...JSON.parse(saved) }
        : defaultSettings;
    } catch {
      return defaultSettings;
    }
  });

  const updateSetting = (key, value) => {
    setSettings((prev) => ({ ...prev, [key]: value }));
  };

  const publishSettings = (newSettings) => {
    localStorage.setItem("ariaSettings", JSON.stringify(newSettings));

    window.dispatchEvent(
      new CustomEvent("ariaSettingsUpdated", {
        detail: newSettings,
      })
    );
  };

  const saveSettings = () => {
    publishSettings(settings);
    alert("Settings saved successfully!");
  };

  const resetSettings = () => {
    setSettings(defaultSettings);
    publishSettings(defaultSettings);
  };

  return (
    <div className="control-page">
      <div className="control-header">
        <div>
          <span className="control-eyebrow">CONFIGURATION</span>
          <h1>Control Panel</h1>
          <p>Customize how Aria interacts with your customers.</p>
        </div>
        <div className="control-status">
          <span className="status-dot"></span>
          Aria Configuration
        </div>
      </div>

      <div className="control-layout">
        <div className="control-main">

          <section className="settings-card">
            <div className="card-heading">
              <div className="heading-icon">◖</div>
              <div>
                <h3>Voice Settings</h3>
                <p>Adjust Aria's speech and personality.</p>
              </div>
            </div>

            <div className="setting-group">
              <div className="setting-label-row">
                <label>Speech Speed</label>
                <span className="speed-value">{settings.speed.toFixed(1)}x</span>
              </div>
              <input
                className="speed-slider"
                type="range"
                min="0.7"
                max="1.3"
                step="0.1"
                value={settings.speed}
                onChange={(e) =>
                  updateSetting("speed", Number(e.target.value))
                }
              />
              <div className="range-labels">
                <span>Slow · 0.7x</span>
                <span>Normal · 1.0x</span>
                <span>Fast · 1.3x</span>
              </div>
            </div>

            <div className="settings-grid">
              <div className="setting-group">
                <label>Tone of Voice</label>
                <select
                  value={settings.tone}
                  onChange={(e) => updateSetting("tone", e.target.value)}
                >
                  <option>Friendly</option>
                  <option>Formal</option>
                  <option>Empathetic</option>
                </select>
                <small>How Aria communicates</small>
              </div>

              <div className="setting-group">
                <label>AI Voice</label>
                <select
                  value={settings.voice}
                  onChange={(e) => updateSetting("voice", e.target.value)}
                >
                  <option>Kore</option>
                  <option>Puck</option>
                </select>
                <small>Choose Aria's voice</small>
              </div>

              <div className="setting-group">
                <label>Language</label>
                <select
                  value={settings.language}
                  onChange={(e) => updateSetting("language", e.target.value)}
                >
                  <option>Auto</option>
                  <option>English</option>
                  <option>Hindi</option>
                  <option>Hinglish</option>
                </select>
                <small>Preferred conversation language</small>
              </div>

              <div className="setting-group">
                <label>Response Length</label>
                <select
                  value={settings.replyLength}
                  onChange={(e) =>
                    updateSetting("replyLength", e.target.value)
                  }
                >
                  <option>Short</option>
                  <option>Detailed</option>
                </select>
                <small>How detailed replies should be</small>
              </div>
            </div>
          </section>

          <section className="settings-card">
            <div className="card-heading">
              <div className="heading-icon">✦</div>
              <div>
                <h3>Custom Instructions</h3>
                <p>Add extra guidance for Aria's responses.</p>
              </div>
            </div>

            <div className="setting-group">
              <label>Additional Instructions</label>
              <textarea
                value={settings.customInstructions}
                onChange={(e) =>
                  updateSetting("customInstructions", e.target.value)
                }
                placeholder="Example: Always greet customers warmly and keep responses simple..."
                rows="5"
              />
              <small>These instructions will be included in Aria's configuration.</small>
            </div>
          </section>

          <div className="control-actions">
            <button className="reset-btn" onClick={resetSettings}>
              Reset to Default
            </button>
            <button className="save-btn" onClick={saveSettings}>
              Save Changes <span>→</span>
            </button>
          </div>
        </div>

        <aside className="settings-sidebar">
          <div className="preview-card">
            <div className="preview-top">
              <span className="preview-label">LIVE CONFIGURATION</span>
              <span className="preview-dot"></span>
            </div>

            <div className="aria-avatar">A</div>
            <h3>Aria</h3>
            <p className="preview-subtitle">AI Voice Assistant</p>

            <div className="preview-divider"></div>

            <div className="preview-detail">
              <span>Speech Speed</span>
              <strong>{settings.speed.toFixed(1)}x</strong>
            </div>
            <div className="preview-detail">
              <span>Tone</span>
              <strong>{settings.tone}</strong>
            </div>
            <div className="preview-detail">
              <span>Voice</span>
              <strong>{settings.voice}</strong>
            </div>
            <div className="preview-detail">
              <span>Language</span>
              <strong>{settings.language}</strong>
            </div>
            <div className="preview-detail">
              <span>Reply Length</span>
              <strong>{settings.replyLength}</strong>
            </div>
          </div>

          <div className="tip-card">
            <span>✦ Pro Tip</span>
            <p>
              Use Empathetic tone when handling customer complaints to make
              conversations feel more supportive.
            </p>
          </div>
        </aside>
      </div>
    </div>
  );
}

export default ControlPanel;
