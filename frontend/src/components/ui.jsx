// Small reusable pieces used across the pages.

export function Message({ error, success }) {
  if (error) return <div className="alert error" role="alert">{error}</div>;
  if (success) return <div className="alert success" role="status">{success}</div>;
  return null;
}

export const Badge = ({ status }) => <span className={`badge ${status}`}>{status}</span>;

export const Stat = ({ label, value }) => (
  <div className="card stat">
    <span>{label}</span>
    <strong>{value}</strong>
  </div>
);

export const PageTitle = ({ title, subtitle, children }) => (
  <div className="page-title">
    <div>
      <h1>{title}</h1>
      {subtitle && <p>{subtitle}</p>}
    </div>
    {children}
  </div>
);

// rows is null while loading
export function Table({ columns, rows, empty = 'Nothing here yet.', error }) {
  if (error) return <Message error={error} />;
  if (!rows) return <p className="muted">Loading...</p>;
  if (rows.length === 0) return <div className="card muted">{empty}</div>;
  return (
    <div className="card table-wrap">
      <table>
        <thead>
          <tr>{columns.map((c) => <th key={c.title}>{c.title}</th>)}</tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row._id}>{columns.map((c) => <td key={c.title}>{c.render(row)}</td>)}</tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export const Photo = ({ proof }) => (
  <a href={`/${proof.filePath}`} target="_blank" rel="noreferrer">
    <img className="thumb" src={`/${proof.filePath}`} alt="Teaching session" />
  </a>
);
