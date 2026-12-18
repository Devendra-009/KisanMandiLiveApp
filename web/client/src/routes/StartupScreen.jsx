export default function StartupScreen() {
  return <main className="min-h-screen bg-slate-50 p-5" aria-busy="true">
    <div className="mx-auto max-w-xl space-y-4">
      <h1 className="text-xl font-bold">Kisan Mandi Live</h1>
      <p role="status" className="sr-only">Loading Kisan Mandi Live</p>
      <div className="h-11 rounded-xl bg-slate-100" aria-hidden="true"/>
      {[0, 1].map(row => <div key={row} className="card space-y-3 p-4" aria-hidden="true">
        <div className="h-4 w-1/3 rounded bg-slate-100"/>
        <div className="h-40 rounded-xl bg-slate-100"/>
        <div className="h-3 w-2/3 rounded bg-slate-100"/>
      </div>)}
    </div>
  </main>;
}
