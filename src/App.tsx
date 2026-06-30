const REPO_URL = 'https://github.com/FelipeFlorez55/recall'
const AUTHOR_URL = 'https://felipeflorez.dev'

// Scaffold shell. The RAG pipeline UI (query box, layer visualizer, A/B panel,
// eval scores) is built against specs/ — see CLAUDE.md "The RAG pipeline".
export function App() {
  return (
    <div className="mx-auto flex min-h-[100dvh] max-w-3xl flex-col gap-6 px-4 py-6 sm:px-6 sm:py-10">
      <header className="text-center">
        <h1 className="font-(family-name:--font-display) text-3xl font-bold tracking-tight sm:text-4xl">
          Recall
        </h1>
        <p className="mx-auto mt-2 max-w-md text-sm text-muted">
          Watch RAG retrieve, layer by layer — 100% in your browser.
        </p>
      </header>

      <main className="flex-1 rounded-(--radius) border border-border bg-surface p-6 text-sm text-muted">
        Scaffold ready. Pipeline UI is built against the specs.
      </main>

      <footer className="mt-auto flex flex-wrap items-center gap-x-4 gap-y-1 border-t border-border pt-4 text-xs text-faint">
        <a
          href={REPO_URL}
          target="_blank"
          rel="noreferrer"
          className="text-muted underline-offset-2 hover:underline"
        >
          Source ↗
        </a>
        <a
          href={AUTHOR_URL}
          target="_blank"
          rel="noreferrer"
          className="text-muted underline-offset-2 hover:underline"
        >
          felipeflorez.dev ↗
        </a>
      </footer>
    </div>
  )
}
