import React, { useEffect, useRef, useState } from 'react';
import { ArrowUp, Plus, Search, Sparkles } from 'lucide-react';

// FastAPI backend URL
const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8002';

// Display search results
function ResultGroup({ title, subtitle, results, type }) {
  return (
    <section className="result-group">
      <div className="group-heading">
        <div className={`group-icon ${type}`}>
          <Search size={15} />
        </div>
        <div>
          <h3>{title}</h3>
          <p>{subtitle}</p>
        </div>
      </div>

      <div className="result-list">
        {results.map((item, index) => (
          <article className="result-card" key={`${type}-${index}`}>
            <div className="result-topline">
              <span className="result-rank">0{index + 1}</span>
              <span className="score-label">
                {type === 'semantic' ? 'Cosine similarity' : 'Word overlap'}
              </span>
              <span className="score">{item.score.toFixed(4)}</span>
            </div>
            <p>{item.document}</p>
          </article>
        ))}
      </div>
    </section>
  );
}

function App() {
  const [messages, setMessages] = useState([]);
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const inputRef = useRef(null);
  const bottomRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  async function submitQuery(event) {
    event?.preventDefault();

    const value = query.trim();

    if (!value || loading) return;

    setMessages((current) => [
      ...current,
      { query: value, results: null },
    ]);

    setQuery('');
    setError('');
    setLoading(true);

    try {
      const response = await fetch(`${API_URL}/search`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ query: value }),
      });

      if (!response.ok) {
        const detail = await response.json().catch(() => ({}));
        throw new Error(
          detail.detail || 'The search request could not be completed.'
        );
      }

      const data = await response.json();

      setMessages((current) =>
        current.map((message, index) =>
          index === current.length - 1
            ? { ...message, results: data }
            : message
        )
      );

    } catch (err) {
      setError(`${err.message} Make sure the FastAPI backend is running.`);
      setMessages((current) => current.slice(0, -1));

    } finally {
      setLoading(false);
      inputRef.current?.focus();
    }
  }

  function newChat() {
    setMessages([]);
    setError('');
    setQuery('');
    inputRef.current?.focus();
  }

  return (
    <main className="app-shell">

      <header className="topbar">
        <div className="brand">
          <div className="brand-mark">
            <Sparkles size={17} />
          </div>
          <span>
            semantic<span className="brand-light">search</span>
          </span>
        </div>

        <button className="new-chat" onClick={newChat}>
          <Plus size={16} />
          New search
        </button>
      </header>

      <div className={`conversation ${messages.length === 0 ? 'empty' : ''}`}>

        {messages.length === 0 ? (

          <div className="welcome">
            <div className="welcome-mark">
              <Sparkles size={22} />
            </div>

            <p className="eyebrow">MEANING-BASED RETRIEVAL</p>

            <h1>
              What would you like
              <br />
              to <em>find?</em>
            </h1>

            <p className="welcome-copy">
              Ask a question about the document collection.
              <br />
              We'll find the closest matches by meaning and by keywords.
            </p>

            <div className="suggestion-label">TRY A SEARCH</div>

            <button
              className="suggestion"
              onClick={() => {
                setQuery('Why do familiar songs bring back childhood memories?');
                inputRef.current?.focus();
              }}
            >
              Why do familiar songs bring back childhood memories?
              <span>↗</span>
            </button>

            <button
              className="suggestion"
              onClick={() => {
                setQuery('Why is it difficult to focus when a phone keeps showing alerts?');
                inputRef.current?.focus();
              }}
            >
              Why is it difficult to focus when a phone keeps showing alerts?
              <span>↗</span>
            </button>
          </div>

        ) : (

          <div className="message-list">

            {messages.map((message, index) => (
              <div className="exchange" key={index}>

                <div className="user-query">
                  <div className="avatar user-avatar">A</div>
                  <p>{message.query}</p>
                </div>

                {message.results && (
                  <div className="assistant-response">

                    <div className="response-intro">
                      <div className="avatar assistant-avatar">
                        <Sparkles size={15} />
                      </div>

                      <div>
                        <strong>Search results</strong>
                        <span>Retrieved from 20 documents</span>
                      </div>
                    </div>

                    <ResultGroup
                      title="Semantic search"
                      subtitle="Meaning-based results · FAISS"
                      results={message.results.semantic_results}
                      type="semantic"
                    />

                    <ResultGroup
                      title="Keyword search"
                      subtitle="Exact word overlap · Baseline"
                      results={message.results.keyword_results}
                      type="keyword"
                    />

                    <p className="score-note">
                      Scores use different methods. Cosine similarity and
                      keyword-overlap scores should not be compared numerically.
                    </p>

                  </div>
                )}

              </div>
            ))}

            {loading && (
              <div className="loading-row">
                <div className="avatar assistant-avatar">
                  <Sparkles size={15} />
                </div>

                <span className="loading-dots">
                  <i></i>
                  <i></i>
                  <i></i>
                </span>

                <span>Searching documents…</span>
              </div>
            )}

            <div ref={bottomRef} />

          </div>
        )}

      </div>

      <div className="composer-wrap">

        {error && (
          <div className="error-message">{error}</div>
        )}

        <form className="composer" onSubmit={submitQuery}>

          <textarea
            ref={inputRef}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                submitQuery();
              }
            }}
            placeholder="Ask anything about the documents…"
            rows="1"
            maxLength="500"
          />

          <button
            className="send-button"
            type="submit"
            disabled={!query.trim() || loading}
            aria-label="Search"
          >
            <ArrowUp size={19} />
          </button>

        </form>

        <p className="composer-footnote">
          Searches a fixed collection of 20 documents · No AI-generated answers
        </p>

      </div>

    </main>
  );
}

export default App;