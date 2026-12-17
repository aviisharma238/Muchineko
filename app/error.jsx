'use client';

export default function GlobalError({ reset }) {
  return (
    <main className="app-shell">
      <section className="overlay">
        <div className="card modal-card">
          <img src="/logo.png" alt="Muchineko logo" className="modal-logo" />
          <h2 className="modal-title">Catnap Interruption!</h2>
          <p className="modal-sub">
            Something unexpected tripped up the rooftops. Let’s bounce right
            back!
          </p>
          <div className="modal-actions">
            <button
              type="button"
              className="primary-btn"
              onClick={() => reset()}
            >
              Reload Game
            </button>
          </div>
        </div>
      </section>
    </main>
  );
}
