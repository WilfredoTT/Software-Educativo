import React, { useRef, useEffect, useState, useCallback } from 'react';
import { Play, Terminal, Cpu, BookOpen, Zap, RotateCcw } from 'lucide-react';

/* ═══════════════════════════════════════════════════════════
   Python Syntax Highlighter — Tokenizer state machine
   Handles: comments, strings (f/r/b prefixes, triple-quote),
   keywords, built-ins, numbers, operators.
   Returns an HTML string safe to inject via dangerouslySetInnerHTML.
═══════════════════════════════════════════════════════════ */

const PY_KEYWORDS = new Set([
  'def','return','if','elif','else','while','for','in','not','and','or',
  'True','False','None','import','from','class','pass','break','continue',
  'lambda','try','except','finally','with','as','del','yield','global',
  'nonlocal','raise','assert','is','async','await'
]);

const PY_BUILTINS = new Set([
  'print','input','len','range','str','int','float','list','dict','tuple',
  'set','bool','type','sorted','enumerate','zip','map','filter','sum',
  'min','max','abs','round','super','isinstance','hasattr','getattr',
  'setattr','open','format','repr','vars','dir','id','hex','bin','oct',
  'append','remove','pop','insert','extend','clear','copy','index','count',
  'upper','lower','strip','split','join','replace','find','startswith','endswith'
]);

const STR_PREFIXES = new Set(['f','r','b','u','rb','br','fr','rf']);

function esc(ch) {
  if (ch === '&') return '&amp;';
  if (ch === '<') return '&lt;';
  if (ch === '>') return '&gt;';
  return ch;
}

function escStr(s) {
  return s.split('').map(esc).join('');
}

/** Parse a string literal starting at code[i], return [htmlSpan, newIndex] */
function parseString(code, i, prefix = '') {
  const n = code.length;
  const q = code[i];
  let seg = escStr(prefix);

  // Triple quote?
  if (code[i + 1] === q && code[i + 2] === q) {
    seg += esc(q) + esc(q) + esc(q);
    i += 3;
    while (i < n) {
      if (code[i] === q && code[i + 1] === q && code[i + 2] === q) {
        seg += esc(q) + esc(q) + esc(q);
        i += 3;
        break;
      }
      seg += esc(code[i++]);
    }
  } else {
    seg += esc(q);
    i++;
    while (i < n && code[i] !== q && code[i] !== '\n') {
      if (code[i] === '\\' && i + 1 < n) {
        seg += esc(code[i++]);
      }
      if (i < n) seg += esc(code[i++]);
    }
    if (i < n && code[i] === q) { seg += esc(q); i++; }
  }

  return [`<span class="hl-string">${seg}</span>`, i];
}

export function highlightPython(code) {
  let result = '';
  let i = 0;
  const n = code.length;

  while (i < n) {
    const ch = code[i];

    // ── Comment ──────────────────────────────────────────────
    if (ch === '#') {
      let seg = '';
      while (i < n && code[i] !== '\n') seg += esc(code[i++]);
      result += `<span class="hl-comment">${seg}</span>`;
      continue;
    }

    // ── String literal ────────────────────────────────────────
    if (ch === '"' || ch === "'") {
      const [html, newI] = parseString(code, i);
      result += html;
      i = newI;
      continue;
    }

    // ── Number ────────────────────────────────────────────────
    if (ch >= '0' && ch <= '9') {
      let num = '';
      while (i < n && (/\d/.test(code[i]) || code[i] === '.' || code[i] === 'e' || code[i] === 'E')) {
        num += code[i++];
      }
      result += `<span class="hl-number">${num}</span>`;
      continue;
    }

    // ── Identifier → keyword / built-in / string prefix ──────
    if (/[a-zA-Z_]/.test(ch)) {
      let word = '';
      while (i < n && /[\w]/.test(code[i])) word += code[i++];

      const lw = word.toLowerCase();

      // String prefix immediately followed by a quote
      if (STR_PREFIXES.has(lw) && i < n && (code[i] === '"' || code[i] === "'")) {
        const [html, newI] = parseString(code, i, word);
        result += html;
        i = newI;
        continue;
      }

      if (PY_KEYWORDS.has(word)) {
        result += `<span class="hl-keyword">${escStr(word)}</span>`;
      } else if (PY_BUILTINS.has(word)) {
        result += `<span class="hl-builtin">${escStr(word)}</span>`;
      } else {
        result += escStr(word);
      }
      continue;
    }

    // ── Operators ─────────────────────────────────────────────
    if ('=+-*/%<>!&|^~@'.includes(ch)) {
      result += `<span class="hl-operator">${esc(ch)}</span>`;
      i++;
      continue;
    }

    // ── Default ───────────────────────────────────────────────
    result += esc(ch);
    i++;
  }

  return result;
}

/* ═══════════════════════════════════════════════════════════
   Shared editor metrics — must be identical between the
   <pre> highlight layer and the transparent <textarea>
═══════════════════════════════════════════════════════════ */
const EDITOR_FONT   = "'Fira Code', 'Courier New', Courier, monospace";
const EDITOR_SIZE   = '0.875rem';
const EDITOR_LH     = '1.6';
const EDITOR_PAD    = '12px 14px';

/* ═══════════════════════════════════════════════════════════
   EditorConsole component
═══════════════════════════════════════════════════════════ */

/**
 * EditorConsole — Python code editor with syntax highlighting overlay,
 * a Ctrl+Enter run shortcut, a pinned mission context header (inborrable),
 * and a scrollable runtime output terminal.
 */
export default function EditorConsole({
  code,
  setCode,
  onRun,
  onReset,
  consoleLogs,
  isRunning,
  pyodideLoaded,
  activeMission
}) {
  const textareaRef    = useRef(null);
  const lineNumRef     = useRef(null);
  const highlightRef   = useRef(null);
  const terminalEndRef = useRef(null);

  // Sync scroll: textarea → line numbers + highlight layer
  const handleScroll = useCallback(() => {
    const ta = textareaRef.current;
    if (!ta) return;
    if (lineNumRef.current)   lineNumRef.current.scrollTop = ta.scrollTop;
    if (highlightRef.current) {
      highlightRef.current.scrollTop  = ta.scrollTop;
      highlightRef.current.scrollLeft = ta.scrollLeft;
    }
  }, []);

  // Auto-scroll terminal to bottom on new output
  useEffect(() => {
    terminalEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [consoleLogs]);

  // Line numbers
  const lineCount = Math.max(code.split('\n').length, 1);

  // Computed highlighted HTML (memoised implicitly by render cycle)
  const highlighted = highlightPython(code);

  // Key handler: Tab + Ctrl+Enter
  const handleKeyDown = useCallback((e) => {
    // Tab → 4 spaces
    if (e.key === 'Tab') {
      e.preventDefault();
      const { selectionStart: s, selectionEnd: end } = e.target;
      const next = code.substring(0, s) + '    ' + code.substring(end);
      setCode(next);
      setTimeout(() => {
        if (textareaRef.current) {
          textareaRef.current.selectionStart = textareaRef.current.selectionEnd = s + 4;
        }
      }, 0);
    }
    // Ctrl+Enter → run code
    if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
      e.preventDefault();
      if (!isRunning && pyodideLoaded) onRun();
    }
  }, [code, setCode, isRunning, pyodideLoaded, onRun]);

  // Level accent color (matches module colors)
  const levelColor = {
    básico:     'var(--primary-sky)',
    intermedio: '#f59e0b',
    experto:    '#a78bfa',
  }[activeMission?.level] || 'var(--primary-sky)';

  return (
    <div className="glass-panel editor-panel">

      {/* ── Editor Header ────────────────────────────────────── */}
      <div className="editor-header">
        <div className="editor-tab">
          <Cpu size={18} className="logo-icon" />
          <span>consola.py</span>
        </div>

        {/* Editor controls: shortcuts & reset */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginLeft: 'auto', marginRight: '16px' }}>
          {/* Ctrl+Enter hint badge */}
          <span style={{
            fontFamily: 'var(--font-mono)', fontSize: '0.65rem',
            color: 'var(--text-muted)',
            background: 'rgba(255,255,255,0.04)',
            border: '1px solid rgba(255,255,255,0.08)',
            padding: '3px 8px', borderRadius: '5px', userSelect: 'none'
          }}>
            Ctrl+Enter
          </span>

          {/* Reset Code button */}
          <button
            onClick={onReset}
            title="Restablecer código de inicio"
            style={{
              background: 'rgba(239, 68, 68, 0.05)',
              border: '1px solid rgba(239, 68, 68, 0.2)',
              color: 'rgba(239, 68, 68, 0.8)',
              padding: '6px',
              borderRadius: '6px',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              transition: 'all 0.2s'
            }}
            onMouseOver={(e) => {
              e.currentTarget.style.background = 'rgba(239, 68, 68, 0.12)';
              e.currentTarget.style.color = '#ef4444';
            }}
            onMouseOut={(e) => {
              e.currentTarget.style.background = 'rgba(239, 68, 68, 0.05)';
              e.currentTarget.style.color = 'rgba(239, 68, 68, 0.8)';
            }}
          >
            <RotateCcw size={13} />
          </button>
        </div>

        <button
          className="run-btn"
          onClick={onRun}
          disabled={isRunning || !pyodideLoaded}
        >
          {isRunning ? (
            <div className="spinner" style={{ width: '16px', height: '16px', borderWidth: '2px' }} />
          ) : (
            <Play size={16} fill="white" />
          )}
          <span>{isRunning ? 'Ejecutando...' : 'Ejecutar Código'}</span>
        </button>
      </div>

      {/* ── Code Editor (overlay technique) ──────────────────── */}
      <div
        className="editor-container"
        style={{ position: 'relative', display: 'flex', flex: 1, overflow: 'hidden', minHeight: 0 }}
      >
        {/* Line numbers */}
        <div
          className="line-numbers"
          ref={lineNumRef}
          style={{ overflowY: 'hidden', userSelect: 'none' }}
        >
          {Array.from({ length: lineCount }, (_, i) => (
            <div key={i + 1}>{i + 1}</div>
          ))}
        </div>

        {/* Code area: highlight layer + transparent textarea */}
        <div style={{ position: 'relative', flex: 1, overflow: 'hidden' }}>

          {/* Highlight layer (background, pointer-events: none) */}
          <pre
            ref={highlightRef}
            aria-hidden="true"
            dangerouslySetInnerHTML={{ __html: highlighted + '\n' }}
            style={{
              position: 'absolute',
              inset: 0,
              margin: 0,
              padding: EDITOR_PAD,
              fontFamily: EDITOR_FONT,
              fontSize: EDITOR_SIZE,
              lineHeight: EDITOR_LH,
              color: 'var(--text-code)',
              background: 'transparent',
              whiteSpace: 'pre-wrap',
              wordBreak: 'break-all',
              overflowY: 'hidden',
              overflowX: 'hidden',
              pointerEvents: 'none',
              tabSize: 4,
              border: 'none',
              outline: 'none',
            }}
          />

          {/* Transparent textarea on top */}
          <textarea
            ref={textareaRef}
            value={code}
            onChange={(e) => setCode(e.target.value)}
            onScroll={handleScroll}
            onKeyDown={handleKeyDown}
            placeholder="# Escribí tu código Python aquí..."
            spellCheck="false"
            disabled={isRunning}
            style={{
              position: 'absolute',
              inset: 0,
              width: '100%',
              height: '100%',
              padding: EDITOR_PAD,
              fontFamily: EDITOR_FONT,
              fontSize: EDITOR_SIZE,
              lineHeight: EDITOR_LH,
              color: 'transparent',
              caretColor: '#e2e8f0',
              background: 'transparent',
              border: 'none',
              outline: 'none',
              resize: 'none',
              whiteSpace: 'pre-wrap',
              wordBreak: 'break-all',
              overflowY: 'auto',
              overflowX: 'auto',
              tabSize: 4,
              zIndex: 1,
            }}
          />
        </div>
      </div>

      {/* ── Terminal ──────────────────────────────────────────── */}
      <div className="terminal-panel">

        {/* Terminal header bar */}
        <div className="terminal-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            <Terminal size={14} />
            <span>Terminal de Salida</span>
          </div>
          <span>Python 3.11 (Pyodide)</span>
        </div>

        {/* ════ PINNED MISSION CONTEXT ═══════════════════════════
            Rendered from props — NOT from consoleLogs state.
            Permanently visible, cannot be deleted by any state reset.
        ═══════════════════════════════════════════════════════ */}
        {activeMission && (
          <div style={{
            borderBottom: '1px solid rgba(255,255,255,0.06)',
            padding: '8px 12px',
            background: 'rgba(0,0,0,0.25)',
            userSelect: 'none',
            flexShrink: 0,
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '3px' }}>
              <BookOpen size={11} style={{ color: levelColor, flexShrink: 0 }} />
              <span style={{
                fontFamily: 'var(--font-mono)', fontSize: '0.68rem',
                fontWeight: 700, color: levelColor,
                textTransform: 'uppercase', letterSpacing: '0.4px',
              }}>
                {activeMission.level}
              </span>
              <span style={{ color: 'rgba(255,255,255,0.1)', fontSize: '0.7rem' }}>│</span>
              <span style={{
                fontFamily: 'var(--font-mono)', fontSize: '0.68rem',
                color: 'var(--text-light)', fontWeight: 600,
              }}>
                {activeMission.title}
              </span>
            </div>
            <div style={{
              fontFamily: 'var(--font-mono)', fontSize: '0.63rem',
              color: 'var(--text-muted)', paddingLeft: '19px',
            }}>
              » {activeMission.tagline}
            </div>
          </div>
        )}

        {/* Runtime output */}
        <div style={{ flex: 1, overflowY: 'auto' }}>
          {consoleLogs.length === 0 ? (
            <div className="terminal-line info">
              &gt;&gt;&gt; Presioná &quot;Ejecutar Código&quot; o Ctrl+Enter para ver los resultados.
            </div>
          ) : (
            consoleLogs.map((log, idx) => (
              <div key={idx} className={`terminal-line ${log.type}`}>
                {log.type === 'error'   ? '❌ ' :
                 log.type === 'success' ? '🚀 ' : ''}
                {log.text}
              </div>
            ))
          )}
          <div ref={terminalEndRef} />
        </div>
      </div>

      {/* ── Syntax highlighting CSS ───────────────────────────── */}
      <style>{`
        .hl-keyword  { color: var(--text-keyword);  font-weight: 600; }
        .hl-builtin  { color: var(--text-function); }
        .hl-string   { color: var(--text-string);   }
        .hl-number   { color: var(--text-number);   }
        .hl-comment  { color: var(--text-comment);  font-style: italic; }
        .hl-operator { color: var(--primary-sky);   opacity: 0.85; }
      `}</style>
    </div>
  );
}
