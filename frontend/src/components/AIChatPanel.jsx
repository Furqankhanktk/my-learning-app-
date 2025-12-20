import React, { useState, useEffect, useRef } from 'react';
import './AIChatPanel.css';

const AIChatPanel = ({ topic, token }) => {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef(null);

  // Greet the user when the topic changes
  useEffect(() => {
    if (topic) {
      setMessages([
        {
          sender: 'ai',
          text: `Hello! I'm your experienced tutor. I answer with precision and simple, easy words. Ask me anything about "${topic.name}"!`,
        },
      ]);
    }
  }, [topic]);

  // Scroll to the bottom of the message list when new messages are added
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSend = async () => {
    if (!input.trim()) return;

    const userMessage = { sender: 'user', text: input };
    setMessages((prevMessages) => [...prevMessages, userMessage]);
    setInput('');
    setIsLoading(true);

    try {
      const response = await fetch('http://localhost:5000/api/ai/ask', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify({
          question: input,
          topicContext: { name: topic.name, id: topic.id },
        }),
      });

      const data = await response.json();
      if (!response.ok) {
        // Surface server-provided error messages to the user
        const msg = data?.message || 'Failed to get a response from the AI.';
        const authMsg = response.status === 401 || response.status === 403
          ? 'Authentication error: please log in again.'
          : msg;
        const errorMessage = { sender: 'ai', text: authMsg };
        setMessages((prevMessages) => [...prevMessages, errorMessage]);
        setIsLoading(false);
        return;
      }

      // Normal success path
      
      
      
      const aiMessage = { sender: 'ai', text: data.answer };
      setMessages((prevMessages) => [...prevMessages, aiMessage]);
      // Always show the source of the answer so users know whether it came from the topic context
      const sourceText = data.source === 'context'
        ? 'Source: Answer based on the provided topic context.'
        : data.source === 'general_knowledge'
          ? "Source: Answer used general knowledge because the topic's context was insufficient."
          : 'Source: Insufficient context — please provide more details.';
      const noteMessage = { sender: 'ai', text: sourceText };
      setMessages((prevMessages) => [...prevMessages, noteMessage]);

    } catch (error) {
      console.error('AI Chat Error:', error);
      const errText = error?.message || "Sorry, I couldn't connect to my brain. Please try again later.";
      const errorMessage = { sender: 'ai', text: errText };
      setMessages((prevMessages) => [...prevMessages, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter') {
      handleSend();
    }
  };

  return (
    <div className="ai-chat-panel">
      <div className="chat-messages">
        {messages.map((msg, index) => (
          <div key={index} className={`message ${msg.sender}`}>
            <div className="message-bubble">{msg.text}</div>
          </div>
        ))}
        {isLoading && (
          <div className="message ai">
            <div className="message-bubble typing-indicator">
              <span></span><span></span><span></span>
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>
      <div className="chat-input-area">
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyPress={handleKeyPress}
          placeholder="Ask a question..."
          disabled={isLoading}
        />
        <button onClick={handleSend} disabled={isLoading}>
          Send
        </button>
      </div>
    </div>
  );
};

export default AIChatPanel;
