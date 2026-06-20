import { ASSISTANT_HINTS } from "../../data/experimentContent";
import { useLabStore } from "../../store/labStore";

export function LabAssistant() {
  const { experiment, toggleAssistant } = useLabStore();
  const hints = ASSISTANT_HINTS[experiment];

  return (
    <aside
      className="glass fixed bottom-16 right-4 z-50 w-[min(400px,calc(100%-2rem))] p-4"
      role="complementary"
      aria-label="Help"
    >
      <div className="mb-2 flex items-center justify-between">
        <h2 className="panel-title">Guide</h2>
        <button type="button" className="btn-ghost" onClick={toggleAssistant}>Close</button>
      </div>
      <ul className="space-y-2 text-xs text-lab-muted">
        {hints.map((h) => (
          <li key={h}>{h}</li>
        ))}
      </ul>
    </aside>
  );
}
