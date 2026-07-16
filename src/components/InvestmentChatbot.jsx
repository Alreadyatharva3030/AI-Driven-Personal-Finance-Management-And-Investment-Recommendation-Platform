import React, { useState, useEffect } from "react";
import "./InvestmentChatbot.css";

export default function InvestmentChatbot() {
  const [messages, setMessages] = useState([
    { sender: "bot", text: "Hello! I can give you investment recommendations. Ask me anything." }
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSend = async () => {
    if (!input.trim()) return;

    const userMessage = { sender: "user", text: input };
    setMessages((prev) => [...prev, userMessage]);
    setInput("");
    setLoading(true);

    try {
      const response = await fetch("http://localhost:8080/api/finance/investment-chat", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${localStorage.getItem("token")}`
        },
        body: JSON.stringify({ query: input })
      });

      const data = await response.json();
      const botMessage = { sender: "bot", text: data.reply || "Sorry, I couldn't generate a recommendation." };
      setMessages((prev) => [...prev, botMessage]);
    } catch (err) {
      console.error("Chatbot error:", err);
      setMessages((prev) => [...prev, { sender: "bot", text: "Error connecting to server." }]);
    } finally {
      setLoading(false);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter") handleSend();
  };

  // 🔥 Draggable up/down effect
  useEffect(() => {
    const chatbot = document.querySelector(".chatbot-container");
    let isDragging = false;
    let startY, startBottom;

    const onMouseDown = (e) => {
      isDragging = true;
      startY = e.clientY;
      startBottom = parseInt(window.getComputedStyle(chatbot).bottom, 10);
      chatbot.style.cursor = "grabbing";
    };

    const onMouseMove = (e) => {
      if (!isDragging) return;
      const dy = startY - e.clientY;
      chatbot.style.bottom = `${startBottom + dy}px`;
    };

    const onMouseUp = () => {
      isDragging = false;
      chatbot.style.cursor = "grab";
    };

    chatbot.addEventListener("mousedown", onMouseDown);
    document.addEventListener("mousemove", onMouseMove);
    document.addEventListener("mouseup", onMouseUp);

    return () => {
      chatbot.removeEventListener("mousedown", onMouseDown);
      document.removeEventListener("mousemove", onMouseMove);
      document.removeEventListener("mouseup", onMouseUp);
    };
  }, []);

  return (
    <div className="chatbot-container">
      <div className="chatbot-header">💹 Investment Chatbot</div>
      <div className="chatbot-messages">
        {messages.map((msg, idx) => (
          <div key={idx} className={`chatbot-message ${msg.sender}`}>
            {msg.text}
          </div>
        ))}
      </div>
      <div className="chatbot-input">
        <input
          type="text"
          placeholder="Ask me about investments..."
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={handleKeyDown}
        />
        <button onClick={handleSend} disabled={loading}>{loading ? "..." : "Send"}</button>
      </div>
    </div>
  );
}
