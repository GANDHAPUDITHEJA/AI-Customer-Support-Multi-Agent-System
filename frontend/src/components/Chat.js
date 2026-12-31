import React, {useState, useRef, useEffect} from 'react';
import axios from 'axios';

const API_URL = process.env.REACT_APP_API_URL ||
  (process.env.NODE_ENV === 'production' ? '' : 'http://localhost:8000');

export default function Chat(){
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const messagesRef = useRef();

  useEffect(()=>{ if(messagesRef.current) messagesRef.current.scrollTop = messagesRef.current.scrollHeight; }, [messages]);

  async function send(){
    if(!input.trim()) return;
    const userMsg = {role:'user', text: input};
    setMessages(prev=>[...prev, userMsg]);
    setInput('');
    setLoading(true);
    try{
      const res = await axios.post(`${API_URL}/api/chat`, {message: userMsg.text});
      const botText = res.data?.reply || res.data?.message || 'No reply';
      setMessages(prev=>[...prev, {role:'bot', text: botText}]);
    }catch(err){
      const errorMessage = err.response?.data?.error || err.message || 'request failed';
      setMessages(prev=>[...prev, {role:'bot', text: 'Error: '+errorMessage}]);
    }finally{ setLoading(false); }
  }

  return (
    <div className="chat">
      <div ref={messagesRef} className="messages">
        {messages.length === 0 && (
          <div className="empty-state">
            <span className="empty-state-caret">&gt;</span> No messages yet.<br />
            Type below and press send to start the session.
          </div>
        )}
        {messages.map((m,i)=> {
          const isUser = m.role === 'user';
          const isError = !isUser && typeof m.text === 'string' && m.text.startsWith('Error:');
          return (
            <div key={i} className={`message-row ${isUser ? 'user' : 'bot'}`}>
              <span className="message-tag">{isUser ? 'YOU' : 'AGENT'}</span>
              <div className={`message-bubble ${isError ? 'is-error' : ''}`}>{m.text}</div>
            </div>
          );
        })}
        {loading && (
          <div className="message-row bot">
            <span className="message-tag">AGENT</span>
            <div className="message-bubble">
              <span className="typing"><span /><span /><span /></span>
            </div>
          </div>
        )}
      </div>
      <div className="input-row">
        <span className="input-prompt">&gt;</span>
        <input
          value={input}
          onChange={e=>setInput(e.target.value)}
          onKeyDown={e=>{ if(e.key==='Enter' && !loading) send(); }}
          placeholder="Type a message"
        />
        <button className="send-btn" onClick={send} disabled={loading}>{loading? 'Sending…' : 'Send'}</button>
      </div>
    </div>
  );
}
