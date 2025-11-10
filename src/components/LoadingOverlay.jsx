import React from "react";

const LoadingOverlay = ({ loadingCounterRef, loadingOverlayRef }) => {
  return (
    <div
      className="loading-overlay"
      id="loading-overlay"
      ref={loadingOverlayRef}
    >
      Loading{" "}
      <span
        className="loading-counter"
        id="loading-counter"
        ref={loadingCounterRef}
      >
        [00]
      </span>
    </div>
  );
};

export default LoadingOverlay;
