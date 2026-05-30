import { useState } from 'react'
import './App.css'

function toHex(r, g, b) {
  return '#' + [r, g, b].map(v => v.toString(16).padStart(2, '0')).join('')
}

function isDark(r, g, b) {
  return 0.299 * r + 0.587 * g + 0.114 * b < 128
}

export default function App() {
  const [prompt, setPrompt] = useState('')
  const [palette, setPalette] = useState(null)
  const [reasoning, setReasoning] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [copied, setCopied] = useState(null)

  async function handleSubmit(e) {
    e.preventDefault()
    if (!prompt.trim()) return
    setLoading(true)
    setError('')
    setPalette(null)
    setReasoning('')

    try {
      const res = await fetch('/api/color', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || 'Unknown error')
      setPalette(data.palette)
      setReasoning(data.reasoning)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  function copyHex(hex, i) {
    navigator.clipboard?.writeText(hex)
    setCopied(i)
    setTimeout(() => setCopied(null), 1500)
  }

  return (
    <div className="app">
      <header className="app-header">
        <h1>Chromatic</h1>
        <p>Describe anything. Get its palette.</p>
      </header>

      <form onSubmit={handleSubmit} className="input-form">
        <input
          type="text"
          value={prompt}
          onChange={e => setPrompt(e.target.value)}
          placeholder="a rainy Tuesday in November..."
          maxLength={500}
          disabled={loading}
          autoFocus
        />
        <button type="submit" disabled={loading || !prompt.trim()}>
          {loading ? 'Generating…' : 'Generate'}
        </button>
      </form>

      {error && <p className="error">{error}</p>}

      {palette && (
        <div className="results">
          <div className="palette">
            {palette.map((color, i) => {
              const hex = toHex(color.r, color.g, color.b)
              const dark = isDark(color.r, color.g, color.b)
              return (
                <div
                  key={i}
                  className="swatch"
                  style={{ backgroundColor: hex }}
                  onClick={() => copyHex(hex, i)}
                  title="Click to copy"
                >
                  <div className={`swatch-info ${dark ? 'light-text' : 'dark-text'}`}>
                    <span className="swatch-name">{color.name}</span>
                    <span className="swatch-role">{color.role}</span>
                    <span className="swatch-hex">
                      {copied === i ? 'Copied!' : hex}
                    </span>
                  </div>
                </div>
              )
            })}
          </div>
          <p className="reasoning">{reasoning}</p>
        </div>
      )}
    </div>
  )
}
