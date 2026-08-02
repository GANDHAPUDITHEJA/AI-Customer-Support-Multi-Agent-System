import React, {useState} from 'react';
import Sidebar from './components/Sidebar';
import Chat from './components/Chat';
import Dashboard from './components/Dashboard';

const PAGE_META = {
  chat: { crumb: 'Console / Live', title: 'Chat' },
  dashboard: { crumb: 'Console / Telemetry', title: 'Dashboard' },
};

function App(){
  const [route, setRoute] = useState('chat');
  const meta = PAGE_META[route];

  return (
    <div className="shell">
      <Sidebar route={route} onNavigate={setRoute} />

      <div className="main">
        <div className="topbar">
          <div>
            <div className="topbar-crumb">{meta.crumb}</div>
            <div className="topbar-title">{meta.title}</div>
          </div>
          <div className="topbar-meta">v0.1</div>
        </div>

        <div className="content">
          {route === 'chat' && <Chat />}
          {route === 'dashboard' && <Dashboard />}
        </div>
      </div>
    </div>
  );
}

export default App;
