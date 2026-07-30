export default function PlaceholderPage({
                                            title,
                                        }) {
    return (
        <section>
            <header className="page-header">
                <div>
                    <h1>{title}</h1>

                    <p>
                        This page will be connected to
                        the corresponding backend
                        endpoints next.
                    </p>
                </div>
            </header>

            <div className="content-card placeholder-card">
                <h2>{title} page</h2>

                <p>
                    The routing and protected layout are
                    working. The feature content has not
                    been added yet.
                </p>
            </div>
        </section>
    );
}