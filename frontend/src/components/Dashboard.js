import React, {useEffect, useState} from 'react';
import axios from 'axios';

const API_URL = process.env.REACT_APP_API_URL ||
  (process.env.NODE_ENV === 'production' ? '' : 'http://localhost:8000');

export default function Dashboard(){
  const [status, setStatus] = useState(null);
  const [loading, setLoading] = useState(false);

  async function fetchStatus(){
    setLoading(true);
    try{
      const res = await axios.get(`${API_URL}/api/status`);
      setStatus(res.data);
    }catch(err){
      setStatus({error: err.message});
    }finally{ setLoading(false); }
  }

  useEffect(()=>{ fetchStatus(); const t = setInterval(fetchStatus, 5000); return ()=>clearInterval(t); }, []);

  const isPlainObject = status && typeof status === 'object' && !Array.isArray(status);

  return (
    <div className="dashboard">
      <div className="dashboard-toolbar">
        <span className="pulse-label">{loading ? 'Refreshing…' : 'Auto-refreshing every 5s'}</span>
        <button className="refresh-btn" onClick={fetchStatus}>Refresh</button>
      </div>

      {isPlainObject && (
        <div className="status-grid">
          {Object.entries(status).map(([key, val]) => (
            <div className="status-card" key={key}>
              <div className="status-card-key">{key}</div>
              <div className="status-card-val">
                {typeof val === 'object' ? JSON.stringify(val) : String(val)}
              </div>
            </div>
          ))}
        </div>
      )}

      <section className="chat-guide">
        <h2 className="chat-guide-title">How to chat with the agent</h2>
        <ol className="chat-guide-list">
          <li>Choose <strong>Chat</strong> in the sidebar and ask your question in plain language.</li>
          <li>
            For an order lookup, include an order ID. Demo IDs are <code>ORD-001</code>, <code>ORD-002</code>,
            and <code>ORD-003</code>. For example: “Show all details for ORD-001.”
          </li>
          <li>Ask follow-ups such as “Where is it now?” or “Show the order details”; the chat keeps context until you close the tab.</li>
          <li>For refunds or general policy questions, describe what you need and include the order ID when you have one.</li>
        </ol>
        <p className="chat-guide-note">
          This demo uses sample orders, not a personal account. Order details available here are the ID, item,
          status, and estimated delivery date.
        </p>
      </section>

      <div className="status-raw">
        <div className="status-raw-head">Raw response</div>
        <pre>{JSON.stringify(status, null, 2)}</pre>
      </div>
    </div>
  );
}
