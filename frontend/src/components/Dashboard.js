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

      <div className="status-raw">
        <div className="status-raw-head">Raw response</div>
        <pre>{JSON.stringify(status, null, 2)}</pre>
      </div>
    </div>
  );
}
