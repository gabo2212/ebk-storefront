import type { Failure } from "../../src/application/result";

export function DomainAlert({ error, onDismiss }: { error: Failure; onDismiss?: () => void }) {
  return (
    <div className="domain-alert" role="alert">
      <p className="domain-alert-code">{error.code}</p>
      <p>{error.message}</p>
      {onDismiss ? (
        <button type="button" className="domain-alert-dismiss" onClick={onDismiss}>
          Dismiss
        </button>
      ) : null}
    </div>
  );
}