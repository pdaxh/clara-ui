import { useMemo, useState } from "react";
import "./App.css";
import { createSession, runAgentSse } from "./api/claraApi";

type ChatMessage = {
  role: "user" | "assistant" | "system";
  text: string;
};

function App() {
  const greetingMessage: ChatMessage = {
    role: "assistant",
    text: "Hej! I'm Clara. What subject do you want to study today?",
  };
  const [messages, setMessages] = useState<ChatMessage[]>([greetingMessage]);
  const [input, setInput] = useState("");
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [isSending, setIsSending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const canSend = useMemo(() => input.trim().length > 0 && !isSending, [
    input,
    isSending,
  ]);

  const appendMessage = (message: ChatMessage) => {
    setMessages((prev) => [...prev, message]);
  };

  const updateLastAssistant = (delta: string) => {
    setMessages((prev) => {
      const updated = [...prev];
      const lastIndex = updated.length - 1;
      if (lastIndex < 0 || updated[lastIndex].role !== "assistant") {
        updated.push({ role: "assistant", text: delta });
        return updated;
      }
      updated[lastIndex] = {
        ...updated[lastIndex],
        text: updated[lastIndex].text + delta,
      };
      return updated;
    });
  };

  const handleClear = () => {
    setMessages([greetingMessage]);
    setError(null);
  };

  const handleNewPlan = () => {
    setInput("Create a study plan for [subject], grade [x], exam in [weeks].");
  };

  const handleAdd = () => {
    setInput((current) =>
      current.trim().length > 0
        ? `${current} + add details`
        : "Add details: [topic], [goal], [deadline]"
    );
  };

  const handleExport = () => {
    const exportPayload = {
      sessionId,
      messages,
      exportedAt: new Date().toISOString(),
    };
    const blob = new Blob([JSON.stringify(exportPayload, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "clara-chat-export.json";
    link.click();
    URL.revokeObjectURL(url);
  };

  const handleSend = async () => {
    if (!canSend) {
      return;
    }

    const message = input.trim();
    setInput("");
    setError(null);
    appendMessage({ role: "user", text: message });
    appendMessage({ role: "assistant", text: "" });

    setIsSending(true);

    try {
      let activeSessionId = sessionId;
      if (!activeSessionId) {
        const session = await createSession();
        activeSessionId = session.id;
        setSessionId(session.id);
      }

      await runAgentSse(activeSessionId, message, (event) => {
        if (event.error) {
          setError(event.error);
          return;
        }

        const parts = event.content?.parts ?? [];
        const text = parts.map((part) => part.text ?? "").join("");
        if (text) {
          updateLastAssistant(text);
        }
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unknown error");
    } finally {
      setIsSending(false);
    }
  };

  return (
    <div className="app">
      <header className="app__header">
        <div>
          <p className="app__eyebrow">Clara Tutor</p>
          <h1 className="app__title">Clara Student UI</h1>
        </div>
        <div className="app__status">
          <span className={isSending ? "dot dot--busy" : "dot"} />
          {isSending ? "Thinking" : "Ready"}
        </div>
      </header>

      <section className="workspace">
        <aside className="panel panel--left">
          <h2>Side Panel</h2>
          <p>Subjects, goals, and progress.</p>
        </aside>

        <main className="chat">
          {messages.map((message, index) => (
            <div
              key={`${message.role}-${index}`}
              className={`chat__message chat__message--${message.role}`}
            >
              <span className="chat__role">{message.role}</span>
              <p className="chat__text">{message.text || "…"}</p>
            </div>
          ))}
        </main>

        <aside className="panel panel--right">
          <h2>Action Buttons</h2>
          <button className="panel__button" type="button" onClick={handleClear}>
            Clear
          </button>
          <button className="panel__button" type="button" onClick={handleNewPlan}>
            New Plan
          </button>
          <button className="panel__button" type="button" onClick={handleExport}>
            Export
          </button>
        </aside>
      </section>

      <footer className="composer">
        {error && <div className="composer__error">{error}</div>}
        <div className="composer__row">
          <input
            className="composer__input"
            value={input}
            placeholder="Ask Clara about a subject, exam, or homework…"
            onChange={(event) => setInput(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Enter" && canSend) {
                handleSend();
              }
            }}
          />
          <button
            className="composer__button composer__button--secondary"
            type="button"
            onClick={handleAdd}
          >
            Add
          </button>
          <button
            className="composer__button"
            type="button"
            onClick={handleSend}
            disabled={!canSend}
          >
            Send
          </button>
        </div>
      </footer>
    </div>
  );
}

export default App;
