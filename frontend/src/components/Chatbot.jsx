import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Bot, MessageCircle, Send, Trash2, X, MapPin } from 'lucide-react';
import api from '../api/axios';
import StatusBadge from './StatusBadge';

const INITIAL_MESSAGE = {
  id: 'welcome',
  sender: 'bot',
  text: 'Hi! I am the FindIt Assistant. Ask me to search lost or found items (e.g., "find headphones" or "lost wallet"), check campus stats, or explain how claims work.',
  actions: [
    { label: 'Browse Items', to: '/browse' },
    { label: 'Report Lost', to: '/report-lost' },
  ],
};

const QUICK_PROMPTS = [
  'Find headphones',
  'Show campus stats',
  'How do claims work?',
  'How to report lost item?',
];

export default function Chatbot() {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState([INITIAL_MESSAGE]);
  const [sending, setSending] = useState(false);
  const messagesEndRef = useRef(null);

  useEffect(() => {
    if (open) {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, open]);

  const sendMessage = async (textToSend) => {
    const trimmed = textToSend.trim();
    if (!trimmed || sending) return;

    const userMsg = {
      id: `user-${Date.now()}`,
      sender: 'user',
      text: trimmed,
    };

    setMessages((prev) => [...prev, userMsg]);
    setInput('');
    setSending(true);

    try {
      const res = await api.post('/chat', { message: trimmed });
      const botMsg = {
        id: `bot-${Date.now()}`,
        sender: 'bot',
        text: res.data.reply,
        items: res.data.items || [],
        actions: res.data.actions || [],
      };
      setMessages((prev) => [...prev, botMsg]);
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        {
          id: `err-${Date.now()}`,
          sender: 'bot',
          text: err.response?.data?.message || 'Sorry, I could not reach the FindIt server right now.',
        },
      ]);
    } finally {
      setSending(false);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    sendMessage(input);
  };

  const handleClear = () => {
    setMessages([INITIAL_MESSAGE]);
  };

  return (
    <div className="chatbot-root">
      {open && (
        <section className="chatbot-window" aria-label="FindIt Assistant Chatbot">
          <header className="chatbot-header">
            <div className="chatbot-title">
              <Bot size={20} />
              <div>
                <div style={{ fontWeight: 700, fontSize: '0.96rem' }}>FindIt Assistant</div>
                <div style={{ fontSize: '0.74rem', opacity: 0.85 }}>Live Campus Helper</div>
              </div>
            </div>

            <div className="chatbot-header-actions">
              <button
                type="button"
                className="chatbot-icon-btn"
                onClick={handleClear}
                title="Clear chat"
                aria-label="Clear chat"
              >
                <Trash2 size={16} />
              </button>
              <button
                type="button"
                className="chatbot-icon-btn"
                onClick={() => setOpen(false)}
                title="Close chat"
                aria-label="Close chat"
              >
                <X size={18} />
              </button>
            </div>
          </header>

          <div className="chatbot-messages">
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`chat-row ${msg.sender === 'user' ? 'chat-row-user' : 'chat-row-bot'}`}
              >
                <div
                  className={`chat-bubble ${msg.sender === 'user' ? 'chat-bubble-user' : 'chat-bubble-bot'}`}
                >
                  <p>{msg.text}</p>

                  {msg.items?.length > 0 && (
                    <div className="chat-items-list">
                      {msg.items.map((item) => (
                        <Link
                          key={item._id}
                          to={`/items/${item._id}`}
                          className="chat-item-card"
                          onClick={() => setOpen(false)}
                        >
                          <div className="chat-item-top">
                            <strong>{item.itemName}</strong>
                            <StatusBadge status={item.status} />
                          </div>
                          <div className="chat-item-meta">
                            <span>
                              <MapPin size={12} /> {item.location}
                            </span>
                            <span>{new Date(item.date).toLocaleDateString()}</span>
                          </div>
                        </Link>
                      ))}
                    </div>
                  )}

                  {msg.actions?.length > 0 && (
                    <div className="chat-actions">
                      {msg.actions.map((action) => (
                        <Link
                          key={`${msg.id}-${action.to}-${action.label}`}
                          to={action.to}
                          className="btn btn-secondary btn-sm"
                          onClick={() => setOpen(false)}
                        >
                          {action.label}
                        </Link>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            ))}

            {sending && (
              <div className="chat-row chat-row-bot">
                <div className="chat-bubble chat-bubble-bot">Searching FindIt...</div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          <div className="chat-chips">
            {QUICK_PROMPTS.map((prompt) => (
              <button
                key={prompt}
                type="button"
                className="chat-chip"
                onClick={() => sendMessage(prompt)}
                disabled={sending}
              >
                {prompt}
              </button>
            ))}
          </div>

          <form className="chatbot-input-row" onSubmit={handleSubmit}>
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask about an item or rule..."
              maxLength={300}
              disabled={sending}
              aria-label="Chat message"
            />
            <button
              type="submit"
              className="btn btn-primary btn-sm"
              disabled={sending || !input.trim()}
              aria-label="Send message"
            >
              <Send size={15} />
            </button>
          </form>
        </section>
      )}

      <button
        type="button"
        className="chatbot-fab"
        onClick={() => setOpen((prev) => !prev)}
        aria-label={open ? 'Close FindIt Assistant' : 'Open FindIt Assistant'}
      >
        {open ? <X size={22} /> : <MessageCircle size={22} />}
        <span>{open ? 'Close' : 'Ask FindIt'}</span>
      </button>
    </div>
  );
}
