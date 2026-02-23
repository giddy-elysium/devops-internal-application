export function renderApp() {
  return `
    <main class="min-h-screen flex items-center justify-center p-6">
      <section class="w-full max-w-3xl rounded-2xl border border-slate-700 bg-slate-900/80 p-8 shadow-2xl">
        <p class="text-sky-300 uppercase tracking-widest text-xs font-bold">Scaffold ready</p>
        <h1 class="mt-2 text-4xl font-bold">DevOps Internal Application</h1>
        <p class="mt-4 text-slate-300 leading-7">
          JavaScript frontend scaffold using Vite + Tailwind CSS + Babel + Jest.
        </p>
        <ul class="mt-4 list-disc pl-5 text-slate-300 space-y-1">
          <li>FastAPI + Pytest backend is included under <code>backend/</code>.</li>
          <li>Frontend build tooling uses Vite.</li>
          <li>Unit tests run with Jest.</li>
        </ul>
      </section>
    </main>
  `
}
