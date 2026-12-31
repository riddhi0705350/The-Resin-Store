import { useState, useRef, useEffect } from "react";
import { Link } from "react-router-dom";
import { apiRequest } from "../utils/api";
import { PRODUCT_PLACEHOLDER } from "../utils/placeholder";

const WELCOME_MSG = {
  role: "bot",
  text: "Namaste! I'm Resin AI ✨ Ask me for handmade gift ideas, bulk return gift rates, coupon codes, or custom order tips (English or Hinglish).",
  products: [],
};

const QUICK_PROMPTS = [
  "Diwali return gift under ₹200",
  "Coupon codes batao",
  "Wedding varmala customization",
  "Delivery time & charges?",
];

function AiAssistant() {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [messages, setMessages] = useState([WELCOME_MSG]);
  const endRef = useRef(null);

  useEffect(() => {
    if (open) {
      endRef.current?.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages, open, loading]);

  const sendMessage = async (textOverride) => {
    const text = (textOverride ?? input).trim();
    if (!text || loading) return;

    const userMsg = { role: "user", text, products: [] };
    const nextHistory = [...messages, userMsg];
    setMessages(nextHistory);
    setInput("");
    setLoading(true);

    try {
      const data = await apiRequest("/api/ai/chat", {
        method: "POST",
        auth: false,
        body: {
          message: text,
          history: nextHistory.slice(-6).map((m) => ({
            role: m.role,
            text: m.text,
          })),
        },
      });

      setMessages((prev) => [
        ...prev,
        {
          role: "bot",
          text: String(data.reply || "Here are some picks for you!").replace(/\*\*/g, ""),
          products: Array.isArray(data.products) ? data.products : [],
        },
      ]);
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          role: "bot",
          text: "Sorry, I couldn't reach the server right now. Please make sure the backend is running on port 8000.",
          products: [],
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    sendMessage();
  };

  return (
    <>
      {open && (
        <aside className="ai-drawer" aria-label="Resin AI Shopping Assistant">
          <div className="ai-drawer-header">
            <div className="ai-drawer-title">
              <div className="ai-drawer-avatar">✨</div>
              <div>
                <h3>Resin AI Stylist</h3>
                <p>Online • Smart Gift & Bulk Advisor</p>
              </div>
            </div>

            <div className="ai-header-actions">
              <button
                type="button"
                className="ai-icon-btn"
                title="Clear chat"
                onClick={() => setMessages([WELCOME_MSG])}
              >
                ↺
              </button>
              <button
                type="button"
                className="ai-icon-btn"
                title="Close"
                onClick={() => setOpen(false)}
              >
                ×
              </button>
            </div>
          </div>

          <div className="ai-messages">
            {messages.map((msg, idx) => (
              <div className={`ai-msg ${msg.role}`} key={idx}>
                <div>{msg.text}</div>

                {msg.products?.length > 0 && (
                  <div className="ai-rec-list">
                    {msg.products.map((p) => (
                      <Link
                        key={p.id}
                        to={`/product/${p.id}`}
                        className="ai-rec-card"
                        onClick={() => setOpen(false)}
                      >
                        <img
                          src={p.image || PRODUCT_PLACEHOLDER}
                          alt={p.name}
                        />
                        <div className="ai-rec-card-info">
                          <strong>{p.name}</strong>
                          <span>
                            ₹{Number(p.price || 0).toLocaleString("en-IN")} • {p.category}
                          </span>
                        </div>
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            ))}

            {loading && (
              <div className="ai-msg bot">Thinking… ✨</div>
            )}

            <div ref={endRef} />
          </div>

          {messages.length <= 2 && (
            <div className="ai-quick-prompts">
              {QUICK_PROMPTS.map((prompt) => (
                <button
                  key={prompt}
                  type="button"
                  className="ai-quick-chip"
                  onClick={() => sendMessage(prompt)}
                >
                  {prompt}
                </button>
              ))}
            </div>
          )}

          <form className="ai-input-bar" onSubmit={handleSubmit}>
            <input
              type="text"
              placeholder="Ask about gifts, bulk rates, offers..."
              value={input}
              onChange={(e) => setInput(e.target.value)}
            />
            <button
              type="submit"
              className="ai-send-btn"
              disabled={loading || !input.trim()}
            >
              Send
            </button>
          </form>
        </aside>
      )}

      <button
        type="button"
        className="ai-fab"
        onClick={() => setOpen((prev) => !prev)}
        aria-label="Open Resin AI Assistant"
      >
        <span className="ai-fab-dot" />
        {open ? "Close AI" : "✨ Resin AI"}
      </button>
    </>
  );
}

export default AiAssistant;
