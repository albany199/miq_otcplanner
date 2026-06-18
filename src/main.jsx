import React from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'

class RuntimeErrorBoundary extends React.Component {
  constructor(props) {
    super(props)
    this.state = { error: null }
  }

  static getDerivedStateFromError(error) {
    return { error }
  }

  render() {
    if (this.state.error) {
      return <BootError error={this.state.error} />
    }

    return this.props.children
  }
}

function BootError({ error }) {
  return (
    <main className="grid min-h-screen place-items-center bg-slate-200 p-6 text-slate-950">
      <section className="w-full max-w-2xl rounded-lg border border-red-200 bg-white p-6 shadow-panel">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-red-600">Frontend Runtime Error</p>
        <h1 className="mt-3 text-2xl font-semibold">React could not render OTC Planner.</h1>
        <p className="mt-3 rounded-md bg-red-50 px-3 py-2 text-sm font-semibold text-red-700">
          {error?.message || String(error)}
        </p>
        <pre className="mt-4 max-h-72 overflow-auto rounded-md bg-slate-950 p-4 text-sm text-red-100">
          {error?.stack || error?.message || String(error)}
        </pre>
      </section>
    </main>
  )
}

const rootElement = document.getElementById('root')
const root = createRoot(rootElement)

import('./App.jsx')
  .then(({ default: App }) => {
    rootElement.dataset.reactMounted = 'true'
    rootElement.removeAttribute('style')
    root.render(
      <React.StrictMode>
        <RuntimeErrorBoundary>
          <App />
        </RuntimeErrorBoundary>
      </React.StrictMode>,
    )
  })
  .catch((error) => {
    root.render(<BootError error={error} />)
  })
