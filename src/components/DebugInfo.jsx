import React from "react";

const DebugInfo = ({ debugRef }) => {
  return (
    <div className="debug-info" id="debug-info" ref={debugRef}>
      Current Section: 0
    </div>
  );
};

export default DebugInfo;
