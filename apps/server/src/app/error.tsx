'use client';

export default function Error({ reset }: { error: Error; reset: () => void }) {
  return (
    <div className="chassis" data-view="message">
      <div className="bed">
        <main className="glass stage">
          <div className="stage-message" role="alert">
            <h1>something jammed</h1>
            <p>the recordings are safe. reload to carry on.</p>
            <button type="button" className="glass-key" onClick={reset}>reload</button>
          </div>
        </main>
      </div>
    </div>
  );
}
