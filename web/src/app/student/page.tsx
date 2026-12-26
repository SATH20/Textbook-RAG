"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { ChevronDown, Menu, Plus, X } from "lucide-react";
import { Logo } from "@/components/brand/Logo";
import { ChatList } from "@/components/chat/ChatList";
import { Composer } from "@/components/chat/Composer";
import { Thread } from "@/components/chat/Thread";
import { newId, type Chat, type Message } from "@/components/chat/types";
import { Avatar, SignOutButton, Splash, SubjectFilter, ThemeToggle } from "@/components/ui/controls";
import { SubjectShape } from "@/components/ui/Subject";
import { getSubjectTheme, SUBJECT_ORDER, type SubjectKey } from "@/lib/subjectTheme";

interface Subject {
  id: string;
  name: string;
}

interface SessionUser {
  id: string;
  fullName?: string;
  email?: string;
}

const SUGGESTED_BY_SUBJECT: Record<
  SubjectKey,
  Array<{ question: string; chapter: string }>
> = {
  physics: [
    {
      question: "Explain Newton's second law of motion and momentum",
      chapter: "Laws of Motion · Ch 4",
    },
    {
      question: "Derive the equations of motion for uniform acceleration",
      chapter: "Motion in a Straight Line · Ch 2",
    },
  ],
  maths: [
    {
      question: "What is a set and how are sets represented?",
      chapter: "Sets · Ch 1",
    },
    {
      question: "Explain the binomial theorem with an example",
      chapter: "Binomial Theorem · Ch 7",
    },
  ],
  chemistry: [
    {
      question: "Explain hybridisation with examples of sp, sp², and sp³",
      chapter: "Chemical Bonding · Ch 4",
    },
    {
      question: "Explain the mole concept and molar mass calculation",
      chapter: "Basic Concepts of Chemistry · Ch 1",
    },
  ],
  biology: [
    {
      question: "Explain the light reaction in photosynthesis",
      chapter: "Photosynthesis · Ch 11",
    },
    {
      question: "Describe the phases of the cell cycle and mitosis",
      chapter: "Cell Cycle · Ch 10",
    },
  ],
  history: [
    {
      question: "Explain the military organization of Genghis Khan",
      chapter: "Nomadic Empires · Ch 5",
    },
    {
      question: "Describe Mesopotamian cities and early writing systems",
      chapter: "Writing and City Life · Ch 2",
    },
  ],
};

/** One question per subject first, then a second round, so no subject is left out. */
function pickSuggestions(subjects: Subject[]) {
  const keys = subjects.length ? subjects.map((s) => getSubjectTheme(s.name).key) : SUBJECT_ORDER;
  const size = Math.max(4, Math.min(5, keys.length));
  return [0, 1]
    .flatMap((round) => keys.map((key) => ({ subject: key, ...SUGGESTED_BY_SUBJECT[key][round] })))
    .slice(0, size);
}

export default function StudentPage() {
  const router = useRouter();
  // User & Allowed Subjects state
  const [currentUser, setCurrentUser] = useState<SessionUser | null>(null);
  const [allowedSubjects, setAllowedSubjects] = useState<Subject[]>([]);
  const [selectedSubjectId, setSelectedSubjectId] = useState<string | null>(null);

  // Multi-Chat State
  const [chats, setChats] = useState<Chat[]>([]);
  const [activeChatId, setActiveChatId] = useState<string | null>(null);
  const [loadingMessages, setLoadingMessages] = useState(false);
  const isSelfCreatedChatRef = useRef<string | null>(null);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  // Student Memory State
  const [studentFacts, setStudentFacts] = useState<string[]>([]);
  const [memoryOpen, setMemoryOpen] = useState(false);

  // Active Chat Messages & Stream state
  const [messages, setMessages] = useState<Message[]>([]);
  const [isStreaming, setIsStreaming] = useState(false);
  useEffect(() => {
    document.title = "Pagewise · Student";
  }, []);

  // 1. Load Session & User Profile
  useEffect(() => {
    async function loadSession() {
      try {
        const res = await fetch("/api/auth/session");
        if (!res.ok) {
          router.push("/login");
          return;
        }
        const data = await res.json();
        if (!data.user) {
          router.push("/login");
          return;
        }
        setCurrentUser(data.user);
        setAllowedSubjects(data.allowedSubjects || []);
      } catch (err) {
        console.error("Session load error:", err);
        router.push("/login");
      }
    }
    loadSession();
  }, [router]);

  // 2. Load Chats & Memory
  useEffect(() => {
    if (!currentUser) return;

    async function loadChatsAndMemory() {
      try {
        const [chatsRes, memRes] = await Promise.all([
          fetch("/api/chats"),
          fetch("/api/memory"),
        ]);
        if (chatsRes.ok) {
          const cData = await chatsRes.json();
          setChats(cData.chats || []);
          if (cData.chats && cData.chats.length > 0 && !activeChatId) {
            const savedChatId = typeof window !== "undefined" ? localStorage.getItem("dumroo_student_active_chat") : null;
            const targetChat = cData.chats.find((c: Chat) => c.id === savedChatId) || cData.chats[0];
            setActiveChatId(targetChat.id);
          }
        }
        if (memRes.ok) {
          const mData = await memRes.json();
          setStudentFacts(mData.facts || []);
        }
      } catch (err) {
        console.warn("Failed to load chats/memory:", err);
      }
    }

    loadChatsAndMemory();
  }, [currentUser]);

  // 3. Load Messages for Active Chat
  useEffect(() => {
    if (!activeChatId) {
      setMessages([]);
      setLoadingMessages(false);
      return;
    }

    if (isSelfCreatedChatRef.current === activeChatId) {
      isSelfCreatedChatRef.current = null;
      return;
    }

    let isCancelled = false;
    setLoadingMessages(true);
    setMessages([]); // Immediately clear previous chat content to prevent stale body flash

    async function loadMessages() {
      try {
        const res = await fetch(`/api/chats/${activeChatId}/messages`);
        if (res.ok && !isCancelled) {
          const data = await res.json();
          setMessages(data.messages || []);
        }
      } catch (err) {
        if (!isCancelled) {
          console.warn("Failed to load chat messages:", err);
        }
      } finally {
        if (!isCancelled) {
          setLoadingMessages(false);
        }
      }
    }

    loadMessages();

    return () => {
      isCancelled = true;
    };
  }, [activeChatId]);

  useEffect(() => {
    if (activeChatId && typeof window !== "undefined") {
      localStorage.setItem("dumroo_student_active_chat", activeChatId);
    }
  }, [activeChatId]);

  // Create New Chat
  const handleNewChat = async () => {
    try {
      const res = await fetch("/api/chats", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title: "New Chat" }),
      });
      if (res.ok) {
        const data = await res.json();
        setChats((prev) => [data.chat, ...prev]);
        setActiveChatId(data.chat.id);
        setMessages([]);
        if (window.innerWidth < 1024) setSidebarOpen(false);
      }
    } catch (err) {
      console.error("Failed to create chat:", err);
    }
  };

  // Rename Chat
  const handleRename = async (id: string, title: string) => {
    try {
      const res = await fetch(`/api/chats/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title }),
      });
      if (res.ok) setChats((prev) => prev.map((c) => (c.id === id ? { ...c, title } : c)));
    } catch (err) {
      console.error("Failed to rename chat:", err);
    }
  };

  // Delete Chat
  const handleDeleteChat = async (id: string) => {
    try {
      const res = await fetch(`/api/chats/${id}`, { method: "DELETE" });
      if (res.ok) {
        const next = chats.filter((c) => c.id !== id);
        setChats(next);
        if (activeChatId === id) setActiveChatId(next[0]?.id ?? null);
      }
    } catch (err) {
      console.error("Failed to delete chat:", err);
    }
  };

  // Delete Memory Fact
  const handleDeleteFact = async (fact: string) => {
    try {
      const res = await fetch("/api/memory", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ fact }),
      });
      if (res.ok) {
        setStudentFacts((prev) => prev.filter((f) => f !== fact));
      }
    } catch (err) {
      console.error("Failed to delete fact:", err);
    }
  };

  // Logout
  const handleLogout = async () => {
    try {
      await fetch("/api/auth/logout", { method: "POST" });
    } finally {
      router.push("/login");
      router.refresh();
    }
  };

  // Send Message / Ask Question
  const handleAsk = async (question: string) => {
    const query = question.trim();
    if (!query || isStreaming) return;

    let targetChatId = activeChatId;

    if (!targetChatId) {
      try {
        const createRes = await fetch("/api/chats", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ title: query.slice(0, 30) }),
        });
        if (createRes.ok) {
          const cData = await createRes.json();
          targetChatId = cData.chat.id;
          isSelfCreatedChatRef.current = targetChatId;
          setActiveChatId(targetChatId);
          setChats((prev) => [cData.chat, ...prev]);
        }
      } catch (err) {
        console.error("Could not create chat:", err);
      }
    }

    const userMsgId = newId("user");
    const assistantMsgId = newId("asst");

    const newMessages: Message[] = [
      ...messages,
      { id: userMsgId, role: "user", content: query },
      {
        id: assistantMsgId,
        role: "assistant",
        content: "",
        isStreaming: true,
        userQuestion: query,
      },
    ];

    setMessages(newMessages);
    setIsStreaming(true);

    try {
      const historyPayload = messages.slice(-6).map((m) => ({
        role: m.role,
        content: m.content.slice(0, 600),
        chapterIds: m.sources
          ? m.sources.map((s) => s.chapterId).filter(Boolean)
          : [],
        sources: m.sources || [],
      }));

      const res = await fetch("/api/ask", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          question: query,
          subjectIds: selectedSubjectId
            ? [selectedSubjectId]
            : allowedSubjects.map((s) => s.id),
          history: historyPayload,
          chatId: targetChatId,
        }),
      });

      if (!res.ok) {
        const errJson = await res.json().catch(() => ({}));
        setMessages((prev) =>
          prev.map((m) =>
            m.id === assistantMsgId
              ? {
                  ...m,
                  isStreaming: false,
                  isError: true,
                  content:
                    errJson.error ||
                    "The tutor is busy right now, please try again",
                }
              : m
          )
        );
        setIsStreaming(false);
        return;
      }

      if (!res.body) throw new Error("No response body");

      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let buffer = "";

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split("\n\n");
        buffer = lines.pop() || "";

        for (const block of lines) {
          const eventLine = block.split("\n").find((l) => l.startsWith("event:"));
          const dataLine = block.split("\n").find((l) => l.startsWith("data:"));

          if (!eventLine || !dataLine) continue;
          const event = eventLine.replace("event:", "").trim();
          const data = JSON.parse(dataLine.replace("data:", "").trim());

          if (event === "meta") {
            setMessages((prev) =>
              prev.map((m) =>
                m.id === assistantMsgId
                  ? {
                      ...m,
                      sources: data.sources || [],
                      images: data.images || [],
                      pageImages: data.pageImages || [],
                      sections: data.sections || [],
                      webSources: data.webSources || [],
                    }
                  : m
              )
            );
          } else if (event === "token") {
            setMessages((prev) =>
              prev.map((m) =>
                m.id === assistantMsgId
                  ? { ...m, content: m.content + data.delta }
                  : m
              )
            );
          } else if (event === "refusal") {
            setMessages((prev) =>
              prev.map((m) =>
                m.id === assistantMsgId
                  ? {
                      ...m,
                      refusal: true,
                      content: data.message,
                      sources: [],
                      images: [],
                      pageImages: [],
                      sections: [],
                    }
                  : m
              )
            );
          } else if (event === "cutoff") {
            setMessages((prev) =>
              prev.map((m) => (m.id === assistantMsgId ? { ...m, cutoff: true } : m))
            );
          } else if (event === "error") {
            setMessages((prev) =>
              prev.map((m) =>
                m.id === assistantMsgId
                  ? {
                      ...m,
                      isError: true,
                      content:
                        data.message ||
                        "The tutor is busy right now, please try again",
                    }
                  : m
              )
            );
          } else if (event === "done") {
            if (Array.isArray(data.facts)) {
              setStudentFacts(data.facts);
            }
            setMessages((prev) =>
              prev.map((m) =>
                m.id === assistantMsgId ? { ...m, isStreaming: false } : m
              )
            );
            const title = query.trim().split(/\s+/).slice(0, 6).join(" ");
            setChats((prev) => prev.map((c) => c.id === targetChatId && c.title === "New Chat" ? { ...c, title } : c));
          }
        }
      }

      fetch("/api/memory")
        .then((r) => r.json())
        .then((d) => setStudentFacts(d.facts || []))
        .catch(() => {});
    } catch (err) {
      console.error("Ask query error:", err);
      setMessages((prev) =>
        prev.map((m) =>
          m.id === assistantMsgId
            ? {
                ...m,
                isStreaming: false,
                isError: true,
                content: "The tutor is busy right now, please try again",
              }
            : m
        )
      );
    } finally {
      setIsStreaming(false);
    }
  };

  const closeSidebar = useCallback(() => setSidebarOpen(false), []);

  useEffect(() => {
    if (!sidebarOpen) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && closeSidebar();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [sidebarOpen, closeSidebar]);

  if (!currentUser) return <Splash label="Opening your books" />;

  const name = currentUser.fullName || "Student";
  const activeChat = chats.find((c) => c.id === activeChatId);
  const scoped = allowedSubjects.filter((s) => s.id === selectedSubjectId);
  const suggestions = scoped.length ? pickSuggestions(scoped).slice(0, 2) : pickSuggestions(allowedSubjects);

  return (
    <div className="flex h-dvh overflow-hidden bg-low">
      <div
        aria-hidden="true"
        onClick={closeSidebar}
        className={`drawer-scrim fixed inset-0 z-40 lg:hidden ${sidebarOpen ? "" : "invisible opacity-0"}`}
      />

      <aside
        className={`drawer fixed inset-y-0 left-0 z-50 flex w-[292px] max-w-[86vw] flex-col bg-low lg:visible lg:static lg:translate-x-0 ${
          sidebarOpen ? "" : "invisible -translate-x-full"
        }`}
      >
        <div className="flex h-[76px] shrink-0 items-center justify-between pl-5 pr-3">
          <Logo size="md" />
          <button type="button" onClick={closeSidebar} className="btn btn-icon btn-text lg:hidden" aria-label="Close sidebar">
            <X size={20} />
          </button>
        </div>

        <div className="shrink-0 px-3 pb-5">
          <button type="button" onClick={handleNewChat} className="btn btn-filled w-full">
            <Plus size={20} />
            New chat
          </button>
        </div>

        <ChatList
          chats={chats}
          activeId={activeChatId}
          noun="chat"
          onSelect={(id) => {
            setActiveChatId(id);
            closeSidebar();
          }}
          onRename={handleRename}
          onDelete={handleDeleteChat}
        />

        <div className="shrink-0 space-y-2 p-3">
          <div className="rounded-3xl bg-mid">
            <button
              type="button"
              aria-expanded={memoryOpen}
              onClick={() => setMemoryOpen(!memoryOpen)}
              className="flex h-12 w-full items-center gap-2 rounded-3xl px-4 text-[15px] font-medium"
            >
              What I remember
              {studentFacts.length > 0 && <span className="text-ink-3 tabular-nums">{studentFacts.length}</span>}
              <ChevronDown
                size={18}
                className="ml-auto text-ink-3 transition-transform duration-200"
                style={{ transform: memoryOpen ? undefined : "rotate(180deg)" }}
              />
            </button>
            <div className="fold" data-open={memoryOpen}>
              <div>
                <div className="max-h-52 overflow-y-auto px-4 pb-3">
                  {studentFacts.length === 0 ? (
                    <p className="pb-1 text-[14px] leading-relaxed text-ink-2">
                      Tell me what you find difficult or how you like to study, and I&apos;ll keep it in mind.
                    </p>
                  ) : (
                    <ul>
                      {studentFacts.map((fact) => (
                        <li key={fact} className="flex items-center gap-1 text-[14px] leading-snug text-ink-2">
                          <span className="min-w-0 flex-1 py-1.5 [overflow-wrap:anywhere]">{fact}</span>
                          <button
                            type="button"
                            onClick={() => handleDeleteFact(fact)}
                            className="btn btn-sm btn-icon btn-text -mr-2"
                            aria-label={`Forget: ${fact}`}
                            title="Forget this"
                          >
                            <X size={16} />
                          </button>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-3 pl-2">
            <Avatar name={name} />
            <div className="min-w-0 flex-1">
              <p className="truncate text-[15px] font-medium">{name}</p>
              <p className="text-[13px] text-ink-3">Student</p>
            </div>
            <SignOutButton onClick={handleLogout} />
          </div>
        </div>
      </aside>

      <main className="flex min-w-0 flex-1 flex-col bg-paper lg:my-2 lg:mr-2 lg:rounded-[30px]">
        <header className="flex h-16 shrink-0 items-center gap-2 px-3 sm:px-5 lg:pl-8">
          <button type="button" onClick={() => setSidebarOpen(true)} className="btn btn-icon btn-text lg:hidden" aria-label="Open sidebar">
            <Menu size={22} />
          </button>
          <h1 className="min-w-0 flex-1 truncate text-[17px] font-semibold">
            {messages.length || loadingMessages ? activeChat?.title || "New chat" : ""}
          </h1>
          <ThemeToggle />
        </header>

        <Thread
          messages={messages}
          loading={loadingMessages}
          onAsk={handleAsk}
          empty={
            <div className="mx-auto my-auto w-full max-w-[800px] py-4">
              <h2 className="rise text-[clamp(1.9rem,1.3rem+2.4vw,2.9rem)] font-semibold leading-[1.08] tracking-[-0.028em]">
                Hi {name.split(" ")[0]}, what are we learning today?
              </h2>
              <p className="rise mt-3 max-w-[52ch] text-[17px] leading-relaxed text-ink-2" style={{ animationDelay: "40ms" }}>
                Ask from your Class 11 NCERT textbooks. Answers point to the chapter, page and figure they came from.
              </p>
              <ul key={selectedSubjectId ?? "all"} className="mt-9 grid grid-cols-1 gap-3 sm:grid-cols-12">
                {suggestions.map((card, i) => {
                  const theme = getSubjectTheme(card.subject);
                  const five = suggestions.length === 5;
                  const span = five && i > 1 ? "sm:col-span-4" : i % 4 === 0 || i % 4 === 3 ? "sm:col-span-7" : "sm:col-span-5";
                  return (
                    <li key={card.question} className={`rise ${span}`} style={{ animationDelay: `${90 + i * 45}ms` }}>
                      <button
                        type="button"
                        onClick={() => handleAsk(card.question)}
                        className="tile press relative flex h-full w-full flex-col justify-between gap-5 overflow-hidden rounded-[28px] p-5 text-left sm:min-h-[164px]"
                        style={{ background: theme.wash, color: theme.ink }}
                      >
                        <span className="max-w-[26ch] pr-10 text-[18px] font-semibold leading-snug sm:pr-0">{card.question}</span>
                        <span className="pr-14 text-[14px]">{card.chapter}</span>
                        <SubjectShape subject={card.subject} tone="solid" size={64} className="tile-shape !absolute -bottom-2 -right-2" />
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>
          }
        />

        <Composer
          onSend={handleAsk}
          busy={isStreaming}
          placeholder="Ask about your textbooks"
          sendLabel="Send question"
          note="Answers come only from your NCERT textbooks."
          options={
            allowedSubjects.length > 1 && (
              <SubjectFilter subjects={allowedSubjects} value={selectedSubjectId} onChange={setSelectedSubjectId} />
            )
          }
        />
      </main>
    </div>
  );
}
