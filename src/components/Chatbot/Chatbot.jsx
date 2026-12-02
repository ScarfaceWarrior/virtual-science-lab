import { useState, useRef, useEffect } from "react";

import { sendMessage } from "./chatbotService";

import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import remarkMath from "remark-math";
import rehypeKatex from "rehype-katex";

import "katex/dist/katex.min.css";
import "./Chatbot.css";

// ======================================
// MENTOR LOGO
// ======================================

function MentorLogo() {
  return (
    <svg
      viewBox="0 0 48 48"
      width="32"
      height="32"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <path
        d="M5 13.5C12 11 19 12 24 17V39C19 34 12 33 5 35V13.5Z"
        stroke="currentColor"
        strokeWidth="2.5"
        strokeLinejoin="round"
      />

      <path
        d="M43 13.5C36 11 29 12 24 17V39C29 34 36 33 43 35V13.5Z"
        stroke="currentColor"
        strokeWidth="2.5"
        strokeLinejoin="round"
      />

      <path
        d="M35 5L36.8 9.2L41 11L36.8 12.8L35 17L33.2 12.8L29 11L33.2 9.2L35 5Z"
        fill="#FBBF24"
      />
    </svg>
  );
}


// ======================================
// CHATBOT COMPONENT
// ======================================

function Chatbot() {

  const [isOpen, setIsOpen] = useState(false);

  // Load previous conversation
  const [messages, setMessages] = useState(() => {
    try {
      const saved = localStorage.getItem("vlab-chat-history");
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);

  // Restore floating icon position
  const [position, setPosition] = useState(() => {
    try {
      const saved = JSON.parse(
        localStorage.getItem("vlab-chat-position")
      );

      if (
        saved &&
        Number.isFinite(saved.x) &&
        Number.isFinite(saved.y)
      ) {
        return saved;
      }
    } catch {
      // Use default position
    }

    return {
      x: Math.max(10, window.innerWidth - 85),
      y: Math.max(10, window.innerHeight - 100),
    };
  });

  const dragRef = useRef(null);
  const movedRef = useRef(false);
  const messagesEndRef = useRef(null);


  // ======================================
  // SAVE CHAT HISTORY
  // ======================================

  useEffect(() => {
    try {
      localStorage.setItem(
        "vlab-chat-history",
        JSON.stringify(messages)
      );
    } catch (error) {
      console.error("Could not save chat history:", error);
    }
  }, [messages]);


  // ======================================
  // SAVE ICON POSITION
  // ======================================

  useEffect(() => {
    try {
      localStorage.setItem(
        "vlab-chat-position",
        JSON.stringify(position)
      );
    } catch (error) {
      console.error("Could not save icon position:", error);
    }
  }, [position]);


  // ======================================
  // POSITION BOUNDARIES
  // ======================================

  const clampPosition = (x, y) => ({
    x: Math.max(10, Math.min(x, window.innerWidth - 66)),
    y: Math.max(10, Math.min(y, window.innerHeight - 66)),
  });


  // ======================================
  // DRAGGING
  // ======================================

  const handlePointerDown = (event) => {

    if (event.button !== undefined && event.button !== 0) {
      return;
    }

    movedRef.current = false;

    dragRef.current = {
      startX: event.clientX,
      startY: event.clientY,
      originalX: position.x,
      originalY: position.y,
      pointerId: event.pointerId,
    };

    event.currentTarget.setPointerCapture(event.pointerId);
  };


  const handlePointerMove = (event) => {

    if (!dragRef.current) return;

    const dx = event.clientX - dragRef.current.startX;
    const dy = event.clientY - dragRef.current.startY;

    if (Math.abs(dx) > 4 || Math.abs(dy) > 4) {
      movedRef.current = true;
    }

    if (movedRef.current) {

      setPosition(
        clampPosition(
          dragRef.current.originalX + dx,
          dragRef.current.originalY + dy
        )
      );

    }
  };


  const handlePointerUp = (event) => {

    if (dragRef.current?.pointerId === event.pointerId) {
      dragRef.current = null;
    }

  };


  // ======================================
  // HANDLE WINDOW RESIZE
  // ======================================

  useEffect(() => {

    const handleResize = () => {
      setPosition((previous) =>
        clampPosition(previous.x, previous.y)
      );
    };

    window.addEventListener("resize", handleResize);

    return () => {
      window.removeEventListener("resize", handleResize);
    };

  }, []);


  // ======================================
  // AUTO SCROLL
  // ======================================

  useEffect(() => {

    messagesEndRef.current?.scrollIntoView({
      behavior: "smooth",
      block: "end",
    });

  }, [messages, loading]);


  // ======================================
  // SEND MESSAGE TO GEMINI
  // ======================================

  const handleSend = async (text = input) => {

    const messageText = text.trim();

    if (!messageText || loading) return;

    const updatedMessages = [
      ...messages,
      {
        role: "user",
        content: messageText,
      },
    ];

    setMessages(updatedMessages);
    setInput("");
    setLoading(true);

    try {

      const reply = await sendMessage(updatedMessages);

      setMessages([
        ...updatedMessages,
        {
          role: "model",
          content: reply,
        },
      ]);

    } catch (error) {

      console.error("Chatbot error:", error);

      setMessages([
        ...updatedMessages,
        {
          role: "model",
          content:
            "Sorry! I couldn't connect right now. Please try again.",
        },
      ]);

    } finally {

      setLoading(false);

    }

  };


  // ======================================
  // NEW CONVERSATION
  // ======================================

  const handleNewChat = () => {

    if (messages.length === 0) return;

    const confirmed = window.confirm(
      "Start a new conversation? Your current conversation will be cleared."
    );

    if (confirmed) {
      setMessages([]);
    }

  };


  // ======================================
  // SUGGESTED QUESTIONS
  // ======================================

  const suggestions = [
    "Explain Ohm's Law",
    "What is electric current?",
    "Help me with experiments",
  ];


  // ======================================
  // RENDER
  // ======================================

  return (
    <>

      {/* FLOATING MENTOR ICON */}

      <button
        className="vlab-floating-button"

        style={{
          left: position.x,
          top: position.y,
        }}

        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}

        onClick={() => {
          if (!movedRef.current) {
            setIsOpen((previous) => !previous);
          }
        }}

        aria-label="Open V-Lab Mentor"
        aria-expanded={isOpen}
        title="V-Lab Mentor"
      >

        <MentorLogo />

      </button>


      {/* CHAT WINDOW */}

      {isOpen && (

        <section className="vlab-chat-window">

          {/* HEADER */}

          <header className="vlab-chat-header">

            <div className="vlab-chat-brand">

              <div className="vlab-chat-avatar">
                <MentorLogo />
              </div>

              <div>
                <h3>V-Lab Mentor</h3>
                <span>Your Science Learning Companion</span>
              </div>

            </div>


            <div className="vlab-header-actions">

              <button
                className="vlab-new-chat-button"
                onClick={handleNewChat}
                title="Start a new conversation"
                aria-label="New conversation"
              >
                +
              </button>

              <button
                className="vlab-close-button"
                onClick={() => setIsOpen(false)}
                aria-label="Close chatbot"
              >
                ×
              </button>

            </div>

          </header>


          {/* MESSAGES */}

          <div className="vlab-chat-messages">

            {/* WELCOME SCREEN */}

            {messages.length === 0 && (

              <div className="vlab-welcome-message">

                <div className="vlab-welcome-icon">
                  <MentorLogo />
                </div>

                <h3>Hello, Scientist! 👋</h3>

                <p>
                  I'm your V-Lab Mentor.

                  Ask me anything about science,
                  experiments or formulas.

                  Let's learn something new today!
                </p>

                <div className="vlab-suggestions">

                  {suggestions.map((suggestion) => (

                    <button
                      key={suggestion}
                      onClick={() => handleSend(suggestion)}
                      disabled={loading}
                    >
                      {suggestion}
                    </button>

                  ))}

                </div>

              </div>

            )}


            {/* CHAT HISTORY */}

            {messages.map((message, index) => (

              <div
                key={index}
                className={`vlab-message ${
                  message.role === "user"
                    ? "vlab-user-message"
                    : "vlab-ai-message"
                }`}
              >

                {message.role === "user" ? (

                  <div className="vlab-user-text">
                    {message.content}
                  </div>

                ) : (

                  <div className="vlab-markdown">

                    <ReactMarkdown
                      remarkPlugins={[
                        remarkGfm,
                        remarkMath,
                      ]}
                      rehypePlugins={[
                        rehypeKatex,
                      ]}
                    >
                      {message.content}
                    </ReactMarkdown>

                  </div>

                )}

              </div>

            ))}


            {/* LOADING */}

            {loading && (

              <div className="vlab-message vlab-ai-message">
                Thinking...
              </div>

            )}

            <div ref={messagesEndRef} />

          </div>


          {/* INPUT */}

          <form
            className="vlab-chat-input"

            onSubmit={(event) => {
              event.preventDefault();
              handleSend();
            }}
          >

            <input
              type="text"
              placeholder="Ask your science doubt..."
              value={input}
              onChange={(event) => setInput(event.target.value)}
              disabled={loading}
              aria-label="Message"
            />

            <button
              type="submit"
              disabled={!input.trim() || loading}
              aria-label="Send message"
            >
              ➤
            </button>

          </form>


          {/* FOOTER */}

          <div className="vlab-chat-footer">
            Your personal science learning companion
          </div>

        </section>

      )}

    </>
  );

}

export default Chatbot;