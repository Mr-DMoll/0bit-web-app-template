/** Stand-in content until the real design arrives: says what the page will hold. */
export function Placeholder({ title, items }: { title: string; items: string[] }) {
  return (
    <section className="card card-pad placeholder stack" style={{ ["--gap" as string]: "14px" }}>
      <div className="row" style={{ justifyContent: "space-between" }}>
        <h2 style={{ fontSize: 17 }}>{title}</h2>
        <span className="badge badge-accent">Placeholder · no design yet</span>
      </div>
      <p className="small muted">This page will contain:</p>
      <ul>{items.map((t) => <li key={t}>{t}</li>)}</ul>
    </section>
  );
}
