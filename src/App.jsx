import React, { useState } from 'react';
import './index.css';

const TreeRenderer = ({ node, tree, isRoot = false }) => {
  return (
    <div className={`tree-node ${isRoot ? 'root-node' : ''}`}>
      <span className="node-label">{node}</span>
      {tree && Object.keys(tree).length > 0 && (
        <div className="children">
          {Object.entries(tree).map(([child, subTree]) => (
            <TreeRenderer key={child} node={child} tree={subTree} />
          ))}
        </div>
      )}
    </div>
  );
};

function App() {
  const [input, setInput] = useState('');
  const [response, setResponse] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async () => {
    setLoading(true);
    setError('');
    setResponse(null);

    try {
      // Basic validation of the input string to be a JSON array
      let data;
      try {
        data = JSON.parse(input);
        if (!Array.isArray(data)) throw new Error("Input must be a JSON array");
      } catch (e) {
        throw new Error("Invalid JSON format. Example: [\"A->B\", \"A->C\"]");
      }

      const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5001';
      const res = await fetch(`${API_BASE_URL}/bfhl`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ data }),
      });

      if (!res.ok) {
        throw new Error(`API error: ${res.statusText}`);
      }

      const result = await res.json();
      setResponse(result);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container">
      <h1>SRM Full Stack Engineering Challenge</h1>

      <div className="glass-panel">
        <h3>Input Node Data</h3>
        <textarea
          placeholder='["A->B", "A->C", "B->D"]'
          value={input}
          onChange={(e) => setInput(e.target.value)}
        />
        <button onClick={handleSubmit} disabled={loading}>
          {loading ? 'Processing...' : 'Submit Request'}
        </button>
        {error && <p className="error-msg">{error}</p>}
      </div>

      {response && (
        <div className="results">
          <div className="grid">
            <div className="glass-panel">
              <h3>Summary</h3>
              <div className="summary-stat">
                <span>Total Trees:</span>
                <span className="summary-value">{response.summary.total_trees}</span>
              </div>
              <div className="summary-stat">
                <span>Total Cycles:</span>
                <span className="summary-value">{response.summary.total_cycles}</span>
              </div>
              <div className="summary-stat">
                <span>Largest Tree Root:</span>
                <span className="summary-value">{response.summary.largest_tree_root || 'N/A'}</span>
              </div>
            </div>

            <div className="glass-panel">
              <h3>Identity</h3>
              <div className="summary-stat">
                <span>User ID:</span>
                <span className="summary-value">{response.user_id}</span>
              </div>
              <div className="summary-stat">
                <span>Roll Number:</span>
                <span className="summary-value">{response.college_roll_number}</span>
              </div>
            </div>
          </div>

          <div className="glass-panel">
            <h3>Hierarchies</h3>
            <div className="grid">
              {response.hierarchies.map((h, i) => (
                <div key={i} className="card">
                  <h3>{h.has_cycle ? 'Cycle Group' : 'Tree'} - Root: {h.root}</h3>
                  {h.has_cycle ? (
                    <div style={{marginTop: '1rem'}}>
                      <span className="node-label" style={{border: '1px solid var(--error)', color: 'var(--error)'}}>{h.root}</span>
                      <span className="cycle-tag">Cycle Path Detected</span>
                    </div>
                  ) : (
                    <TreeRenderer node={h.root} tree={h.tree} isRoot={true} />
                  )}
                  {!h.has_cycle && <div style={{marginTop: '0.5rem', fontSize: '0.8rem', color: 'var(--text-dim)'}}>Depth: {h.depth}</div>}
                </div>
              ))}
            </div>
          </div>

          <div className="grid">
            <div className="glass-panel">
              <h3>Invalid Entries</h3>
              <div className="tag-list">
                {response.invalid_entries.length > 0 ? (
                  response.invalid_entries.map((entry, i) => <span key={i} className="tag">{entry}</span>)
                ) : (
                  <span style={{color: 'var(--text-dim)'}}>None</span>
                )}
              </div>
            </div>
            <div className="glass-panel">
              <h3>Duplicate Edges</h3>
              <div className="tag-list">
                {response.duplicate_edges.length > 0 ? (
                  response.duplicate_edges.map((entry, i) => <span key={i} className="tag">{entry}</span>)
                ) : (
                  <span style={{color: 'var(--text-dim)'}}>None</span>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;
