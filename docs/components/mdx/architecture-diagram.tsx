const STOPS = [
  { name: 'sdk', does: 'records and masks, in the page' },
  { name: 'transport', does: 'batches every five seconds' },
  { name: 'ingest', does: 'checks each batch at the door' },
  { name: 'sqlite', does: 'keeps everything in one file' },
  { name: 'dashboard', does: 'reads it back, and plays it' },
];

/** The signal path, drawn once and still: a line, five stops, one arrow. */
export function ArchitectureDiagram() {
  return (
    <div className="path-frame not-prose">
      <ol className="path">
        {STOPS.map((s) => (
          <li key={s.name}>
            <strong>{s.name}</strong>
            <span>{s.does}</span>
          </li>
        ))}
      </ol>
    </div>
  );
}
