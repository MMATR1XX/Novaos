import { Icon } from "../components/Icon";

export function PowerOffScreen({ onPower }: { onPower: () => void }) {
  return (
    <div className="poweroff-screen">
      <div className="poweroff-center">
        <div className="poweroff-logo">
          <Icon name="start" size={34} />
        </div>
        <h1>NovaOS 11 has shut down</h1>
        <p>Your preferences are saved in this browser.</p>
        <button type="button" className="poweroff-btn" onClick={onPower} aria-label="Power on">
          <Icon name="power" size={26} />
        </button>
        <span className="poweroff-hint">Power on</span>
      </div>
      <span className="poweroff-foot">NovaGX kernel · simulated build</span>
    </div>
  );
}
