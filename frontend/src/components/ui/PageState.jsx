export function LoadingState({ message = "Loading..." }) {
    return (
        <div className="content-state">
            <div className="loading-spinner" />
            <p>{message}</p>
        </div>
    );
}

export function ErrorState({ message }) {
    return (
        <div className="content-state">
            <div className="alert alert-error" role="alert">
                {message}
            </div>
        </div>
    );
}

export function EmptyState({ title, message }) {
    return (
        <div className="content-state">
            <h3>{title}</h3>
            <p>{message}</p>
        </div>
    );
}

export function StatusBadge({ status }) {
    return (
        <span
            className={[
                "status-badge",
                `status-${status?.toLowerCase()}`,
            ].join(" ")}
        >
      {status ?? "UNKNOWN"}
    </span>
    );
}