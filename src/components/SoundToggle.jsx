import React, { useState, useEffect } from "react";

const SoundToggle = ({ soundManager }) => {
  const [enabled, setEnabled] = useState(!!soundManager?.isEnabled);

  useEffect(() => {
    setEnabled(!!soundManager?.isEnabled);
  }, [soundManager]);

  function toggle() {
    if (!soundManager) return;
    if (!soundManager.isEnabled) {
      soundManager.enableAudio();
      setEnabled(true);
    } else {
      // There's no disable method in SoundManager - emulate by toggling flag
      soundManager.isEnabled = false;
      setEnabled(false);
    }
  }

  return (
    <button
      className={`sound-toggle ${enabled ? "" : "disabled"}`}
      onClick={toggle}
      title={enabled ? "Disable sound" : "Enable sound"}
    >
      <div className="sound-dots">
        <div className={`sound-dot ${enabled ? "animated" : ""}`} />
        <div className={`sound-dot ${enabled ? "animated" : ""}`} />
        <div className={`sound-dot ${enabled ? "animated" : ""}`} />
        <div className={`sound-dot ${enabled ? "animated" : ""}`} />
      </div>
    </button>
  );
};

export default SoundToggle;
