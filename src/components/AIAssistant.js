"use client";

import { useState, useEffect, useRef } from "react";
import {
  Sparkles,
  Send,
  Plus,
  User,
  Copy,
  Check,
  LoaderCircle,
  MessageSquare,
  Mail,
  ListTodo,
  ChartNoAxesCombined,
} from "lucide-react";

import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { supabase } from "@/lib/supabase";

export default function AIAssistant() {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [copiedIndex, setCopiedIndex] = useState(null);

  const bottomRef = useRef(null);
  const requestLock = useRef(false);

  const suggestions = [
    {
      icon: ListTodo,
      title: "Prioritize my tasks",
      prompt: "Which tasks should I focus on today?",
    },
    {
      icon: Mail,
      title: "Draft an email",
      prompt:
        "Draft a professional email requesting an internship opportunity.",
    },
    {
      icon: ChartNoAxesCombined,
      title: "Analyse productivity",
      prompt: "Analyse my current workload and task completion rate.",
    },
    {
      icon: MessageSquare,
      title: "Draft a message",
      prompt: "Draft a professional LinkedIn message to an HR recruiter.",
    },
  ];

  useEffect(() => {
    bottomRef.current?.scrollIntoView({
      behavior: "smooth",
    });
  }, [messages, loading]);

  async function sendMessage(text) {
    const content = text.trim();

    if (!content || requestLock.current) return;

    requestLock.current = true;

    const updatedMessages = [
      ...messages,
      {
        role: "user",
        content,
      },
    ];

    setMessages(updatedMessages);
    setInput("");
    setError("");
    setLoading(true);

    try {
      const { data, error: sessionError } = await supabase.auth.getSession();

      if (sessionError || !data.session) {
        throw new Error("Please log in again.");
      }

      const now = new Date();

      const date = new Date(now.getTime() - now.getTimezoneOffset() * 60000)
        .toISOString()
        .split("T")[0];

      const response = await fetch("/api/chat", {
        method: "POST",

        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${data.session.access_token}`,
        },

        body: JSON.stringify({
          messages: updatedMessages.slice(-12),
          date,
        }),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || "Unable to generate response.");
      }

      if (typeof result.reply !== "string") {
        throw new Error("Invalid AI response.");
      }

      setMessages([
        ...updatedMessages,
        {
          role: "assistant",
          content: result.reply,
        },
      ]);
    } catch (err) {
      setError(err.message);
      setMessages(messages);
      setInput(content);
    } finally {
      setLoading(false);
      requestLock.current = false;
    }
  }

  function newChat() {
    if (requestLock.current) return;

    setMessages([]);
    setInput("");
    setError("");
    setCopiedIndex(null);
  }

  async function copyMessage(content, index) {
    try {
      await navigator.clipboard.writeText(content);
      setCopiedIndex(index);

      setTimeout(() => {
        setCopiedIndex(null);
      }, 2000);
    } catch {
      setError("Unable to copy message.");
    }
  }

  return (
    <section className="space-y-6">
      {/* Header */}

      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-3xl font-bold">AI Assistant</h1>

          <p className="text-gray-500 mt-2">
            Your intelligent personal productivity companion.
          </p>
        </div>

        <button
          onClick={newChat}
          disabled={loading}
          className="flex items-center gap-2 border border-gray-300 bg-white px-4 py-2 rounded-lg hover:bg-gray-100 disabled:opacity-50"
        >
          <Plus size={18} />
          New Chat
        </button>
      </div>

      {/* Chat container */}

      <div className="bg-white border border-gray-200 rounded-2xl flex flex-col h-[75vh] min-h-[450px] overflow-hidden">
        {/* Messages */}

        <div className="flex-1 overflow-y-auto p-4 md:p-6 space-y-6">
          {/* Welcome screen */}

          {messages.length === 0 && (
            <div className="flex flex-col items-center justify-center min-h-full py-8">
              <div className="bg-violet-100 p-5 rounded-2xl mb-5">
                <Sparkles size={36} className="text-violet-600" />
              </div>

              <h2 className="text-2xl font-bold text-center">
                How can I help you today?
              </h2>

              <p className="text-gray-500 text-center mt-3 max-w-md">
                Ask me about your tasks, deadlines, productivity or let me draft
                emails and messages for you.
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-8 w-full max-w-2xl">
                {suggestions.map((item) => (
                  <button
                    key={item.title}
                    onClick={() => sendMessage(item.prompt)}
                    disabled={loading}
                    className="border border-gray-200 rounded-xl p-4 text-left hover:border-violet-400 hover:bg-violet-50 transition disabled:opacity-50"
                  >
                    <item.icon size={22} className="text-violet-600 mb-3" />

                    <h3 className="font-semibold">{item.title}</h3>

                    <p className="text-sm text-gray-500 mt-1">{item.prompt}</p>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Conversation */}

          {messages.map((message, index) => (
            <div
              key={index}
              className={`flex items-start gap-3 ${
                message.role === "user" ? "justify-end" : "justify-start"
              }`}
            >
              {message.role === "assistant" && (
                <div className="bg-violet-100 text-violet-600 p-2 rounded-full shrink-0">
                  <Sparkles size={20} />
                </div>
              )}

              <div className="max-w-[85%] min-w-0">
                <div
                  className={`rounded-2xl px-4 py-3 break-words ${
                    message.role === "user"
                      ? "bg-violet-600 text-white whitespace-pre-wrap"
                      : "bg-gray-100 text-gray-800"
                  }`}
                >
                  {message.role === "assistant" ? (
                    <div
                      className="
                      text-sm leading-7
                      [&_p]:mb-3
                      [&_h1]:text-xl
                      [&_h1]:font-bold
                      [&_h2]:text-lg
                      [&_h2]:font-bold
                      [&_h3]:font-semibold
                      [&_ul]:list-disc
                      [&_ul]:pl-5
                      [&_ol]:list-decimal
                      [&_ol]:pl-5
                      [&_li]:mb-1
                      [&_strong]:font-semibold
                      [&_pre]:overflow-x-auto
                      [&_pre]:bg-gray-200
                      [&_pre]:p-3
                      [&_pre]:rounded-lg
                      [&_table]:border-collapse
                      [&_td]:border
                      [&_td]:p-2
                      [&_th]:border
                      [&_th]:p-2
                      overflow-x-auto
                    "
                    >
                      <ReactMarkdown remarkPlugins={[remarkGfm]} skipHtml>
                        {message.content}
                      </ReactMarkdown>
                    </div>
                  ) : (
                    message.content
                  )}
                </div>

                {message.role === "assistant" && (
                  <button
                    onClick={() => copyMessage(message.content, index)}
                    className="flex items-center gap-1 text-xs text-gray-500 hover:text-violet-600 mt-2"
                  >
                    {copiedIndex === index ? (
                      <>
                        <Check size={14} />
                        Copied
                      </>
                    ) : (
                      <>
                        <Copy size={14} />
                        Copy response
                      </>
                    )}
                  </button>
                )}
              </div>

              {message.role === "user" && (
                <div className="bg-gray-200 p-2 rounded-full shrink-0">
                  <User size={20} />
                </div>
              )}
            </div>
          ))}

          {/* Loading indicator */}

          {loading && (
            <div className="flex items-center gap-3">
              <div className="bg-violet-100 p-2 rounded-full">
                <Sparkles size={20} className="text-violet-600" />
              </div>

              <div className="flex items-center gap-2 bg-gray-100 rounded-xl px-4 py-3 text-gray-500 text-sm">
                <LoaderCircle size={17} className="animate-spin" />
                Planova is thinking...
              </div>
            </div>
          )}

          <div ref={bottomRef} />
        </div>

        {/* Input area */}

        <div className="border-t border-gray-200 p-4">
          {error && (
            <p role="alert" className="text-sm text-red-600 mb-3">
              {error}
            </p>
          )}

          <form
            onSubmit={(e) => {
              e.preventDefault();
              sendMessage(input);
            }}
            className="flex items-end gap-3"
          >
            <textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask Planova anything..."
              rows={2}
              maxLength={4000}
              disabled={loading}
              onKeyDown={(e) => {
                if (
                  e.key === "Enter" &&
                  !e.shiftKey &&
                  !e.nativeEvent.isComposing
                ) {
                  e.preventDefault();
                  sendMessage(input);
                }
              }}
              className="flex-1 min-w-0 border border-gray-300 rounded-xl p-3 resize-none outline-none focus:border-violet-500"
            />

            <button
              type="submit"
              aria-label="Send message"
              disabled={loading || !input.trim()}
              className="bg-violet-600 hover:bg-violet-700 text-white p-4 rounded-xl disabled:opacity-50"
            >
              <Send size={20} />
            </button>
          </form>

          <p className="text-xs text-gray-400 text-center mt-3">
            AI can make mistakes. Verify important information before using it.
          </p>
        </div>
      </div>
    </section>
  );
}
