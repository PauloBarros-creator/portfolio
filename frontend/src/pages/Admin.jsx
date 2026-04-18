import { useState, useEffect, useCallback } from 'react'

const API = import.meta.env.VITE_API_BASE ?? '/api'

export default function Admin() {
  const [key, setKey] = useState(() => sessionStorage.getItem('admin_key') ?? '')
  const [authed, setAuthed] = useState(false)
  const [links, setLinks] = useState([])
  const [url, setUrl] = useState('')
  const [code, setCode] = useState('')
  const [alert, setAlert] = useState(null)
  const [loading, setLoading] = useState(false)

  const authHeaders = { 'Content-Type': 'application/json', 'X-Admin-Key': key }

  const flash = (type, msg) => {
    setAlert({ type, msg })
    setTimeout(() => setAlert(null), 4000)
  }

  const fetchLinks = useCallback(async (currentKey = key) => {
    const res = await fetch(`${API}/links`, {
      headers: { 'X-Admin-Key': currentKey },
    })
    if (res.ok) {
      setLinks(await res.json())
      setAuthed(true)
      sessionStorage.setItem('admin_key', currentKey)
    } else if (res.status === 401) {
      setAuthed(false)
      flash('error', 'Invalid key')
    }
  }, [key])

  useEffect(() => {
    if (key) fetchLinks()
  }, [])

  const handleLogin = (e) => {
    e.preventDefault()
    fetchLinks(key)
  }

  const handleCreate = async (e) => {
    e.preventDefault()
    setLoading(true)
    try {
      const res = await fetch(`${API}/shorten`, {
        method: 'POST',
        headers: authHeaders,
        body: JSON.stringify({ url, code: code || undefined }),
      })
      const data = await res.json()
      if (res.ok) {
        flash('success', `Created: /go/${data.code}`)
        setUrl('')
        setCode('')
        fetchLinks()
      } else {
        flash('error', data.error ?? 'Failed to create link')
      }
    } finally {
      setLoading(false)
    }
  }

  const handleDelete = async (linkCode) => {
    if (!confirm(`Delete /go/${linkCode}?`)) return
    const res = await fetch(`${API}/links/${linkCode}`, {
      method: 'DELETE',
      headers: authHeaders,
    })
    if (res.ok) {
      setLinks((prev) => prev.filter((l) => l.code !== linkCode))
      flash('success', `Deleted /go/${linkCode}`)
    } else {
      flash('error', 'Failed to delete')
    }
  }

  const copyLink = (linkCode) => {
    navigator.clipboard.writeText(`${window.location.origin}/go/${linkCode}`)
    flash('success', 'Copied to clipboard')
  }

  const signOut = () => {
    setAuthed(false)
    sessionStorage.removeItem('admin_key')
  }

  if (!authed) {
    return (
      <div className="admin-container">
        <h1 style={{ marginBottom: '2rem' }}>Admin</h1>
        {alert && <div className={`alert alert-${alert.type}`}>{alert.msg}</div>}
        <form onSubmit={handleLogin}>
          <div className="form-group">
            <label>Admin key</label>
            <input
              type="password"
              value={key}
              onChange={(e) => setKey(e.target.value)}
              placeholder="Enter your ADMIN_KEY"
              autoFocus
            />
          </div>
          <button type="submit" className="btn btn-primary">Sign in</button>
        </form>
      </div>
    )
  }

  return (
    <div className="admin-container">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
        <h1>URL Shortener</h1>
        <button className="btn btn-outline btn-sm" onClick={signOut}>Sign out</button>
      </div>

      {alert && <div className={`alert alert-${alert.type}`}>{alert.msg}</div>}

      <form onSubmit={handleCreate} style={{ marginBottom: '2.5rem' }}>
        <div className="form-group">
          <label>Destination URL</label>
          <input
            type="url"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            placeholder="https://example.com"
            required
          />
        </div>
        <div className="form-group">
          <label>
            Short code{' '}
            <span style={{ color: 'var(--muted)', fontWeight: 400 }}>
              (optional — auto-generated if blank)
            </span>
          </label>
          <input
            value={code}
            onChange={(e) => setCode(e.target.value)}
            placeholder="cv, github, linkedin…"
            pattern="[a-z0-9\-]+"
            title="Lowercase letters, numbers, and hyphens only"
          />
        </div>
        <button type="submit" className="btn btn-primary" disabled={loading}>
          {loading ? 'Creating…' : 'Create short link'}
        </button>
      </form>

      {links.length === 0 ? (
        <p style={{ color: 'var(--muted)' }}>No links yet.</p>
      ) : (
        <table className="links-table">
          <thead>
            <tr>
              <th>Code</th>
              <th>Destination</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {links.map((l) => (
              <tr key={l.code}>
                <td><span className="code">/go/{l.code}</span></td>
                <td style={{ maxWidth: 300, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                  <a href={l.url} target="_blank" rel="noopener noreferrer" style={{ color: 'var(--muted)', fontSize: '0.85rem' }}>
                    {l.url}
                  </a>
                </td>
                <td>
                  <div style={{ display: 'flex', gap: '0.5rem', justifyContent: 'flex-end' }}>
                    <button className="btn btn-outline btn-sm" onClick={() => copyLink(l.code)}>Copy</button>
                    <button className="btn btn-danger btn-sm" onClick={() => handleDelete(l.code)}>Delete</button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  )
}
