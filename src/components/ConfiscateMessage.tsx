/**
 * Confiscate message component displayed when the market crashes
 */

export function ConfiscateMessage() {
  return (
    <div className="confiscate-message">
      <h2>
        幣價已崩盤！
        <wbr />
        <span style={{ whiteSpace: "nowrap" }}>項目方捲款潛逃！</span>
      </h2>
    </div>
  );
}
