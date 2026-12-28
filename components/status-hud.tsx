export function StatusPill() {
  return <div className="status interactive">Click the element to reselect</div>;
}

export function CopiedToast() {
  return (
    <div className="status" role="status" data-editui="copied-toast">
      Copied. Paste it into your agent.
    </div>
  );
}

export function ExitButton({ onExit }: { onExit: () => void }) {
  return (
    <button type="button" className="exit interactive" data-editui="exit" onClick={onExit}>
      Exit (Esc)
    </button>
  );
}
