import { useEffect, useMemo, useState } from 'react'
import './App.css'
import { createAPIClient, type GenerationTask, type Project, type PublicConfig } from './api/client'

function App() {
  const api = useMemo(() => createAPIClient(), [])
  const [config, setConfig] = useState<PublicConfig | null>(null)
  const [projects, setProjects] = useState<Project[]>([])
  const [tasks, setTasks] = useState<GenerationTask[]>([])
  const [error, setError] = useState('')

  useEffect(() => {
    let cancelled = false
    Promise.all([api.getConfig(), api.listProjects(), api.listGenerationTasks()])
      .then(([nextConfig, nextProjects, nextTasks]) => {
        if (cancelled) return
        setConfig(nextConfig)
        setProjects(nextProjects)
        setTasks(nextTasks.items)
      })
      .catch((nextError: unknown) => {
        if (!cancelled) setError(nextError instanceof Error ? nextError.message : String(nextError))
      })
    return () => {
      cancelled = true
    }
  }, [api])

  return (
    <main className="app-shell">
      <section className="status-panel">
        <p className="eyebrow">SeeDance Frontend</p>
        <h1>API contract shell</h1>
        <p className="lede">This clean frontend repo consumes the backend through /api/v1 only. It is ready for the new executor and manager UI rebuild.</p>
        <div className="status-grid">
          <Status label="Backend" value={error ? 'Disconnected' : config ? 'Connected' : 'Loading'} tone={error ? 'bad' : config ? 'good' : 'idle'} />
          <Status label="Video key" value={config?.arkAPIKeyConfigured ? 'Configured' : 'Missing'} tone={config?.arkAPIKeyConfigured ? 'good' : 'idle'} />
          <Status label="Image key" value={config?.image2APIKeyConfigured ? 'Configured' : 'Missing'} tone={config?.image2APIKeyConfigured ? 'good' : 'idle'} />
        </div>
        {error && <p className="error">{error}</p>}
      </section>

      <section className="data-panel">
        <div>
          <h2>Projects</h2>
          <strong>{projects.length}</strong>
        </div>
        <div>
          <h2>Recent tasks</h2>
          <strong>{tasks.length}</strong>
        </div>
      </section>
    </main>
  )
}

function Status({ label, value, tone }: { label: string; value: string; tone: 'good' | 'bad' | 'idle' }) {
  return (
    <div className={'status-card ' + tone}>
      <span>{label}</span>
      <strong>{value}</strong>
    </div>
  )
}

export default App
