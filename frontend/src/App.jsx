import { useState } from 'react';
import './App.css';

const API_URL = 'http://localhost:5000/api/changelog';

export default function App() {
  const [form, setForm] = useState({ owner: '', repo: '', base: '', head: '' });
  const [output, setOutput] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [copied, setCopied] = useState(false);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const generate = async () => {
    setOutput('');
    setError('');
    setLoading(true);

    try {
      const res = await fetch(API_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || 'Request failed');
      }

      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let buffer = '';

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        const events = buffer.split('\n\n');
        buffer = events.pop();

        for (const evt of events) {
          if (!evt.startsWith('data: ')) continue;
          const payload = evt.slice(6);
          if (payload === '[DONE]') continue;

          const parsed = JSON.parse(payload);
          if (parsed.error) throw new Error(parsed.error);
          setOutput((prev) => prev + parsed.text);
        }
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const copyToClipboard = () => {
    navigator.clipboard.writeText(output);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="app">
      <header className="header">
        <div className="header__badge">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="12" cy="12" r="10" />
            <path d="M12 16v-4" />
            <path d="M12 8h.01" />
          </svg>
          Powered by AI
        </div>
        <h1 className="header__title">Commit → Changelog</h1>
        <p className="header__subtitle">
          Transform raw GitHub commits into beautifully formatted, categorized release notes instantly.
        </p>
      </header>

      <div className="card">
        <div className="form-grid">
          <div className="field">
            <label className="field__label">Owner</label>
            <input
              className="field__input"
              name="owner"
              placeholder="e.g. facebook"
              onChange={handleChange}
            />
          </div>
          <div className="field">
            <label className="field__label">Repository</label>
            <input
              className="field__input"
              name="repo"
              placeholder="e.g. react"
              onChange={handleChange}
            />
          </div>
          <div className="field">
            <label className="field__label">Base Ref</label>
            <input
              className="field__input"
              name="base"
              placeholder="e.g. v18.2.0"
              onChange={handleChange}
            />
          </div>
          <div className="field">
            <label className="field__label">Head Ref</label>
            <input
              className="field__input"
              name="head"
              placeholder="e.g. v18.3.0"
              onChange={handleChange}
            />
          </div>
        </div>

        <button className="button" onClick={generate} disabled={loading}>
          {loading ? (
            <>
              <span className="button__spinner" />
              Generating...
            </>
          ) : (
            <>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M12 3v18" />
                <path d="m8 8 4-4 4 4" />
              </svg>
              Generate Changelog
            </>
          )}
        </button>

        {error && (
          <div className="error">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="12" cy="12" r="10" />
              <path d="m15 9-6 6" />
              <path d="m9 9 6 6" />
            </svg>
            {error}
          </div>
        )}
      </div>

      {output && (
        <div className="output">
          <div className="output__header">
            <div className="output__title">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
                <polyline points="22 4 12 14.01 9 11.01" />
            </svg>
              Generated Changelog
            </div>
            <button className="output__copy" onClick={copyToClipboard}>
              {copied ? (
                <>
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <polyline points="20 6 9 17 4 12" />
                  </svg>
                  Copied
                </>
              ) : (
                <>
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <rect x="9" y="9" width="13" height="13" rx="2" ry="2" />
                    <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
                  </svg>
                  Copy
                </>
              )}
            </button>
          </div>
          <div className="output__content">
            {output}
            {loading && <span className="cursor" />}
          </div>
        </div>
      )}
    </div>
  );
}
