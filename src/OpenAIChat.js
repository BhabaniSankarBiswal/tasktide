import React, { useState } from "react";

// ⚠️ For learning/personal use ONLY; never expose real keys in production.
const apiKey = process.env.REACT_APP_OPENAI_API_KEY;

export default function OpenAIChat() {
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(false);

  async function handleSend(e) {
    e.preventDefault();
    if (!input.trim()) return;
    const userMessage = { role: "user", content: input };
    setMessages((msgs) => [...msgs, userMessage]);
    setLoading(true);

    try {
      const res = await fetch("https://api.openai.com/v1/chat/completions", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${OPENAI_API_KEY}`
        },
        body: JSON.stringify({
          model: "gpt-3.5-turbo",
          messages: [...messages, userMessage]
        })
      });
      const data = await res.json();
      const botMsg = data?.choices?.[0]?.message?.content || "No response!";
      setMessages((msgs) => [...msgs, { role: "assistant", content: botMsg }]);
    } catch (err) {
      setMessages((msgs) => [...msgs, { role: "assistant", content: "Error!" }]);
    }
    setInput("");
    setLoading(false);
  }

  return (
    <div style={{
      maxWidth: 500, margin: "32px auto", border: "1px solid #ddd", borderRadius: 8, padding: 20 }}>
      <h2>OpenAI Chat</h2>
      <div style={{ minHeight: 200, marginBottom: 16 }}>
        {messages.map((msg, idx) =>
          <div key={idx} style={{ color: msg.role === 'user' ? "#222" : "blue", margin: "6px 0" }}>
            <b>{msg.role === "user" ? "You" : "AI"}:</b> {msg.content}
          </div>
        )}
        {loading && <div>AI is typing…</div>}
      </div>
      <form onSubmit={handleSend} style={{ display: "flex" }}>
        <input
          value={input}
          onChange={e => setInput(e.target.value)}
          placeholder="Ask me anything…"
          style={{ flex: 1, padding: 8 }}
          disabled={loading}
        />
        <button type="submit" disabled={loading || !input.trim()}>Send</button>
      </form>
    </div>
  );
}
