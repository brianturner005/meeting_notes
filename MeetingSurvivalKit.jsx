/**
 * Meeting Survival Kit — MeetingSurvivalKit.jsx
 * Note: Originally specced for claude-sonnet-4-20250514 (deprecated).
 *       Using claude-sonnet-4-6 as the current equivalent.
 */
import React, { useState } from 'react';

const MODEL = 'claude-sonnet-4-6';
const MAX_TOKENS = 1000;
const API_URL = 'https://api.anthropic.com/v1/messages';

const SYSTEM_PROMPT = `You are a meeting notes assistant. Extract structured information from raw meeting notes and return ONLY valid JSON — no markdown, no preamble, no backticks.

Return this exact shape:
{
  "summary": "2-3 sentence overview of the meeting",
  "decisions": ["decision 1", "decision 2"],
  "action_items": [
    { "item": "description", "owner": "name or blank", "due_date": "date or blank" }
  ],
  "open_questions": ["question 1", "question 2"]
}`;

function Header() {
  return (
    <header className="text-center mb-8">
      <h1 className="text-3xl font-bold text-white tracking-tight">
        📋 Meeting Survival Kit
      </h1>
      <p className="text-gray-400 mt-2 text-sm">
        Paste your raw notes — get back decisions, action items, and open questions
      </p>
    </header>
  );
}

function InputPanel({ formData, onChange, onSubmit }) {
  const { title, date, attendees, notes, apiKey, loading } = formData;
  const canSubmit = notes.trim().length > 0 && apiKey.trim().length > 0 && !loading;

  return (
    <div className="bg-gray-800 border border-gray-700 rounded-2xl p-6 space-y-5">
      <div>
        <label className="block text-xs font-semibold text-gray-400 uppercase tracking-wider mb-1.5">
          Anthropic API Key
        </label>
        <input
          type="password"
          value={apiKey}
          onChange={e => onChange('apiKey', e.target.value)}
          placeholder="sk-ant-api03-…"
          className="w-full bg-gray-700 text-white placeholder-gray-500 rounded-lg px-3.5 py-2.5 text-sm border border-gray-600 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition"
        />
        <p className="text-gray-500 text-xs mt-1">
          Your key is used only in this browser session and never stored.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {[
          { field: 'title',     label: 'Meeting Title', placeholder: 'Q3 Planning Review'  },
          { field: 'date',      label: 'Date',          placeholder: '2025-05-27'           },
          { field: 'attendees', label: 'Attendees',     placeholder: 'Alice, Bob, Carol'    },
        ].map(({ field, label, placeholder }) => (
          <div key={field}>
            <label className="block text-xs font-semibold text-gray-400 uppercase tracking-wider mb-1.5">
              {label} <span className="font-normal normal-case text-gray-600">optional</span>
            </label>
            <input
              type="text"
              value={formData[field]}
              onChange={e => onChange(field, e.target.value)}
              placeholder={placeholder}
              className="w-full bg-gray-700 text-white placeholder-gray-500 rounded-lg px-3.5 py-2.5 text-sm border border-gray-600 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition"
            />
          </div>
        ))}
      </div>

      <div>
        <label className="block text-xs font-semibold text-gray-400 uppercase tracking-wider mb-1.5">
          Meeting Notes <span className="font-normal normal-case text-gray-600">required</span>
        </label>
        <textarea
          value={notes}
          onChange={e => onChange('notes', e.target.value)}
          placeholder="Paste your raw meeting notes here…"
          rows={10}
          className="w-full bg-gray-700 text-white placeholder-gray-500 rounded-lg px-3.5 py-2.5 text-sm border border-gray-600 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition resize-y font-mono leading-relaxed"
        />
      </div>

      <button
        onClick={onSubmit}
        disabled={!canSubmit}
        className="w-full flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-500 active:bg-blue-700 disabled:bg-gray-700 disabled:cursor-not-allowed text-white font-semibold py-3 px-6 rounded-xl transition-colors text-sm"
      >
        {loading ? (
          <>
            <svg className="animate-spin h-4 w-4 shrink-0" viewBox="0 0 24 24" fill="none">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
            </svg>
            Summarizing…
          </>
        ) : (
          <>✨ Summarize Meeting</>
        )}
      </button>
    </div>
  );
}

function OutputPanel({ result, title, date, onCopy, copied }) {
  if (!result) return null;
  const { summary, decisions = [], action_items = [], open_questions = [] } = result;

  return (
    <div className="bg-gray-800 border border-gray-700 rounded-2xl p-6 space-y-6">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h2 className="text-white font-bold text-lg leading-none">Meeting Summary</h2>
          {(title || date) && (
            <p className="text-gray-400 text-xs mt-1">{[title, date].filter(Boolean).join(' · ')}</p>
          )}
        </div>
        <button
          onClick={onCopy}
          className="shrink-0 flex items-center gap-1.5 text-xs text-gray-400 hover:text-white border border-gray-600 hover:border-gray-400 px-3 py-1.5 rounded-lg transition-colors"
        >
          {copied ? '✅ Copied!' : '📋 Copy all'}
        </button>
      </div>

      {summary && <p className="text-gray-300 leading-relaxed">{summary}</p>}

      {decisions.length > 0 && (
        <section>
          <h3 className="text-xs font-bold uppercase tracking-widest text-gray-500 mb-3">✅ Decisions</h3>
          <ul className="space-y-2">
            {decisions.map((d, i) => (
              <li key={i} className="flex gap-2 text-gray-300 text-sm">
                <span className="text-blue-400 mt-0.5 shrink-0">•</span>
                <span>{d}</span>
              </li>
            ))}
          </ul>
        </section>
      )}

      {action_items.length > 0 && (
        <section>
          <h3 className="text-xs font-bold uppercase tracking-widest text-gray-500 mb-3">🎯 Action Items</h3>
          <div className="space-y-2">
            {action_items.map((ai, i) => (
              <div key={i} className="flex flex-wrap items-start gap-2 bg-gray-900/50 border border-gray-700 rounded-lg px-4 py-3">
                <span className="flex-1 text-gray-200 text-sm min-w-0">{ai.item}</span>
                <div className="flex flex-wrap gap-1.5 shrink-0">
                  {ai.owner && (
                    <span className="inline-flex items-center gap-1 bg-gray-700 text-gray-300 text-xs px-2.5 py-1 rounded-full">
                      👤 {ai.owner}
                    </span>
                  )}
                  {ai.due_date && (
                    <span className="inline-flex items-center gap-1 bg-amber-950 text-amber-300 text-xs px-2.5 py-1 rounded-full border border-amber-800/50">
                      📅 {ai.due_date}
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {open_questions.length > 0 && (
        <section>
          <h3 className="text-xs font-bold uppercase tracking-widest text-gray-500 mb-3">❓ Open Questions</h3>
          <ul className="space-y-2">
            {open_questions.map((q, i) => (
              <li key={i} className="flex gap-2 text-gray-300 text-sm">
                <span className="text-yellow-400 mt-0.5 shrink-0">•</span>
                <span>{q}</span>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}

function ApiError({ message, onRetry }) {
  return (
    <div className="bg-red-950/60 border border-red-800 rounded-2xl p-4 flex items-start gap-3">
      <span className="text-red-400 text-xl shrink-0">⚠️</span>
      <div className="flex-1 min-w-0">
        <p className="text-red-300 font-semibold text-sm">API Error</p>
        <p className="text-red-400 text-xs mt-1 break-words">{message}</p>
        <button onClick={onRetry} className="mt-2 text-xs text-red-300 hover:text-white underline transition-colors">
          Try again
        </button>
      </div>
    </div>
  );
}

function ParseError({ raw }) {
  return (
    <div className="bg-yellow-950/60 border border-yellow-800 rounded-2xl p-4">
      <p className="text-yellow-300 font-semibold text-sm">⚠️ Could not parse response</p>
      <p className="text-yellow-500 text-xs mt-1">Claude returned output that isn't valid JSON. Here's the raw text:</p>
      <pre className="mt-2 text-xs text-yellow-200 bg-yellow-950/40 p-3 rounded-lg overflow-auto max-h-48 whitespace-pre-wrap break-words">
        {raw}
      </pre>
    </div>
  );
}

export default function MeetingSurvivalKit() {
  const [formData, setFormData] = useState({
    title: '', date: '', attendees: '', notes: '', apiKey: '', loading: false,
  });
  const [error, setError] = useState(null);
  const [result, setResult] = useState(null);
  const [copied, setCopied] = useState(false);

  const handleChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const buildUserMessage = () => {
    const { title, date, attendees, notes } = formData;
    const lines = [];
    if (title)     lines.push(`Meeting: ${title}`);
    if (date)      lines.push(`Date: ${date}`);
    if (attendees) lines.push(`Attendees: ${attendees}`);
    lines.push('');
    lines.push('Notes:');
    lines.push(notes);
    return lines.join('\n');
  };

  const handleSubmit = async () => {
    const { notes, apiKey } = formData;
    if (!notes.trim() || !apiKey.trim()) return;

    setFormData(prev => ({ ...prev, loading: true }));
    setError(null);
    setResult(null);

    try {
      const response = await fetch(API_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-api-key': apiKey,
          'anthropic-version': '2023-06-01',
          'anthropic-dangerous-direct-browser-access': 'true',
        },
        body: JSON.stringify({
          model: MODEL,
          max_tokens: MAX_TOKENS,
          system: SYSTEM_PROMPT,
          messages: [{ role: 'user', content: buildUserMessage() }],
        }),
      });

      if (!response.ok) {
        let msg = `HTTP ${response.status}`;
        try { const errJson = await response.json(); msg = errJson?.error?.message ?? msg; } catch {}
        throw new Error(msg);
      }

      const data = await response.json();
      const rawText = (data.content?.[0]?.text ?? '').trim();
      const cleaned = rawText.replace(/^```(?:json)?\s*/i, '').replace(/\s*```\s*$/, '').trim();

      try {
        const parsed = JSON.parse(cleaned);
        setResult(parsed);
      } catch {
        setError({ type: 'parse', raw: rawText });
      }
    } catch (err) {
      setError({ type: 'api', message: err.message });
    } finally {
      setFormData(prev => ({ ...prev, loading: false }));
    }
  };

  const buildCopyText = () => {
    if (!result) return '';
    const { title, date } = formData;
    const { summary = '', decisions = [], action_items = [], open_questions = [] } = result;
    const lines = ['MEETING SUMMARY'];
    const meta = [title, date].filter(Boolean).join(' | ');
    if (meta) lines.push(meta);
    lines.push('', 'SUMMARY', summary);
    if (decisions.length) { lines.push('', 'DECISIONS'); decisions.forEach(d => lines.push(`- ${d}`)); }
    if (action_items.length) {
      lines.push('', 'ACTION ITEMS');
      action_items.forEach(ai => {
        const parts = [ai.item];
        if (ai.owner) parts.push(`Owner: ${ai.owner}`);
        if (ai.due_date) parts.push(`Due: ${ai.due_date}`);
        lines.push(`- ${parts.join(' | ')}`);
      });
    }
    if (open_questions.length) { lines.push('', 'OPEN QUESTIONS'); open_questions.forEach(q => lines.push(`- ${q}`)); }
    return lines.join('\n');
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(buildCopyText());
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {}
  };

  return (
    <div className="min-h-screen bg-gray-900 py-10 px-4">
      <div className="max-w-2xl mx-auto space-y-6">
        <Header />
        <InputPanel formData={formData} onChange={handleChange} onSubmit={handleSubmit} />
        {error?.type === 'api' && <ApiError message={error.message} onRetry={handleSubmit} />}
        {error?.type === 'parse' && <ParseError raw={error.raw} />}
        {result && <OutputPanel result={result} title={formData.title} date={formData.date} onCopy={handleCopy} copied={copied} />}
      </div>
    </div>
  );
}
