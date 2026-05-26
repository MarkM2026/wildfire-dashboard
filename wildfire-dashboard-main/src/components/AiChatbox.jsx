import { useState, useRef, useEffect } from "react";

const SYSTEM_PROMPT = `You are a wildfire data analyst assistant embedded in a Global Wildfire Dashboard. 
The dashboard tracks weekly wildfire burn area (in hectares) from 2012 to 2026, covering all countries, 
continents, and global aggregates. Data comes from "Our World in Data – Wildfires" via Supabase.

The dashboard has:
- KPI cards: total area burned, yearly average, 2026 total, top 5 countries
- Line chart: cumulative global burn area by week, per-year toggle
- Bar chart: weekly burn area by country & year
- Pie chart: continental distribution by year
- Data table: paginated raw data explorer

Answer questions about wildfire trends, data interpretation, specific countries/years, 
and help users understand what the charts mean. Be concise and data-focused. 
If asked something outside wildfire/environmental topics, gently redirect back to the dashboard.`;

export default function AiChatbox() {
  const [isOpen, setIsOpen] = useState(false);
  const [isDark, setIsDark] = useState(false);
  const [messages, setMessages] = useState([
    {
      role: "assistant",
      content: "Hi! I'm your wildfire data analyst. Ask me anything about the dashboard — trends, countries, charts, or what the data means. 🔥",
    },
  ]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);

  // Detect dark mode from document or localStorage (matches your dashboard's theme toggle)
  useEffect(() => {
    const checkTheme = () => {
      const dark =
        document.documentElement.classList.contains("dark") ||
        document.body.classList.contains("dark") ||
        document.body.getAttribute("data-theme") === "dark" ||
        localStorage.getItem("theme") === "dark";
      setIsDark(dark);
    };
    checkTheme();
    const observer = new MutationObserver(checkTheme);
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ["class", "data-theme"] });
    observer.observe(document.body, { attributes: true, attributeFilter: ["class", "data-theme"] });
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  useEffect(() => {
    if (isOpen) inputRef.current?.focus();
  }, [isOpen]);

  const sendMessage = async () => {
    const trimmed = input.trim();
    if (!trimmed || isLoading) return;

    const userMessage = { role: "user", content: trimmed };
    const updatedMessages = [...messages, userMessage];
    setMessages(updatedMessages);
    setInput("");
    setIsLoading(true);

    try {
      const apiKey = import.meta.env.VITE_OPENROUTER_API_KEY;
      if (!apiKey) throw new Error("Missing VITE_OPENROUTER_API_KEY in .env");

      const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${apiKey}`,
          "HTTP-Referer": window.location.origin,
          "X-Title": "Wildfire Dashboard",
        },
        body: JSON.stringify({
          model: "openrouter/free",
          max_tokens: 1000,
          messages: [
            { role: "system", content: SYSTEM_PROMPT },
            ...updatedMessages.map((m) => ({ role: m.role, content: m.content })),
          ],
        }),
      });

      if (!response.ok) {
        const errData = await response.json().catch(() => ({}));
        throw new Error(errData?.error?.message || `HTTP ${response.status}`);
      }

      const data = await response.json();
      const assistantContent = data.choices?.[0]?.message?.content ?? "No response received.";

      setMessages((prev) => [...prev, { role: "assistant", content: assistantContent }]);
    } catch (err) {
      console.error("OpenRouter API error:", err);
      setMessages((prev) => [
        ...prev,
        { role: "assistant", content: `⚠️ Error: ${err.message}` },
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  const clearChat = () =>
    setMessages([{ role: "assistant", content: "Chat cleared! Ask me anything about the wildfire dashboard. 🔥" }]);

  // Theme tokens
  const t = isDark
    ? {
        chatBg: "#1c1c1e",
        border: "rgba(255,255,255,0.08)",
        msgsBg: "#1c1c1e",
        aiBubbleBg: "#2c2c2e",
        aiBubbleColor: "#f0f0f0",
        aiBubbleBorder: "rgba(255,255,255,0.07)",
        userBubbleColor: "#fff",
        inputBg: "#2c2c2e",
        inputBorder: "rgba(255,255,255,0.12)",
        inputColor: "#f0f0f0",
        inputPlaceholder: "#888",
        suggBg: "#2c2c2e",
        suggBorder: "rgba(255,255,255,0.1)",
        suggColor: "#aaa",
        footerBg: "#1c1c1e",
        footerBorder: "rgba(255,255,255,0.07)",
        dotColor: "#666",
        clearBtnBg: "rgba(255,255,255,0.12)",
        clearBtnColor: "#fff",
      }
    : {
        chatBg: "#ffffff",
        border: "rgba(0,0,0,0.1)",
        msgsBg: "#f9f9f9",
        aiBubbleBg: "#f0f0f0",
        aiBubbleColor: "#1a1a1a",
        aiBubbleBorder: "rgba(0,0,0,0.06)",
        userBubbleColor: "#fff",
        inputBg: "#f4f4f4",
        inputBorder: "rgba(0,0,0,0.1)",
        inputColor: "#1a1a1a",
        inputPlaceholder: "#999",
        suggBg: "#f4f4f4",
        suggBorder: "rgba(0,0,0,0.08)",
        suggColor: "#555",
        footerBg: "#ffffff",
        footerBorder: "rgba(0,0,0,0.07)",
        dotColor: "#bbb",
        clearBtnBg: "rgba(255,255,255,0.25)",
        clearBtnColor: "#fff",
      };

  return (
    <>
      {/* FAB */}
      <button onClick={() => setIsOpen((o) => !o)} style={styles.fab} title="AI Wildfire Assistant">
        {isOpen ? (
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" />
          </svg>
        ) : (
          <>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
            </svg>
            <span style={{ fontSize: "13px", fontWeight: 600 }}>Ask AI</span>
          </>
        )}
      </button>

      {/* Chat window */}
      {isOpen && (
        <div style={{ ...styles.chatWindow, background: t.chatBg, border: `1px solid ${t.border}` }}>
          {/* Header */}
          <div style={styles.header}>
            <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
              <span style={{ fontSize: "20px" }}>🔥</span>
              <div>
                <div style={{ fontWeight: 700, fontSize: "14px", lineHeight: 1.2 }}>Wildfire AI Analyst</div>
                <div style={{ fontSize: "11px", opacity: 0.8, marginTop: 1 }}>Powered by OpenRouter · Free Models</div>
              </div>
            </div>
            <button onClick={clearChat} style={{ ...styles.clearBtn, background: t.clearBtnBg, color: t.clearBtnColor }} title="Clear chat">
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <polyline points="1 4 1 10 7 10" /><path d="M3.51 15a9 9 0 1 0 .49-3.51" />
              </svg>
              <span style={{ fontSize: "11px", marginLeft: 4 }}>Clear</span>
            </button>
          </div>

          {/* Messages */}
          <div style={{ ...styles.messages, background: t.msgsBg }}>
            {messages.map((msg, i) => (
              <div key={i} style={{ ...styles.messageRow, justifyContent: msg.role === "user" ? "flex-end" : "flex-start" }}>
                {msg.role === "assistant" && <div style={styles.avatar}>🔥</div>}
                <div style={{
                  ...styles.bubble,
                  ...(msg.role === "user"
                    ? { ...styles.userBubble, color: t.userBubbleColor }
                    : { background: t.aiBubbleBg, color: t.aiBubbleColor, border: `1px solid ${t.aiBubbleBorder}` }),
                }}>
                  {msg.content}
                </div>
              </div>
            ))}

            {isLoading && (
              <div style={{ ...styles.messageRow, justifyContent: "flex-start" }}>
                <div style={styles.avatar}>🔥</div>
                <div style={{ ...styles.bubble, background: t.aiBubbleBg, border: `1px solid ${t.aiBubbleBorder}` }}>
                  <span style={styles.typing}>
                    {[0, 160, 320].map((delay, i) => (
                      <span key={i} style={{ ...styles.dot, background: t.dotColor, animationDelay: `${delay}ms` }} />
                    ))}
                  </span>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Suggested prompts */}
          {messages.length <= 1 && (
            <div style={{ ...styles.suggestions, background: t.msgsBg }}>
              {["Which year had the most wildfires globally?", "What does the pie chart show?", "Top countries by burn area in 2023?"].map((s) => (
                <button key={s} style={{ ...styles.suggestionBtn, background: t.suggBg, border: `1px solid ${t.suggBorder}`, color: t.suggColor }}
                  onClick={() => { setInput(s); setTimeout(() => inputRef.current?.focus(), 0); }}>
                  {s}
                </button>
              ))}
            </div>
          )}

          {/* Input */}
          <div style={{ ...styles.inputRow, background: t.footerBg, borderTop: `1px solid ${t.footerBorder}` }}>
            <textarea
              ref={inputRef}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Ask about wildfire data..."
              rows={1}
              disabled={isLoading}
              style={{ ...styles.textarea, background: t.inputBg, border: `1px solid ${t.inputBorder}`, color: t.inputColor }}
            />
            <button onClick={sendMessage} disabled={isLoading || !input.trim()}
              style={{ ...styles.sendBtn, opacity: isLoading || !input.trim() ? 0.4 : 1 }}>
              <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <line x1="22" y1="2" x2="11" y2="13" /><polygon points="22 2 15 22 11 13 2 9 22 2" />
              </svg>
            </button>
          </div>
        </div>
      )}

      <style>{`
        @keyframes bounce {
          0%, 80%, 100% { transform: translateY(0); }
          40% { transform: translateY(-5px); }
        }
        @keyframes fadeSlideUp {
          from { opacity: 0; transform: translateY(14px) scale(0.97); }
          to   { opacity: 1; transform: translateY(0) scale(1); }
        }
        .ai-textarea::placeholder { color: ${t.inputPlaceholder}; }
      `}</style>
    </>
  );
}

const styles = {
  fab: {
    position: "fixed", bottom: "28px", right: "28px", zIndex: 1000,
    display: "flex", alignItems: "center", gap: "8px",
    padding: "11px 18px",
    background: "linear-gradient(135deg, #ff4e00, #d63000)",
    color: "#fff", border: "none", borderRadius: "50px", cursor: "pointer",
    boxShadow: "0 4px 18px rgba(255,78,0,0.4)",
    transition: "transform 0.15s, box-shadow 0.15s",
  },
  chatWindow: {
    position: "fixed", bottom: "86px", right: "28px", zIndex: 1000,
    width: "355px", maxHeight: "530px",
    display: "flex", flexDirection: "column",
    borderRadius: "16px", overflow: "hidden",
    boxShadow: "0 16px 52px rgba(0,0,0,0.22)",
    animation: "fadeSlideUp 0.2s ease",
  },
  header: {
    display: "flex", alignItems: "center", justifyContent: "space-between",
    padding: "13px 15px",
    background: "linear-gradient(135deg, #ff4e00, #c0392b)",
    color: "#fff",
  },
  clearBtn: {
    border: "none", borderRadius: "7px", cursor: "pointer",
    padding: "5px 9px", display: "flex", alignItems: "center",
    transition: "background 0.15s",
  },
  messages: {
    flex: 1, overflowY: "auto", padding: "13px 11px",
    display: "flex", flexDirection: "column", gap: "9px",
    minHeight: "160px", maxHeight: "280px",
  },
  messageRow: { display: "flex", alignItems: "flex-end", gap: "7px" },
  avatar: { fontSize: "17px", flexShrink: 0, marginBottom: "2px" },
  bubble: {
    maxWidth: "82%", padding: "9px 13px",
    borderRadius: "14px", fontSize: "13px", lineHeight: "1.55",
    whiteSpace: "pre-wrap",
  },
  userBubble: {
    background: "linear-gradient(135deg, #ff4e00, #c0392b)",
    borderBottomRightRadius: "4px",
  },
  typing: { display: "flex", gap: "4px", alignItems: "center", height: "15px" },
  dot: {
    width: "6px", height: "6px", borderRadius: "50%",
    display: "inline-block", animation: "bounce 1.2s infinite ease-in-out",
  },
  suggestions: { padding: "0 11px 10px", display: "flex", flexDirection: "column", gap: "5px" },
  suggestionBtn: {
    borderRadius: "8px", cursor: "pointer", fontSize: "12px",
    padding: "7px 10px", textAlign: "left", transition: "opacity 0.15s",
  },
  inputRow: { display: "flex", gap: "7px", padding: "10px 11px" },
  textarea: {
    flex: 1, resize: "none", borderRadius: "10px",
    fontSize: "13px", lineHeight: "1.5", outline: "none",
    padding: "9px 11px", fontFamily: "inherit",
  },
  sendBtn: {
    background: "linear-gradient(135deg, #ff4e00, #c0392b)",
    border: "none", borderRadius: "10px", color: "#fff",
    cursor: "pointer", flexShrink: 0, padding: "0 13px",
    transition: "opacity 0.15s", display: "flex", alignItems: "center",
  },
};
