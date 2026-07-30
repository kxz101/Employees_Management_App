import { Link } from "react-router";

export default function NotFoundPage() {
    return (
        <main className="not-found-page">
            <div className="content-card placeholder-card">
                <span className="error-code">404</span>

                <h1>Page not found</h1>

                <p>
                    The requested page does not exist.
                </p>

                <Link
                    className="primary-button link-button"
                    to="/dashboard"
                >
                    Return to dashboard
                </Link>
            </div>
        </main>
    );
}