import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App'
import './styles.css'

type BoundaryState = { error: Error | null }

class AppErrorBoundary extends React.Component<React.PropsWithChildren, BoundaryState> {
  state: BoundaryState = { error: null }

  static getDerivedStateFromError(error: Error): BoundaryState {
    return { error }
  }

  componentDidCatch(error: Error, info: React.ErrorInfo) {
    console.error('[XCAPE] Falha durante a renderização da aplicação:', error, info.componentStack)
  }

  render() {
    if (this.state.error) {
      return (
        <main style={{ minHeight: '100vh', background: '#09090d', color: '#fff', display: 'grid', placeItems: 'center', padding: '24px', fontFamily: 'system-ui, sans-serif' }}>
          <section style={{ width: '100%', maxWidth: '640px', border: '1px solid #ffffff22', borderRadius: '20px', background: '#111119', padding: '28px' }}>
            <p style={{ color: '#c4b5fd', fontSize: '11px', fontWeight: 800, letterSpacing: '.2em' }}>XCAPE / DIAGNÓSTICO</p>
            <h1 style={{ margin: '14px 0', fontSize: '26px', fontWeight: 800 }}>A interface encontrou um erro.</h1>
            <p style={{ color: '#ffffff99', fontSize: '14px', lineHeight: 1.6 }}>A falha foi isolada para evitar uma página totalmente branca. Atualize a página; se persistir, envie o detalhe técnico abaixo.</p>
            <pre style={{ marginTop: '18px', padding: '14px', borderRadius: '10px', background: '#0008', color: '#fda4af', whiteSpace: 'pre-wrap', overflowWrap: 'anywhere', fontSize: '12px' }}>{this.state.error.message || String(this.state.error)}</pre>
            <button type="button" onClick={() => window.location.reload()} style={{ marginTop: '20px', border: 0, borderRadius: '999px', padding: '12px 18px', background: '#7c3aed', color: '#fff', fontWeight: 700, cursor: 'pointer' }}>Recarregar XCAPE</button>
          </section>
        </main>
      )
    }
    return this.props.children
  }
}

const root = document.getElementById('root')
if (!root) {
  document.body.innerHTML = '<main style="min-height:100vh;background:#09090d;color:white;display:grid;place-items:center;font:16px system-ui">XCAPE: elemento raiz não encontrado.</main>'
} else {
  ReactDOM.createRoot(root).render(
    <React.StrictMode>
      <AppErrorBoundary>
        <App />
      </AppErrorBoundary>
    </React.StrictMode>,
  )
}
