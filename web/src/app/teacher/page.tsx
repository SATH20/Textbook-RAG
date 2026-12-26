"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { AlertCircle, Check, LayoutDashboard, MessageSquare, Menu, Plus, Users } from "lucide-react";
import { Logo } from "@/components/brand/Logo";
import { ChatList } from "@/components/chat/ChatList";
import { Composer } from "@/components/chat/Composer";
import { Thread } from "@/components/chat/Thread";
import { newId, type Chat, type Message } from "@/components/chat/types";
import { DashboardView } from "@/components/teacher/DashboardView";
import { GroupsView } from "@/components/teacher/GroupsView";
import type { DashboardData, TeacherGroup } from "@/components/teacher/types";
import { Avatar, Field, Notice, SignOutButton, Splash, ThemeToggle } from "@/components/ui/controls";
import { Dialog } from "@/components/ui/Dialog";
import { SubjectShape } from "@/components/ui/Subject";

interface TeacherSessionUser {
  id: string;
  email: string;
  fullName: string;
  role: string;
}

type Tab = "dashboard" | "ask" | "groups";

const TABS: Array<{ id: Tab; label: string; icon: typeof Users }> = [
  { id: "dashboard", label: "Dashboard", icon: LayoutDashboard },
  { id: "ask", label: "Ask", icon: MessageSquare },
  { id: "groups", label: "Students", icon: Users },
];

const STARTERS = [
  "Write a five-question quiz on Laws of Motion",
  "Summarise Nomadic Empires for a 40-minute lesson",
  "Which mistakes do students make with the mole concept?",
];

export default function TeacherPage() {
  const router = useRouter();
  const [currentUser, setCurrentUser] = useState<TeacherSessionUser | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<Tab>(() => {
    if (typeof window !== "undefined") {
      const saved = localStorage.getItem("dumroo_teacher_active_tab");
      if (saved === "ask" || saved === "dashboard" || saved === "groups") {
        return saved;
      }
    }
    return "dashboard";
  });

  useEffect(() => {
    if (typeof window !== "undefined") {
      localStorage.setItem("dumroo_teacher_active_tab", activeTab);
    }
  }, [activeTab]);

  // Dashboard Filters State
  const [selectedSubjectId, setSelectedSubjectId] = useState<string | null>(null);
  const [selectedDays, setSelectedDays] = useState<number>(14);
  const [dashboard, setDashboard] = useState<DashboardData | null>(null);
  const [dashboardLoading, setDashboardLoading] = useState(true);
  const [dashboardFailed, setDashboardFailed] = useState(false);
  const [dashboardAttempt, setDashboardAttempt] = useState(0);

  // Groups Management State
  const [groups, setGroups] = useState<TeacherGroup[]>([]);
  const [allStudentsList, setAllStudentsList] = useState<Array<{ id: string; name: string }>>([]);
  const [groupsLoading, setGroupsLoading] = useState(false);

  // Create Student Form State
  const [showCreateStudentModal, setShowCreateStudentModal] = useState(false);
  const [createStudentName, setCreateStudentName] = useState("");
  const [createStudentEmail, setCreateStudentEmail] = useState("");
  const [createStudentPassword, setCreateStudentPassword] = useState("");
  const [createStudentGroupIds, setCreateStudentGroupIds] = useState<string[]>([]);
  const [createStudentLoading, setCreateStudentLoading] = useState(false);
  const [createStudentError, setCreateStudentError] = useState<string | null>(null);
  const [createStudentSuccess, setCreateStudentSuccess] = useState<string | null>(null);

  // Toast Notification State
  const [toast, setToast] = useState<{ text: string; type: "success" | "error"; shown: boolean } | null>(null);
  const toastTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  // Teacher Ask (Chat) State
  const [teacherChats, setTeacherChats] = useState<Chat[]>([]);
  const [activeChatId, setActiveChatId] = useState<string | null>(null);
  const [mobileHistoryOpen, setMobileHistoryOpen] = useState(false);
  const [loadingMessages, setLoadingMessages] = useState(false);
  const isSelfCreatedChatRef = useRef<string | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [isStreaming, setIsStreaming] = useState(false);
  const [webSearchEnabled, setWebSearchEnabled] = useState(true);
  const [hasTavily, setHasTavily] = useState(true);

  useEffect(() => {
    document.title = "Pagewise · Teacher";
  }, []);

  const showToast = (text: string, type: "success" | "error" = "success") => {
    clearTimeout(toastTimer.current);
    setToast({ text, type, shown: true });
    toastTimer.current = setTimeout(() => setToast((t) => t && { ...t, shown: false }), 3000);
  };

  // 1. Authenticate Teacher Session
  useEffect(() => {
    async function initSession() {
      try {
        const res = await fetch("/api/auth/session");
        if (!res.ok) {
          router.push("/login");
          return;
        }
        const data = await res.json();
        if (data.user?.role !== "teacher") {
          router.push("/student");
          return;
        }
        setCurrentUser(data.user);
        const tavilyAvailable = !!data.hasTavily;
        setHasTavily(tavilyAvailable);
        if (!tavilyAvailable) {
          setWebSearchEnabled(false);
        }
      } catch {
        router.push("/login");
      } finally {
        setLoading(false);
      }
    }
    initSession();
  }, [router]);

  // 2. Load Dashboard Data
  useEffect(() => {
    if (!currentUser) return;

    let cancelled = false;
    async function loadDashboard() {
      setDashboardLoading(true);
      setDashboardFailed(false);
      try {
        const res = await fetch(`/api/teacher/dashboard?subjectId=${selectedSubjectId ?? "all"}&days=${selectedDays}`);
        if (!res.ok) throw new Error(`Dashboard request failed with status ${res.status}`);
        const data = await res.json();
        if (!cancelled) setDashboard(data);
      } catch (err) {
        console.error("Failed to load dashboard metrics:", err);
        if (!cancelled) setDashboardFailed(true);
      } finally {
        if (!cancelled) setDashboardLoading(false);
      }
    }

    if (activeTab === "dashboard") {
      loadDashboard();
    }
    return () => {
      cancelled = true;
    };
  }, [currentUser, selectedSubjectId, selectedDays, activeTab, dashboardAttempt]);

  // 3. Load Groups Management Data
  const loadGroups = async () => {
    setGroupsLoading(true);
    try {
      const res = await fetch("/api/teacher/groups");
      if (res.ok) {
        const data = await res.json();
        setGroups(data.groups || []);
        setAllStudentsList(data.allStudents || []);
      }
    } catch (err) {
      console.error("Failed to load groups:", err);
    } finally {
      setGroupsLoading(false);
    }
  };

  useEffect(() => {
    if (!currentUser || activeTab !== "groups") return;
    loadGroups();
  }, [currentUser, activeTab]);

  // 4. Load Teacher Chats
  useEffect(() => {
    if (!currentUser || activeTab !== "ask") return;

    async function loadChats() {
      try {
        const res = await fetch("/api/chats?mode=teacher");
        if (res.ok) {
          const data = await res.json();
          const list = data.chats || [];
          setTeacherChats(list);
          if (list.length > 0 && !activeChatId) {
            const savedChatId = typeof window !== "undefined" ? localStorage.getItem("dumroo_teacher_active_chat") : null;
            const targetChat = list.find((c: Chat) => c.id === savedChatId) || list[0];
            setActiveChatId(targetChat.id);
          }
        }
      } catch (err) {
        console.error("Failed to load teacher chats:", err);
      }
    }
    loadChats();
  }, [currentUser, activeTab]);

  // 5. Load Active Chat Messages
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
          console.error("Failed to load chat messages:", err);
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
      localStorage.setItem("dumroo_teacher_active_chat", activeChatId);
    }
  }, [activeChatId]);

  const handleLogout = async () => {
    try {
      await fetch("/api/auth/logout", { method: "POST" });
    } finally {
      router.push("/login");
      router.refresh();
    }
  };

  // Group Member Handlers
  const handleAddMember = async (groupId: string, studentId: string) => {
    try {
      const res = await fetch("/api/teacher/groups/members", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ groupId, studentId }),
      });
      if (res.ok) {
        showToast("Student added to group");
        await loadGroups();
      } else {
        showToast("Failed to add student to group", "error");
      }
    } catch (err) {
      console.error("Failed to add member:", err);
      showToast("Failed to add student to group", "error");
    }
  };

  const handleRemoveMember = async (groupId: string, studentId: string) => {
    try {
      const res = await fetch("/api/teacher/groups/members", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ groupId, studentId }),
      });
      if (res.ok) {
        showToast("Student removed from group");
        setGroups((prev) =>
          prev.map((g) =>
            g.id === groupId
              ? {
                  ...g,
                  members: g.members.filter((m) => m.id !== studentId),
                  memberCount: Math.max(0, g.memberCount - 1),
                }
              : g
          )
        );
      } else {
        showToast("Failed to remove student", "error");
      }
    } catch (err) {
      console.error("Failed to remove member:", err);
      showToast("Failed to remove student", "error");
    }
  };

  const handleCreateStudent = async (e: React.FormEvent) => {
    e.preventDefault();
    setCreateStudentError(null);
    setCreateStudentSuccess(null);

    if (!createStudentName.trim()) {
      setCreateStudentError("Student full name is required.");
      return;
    }
    if (!createStudentEmail.trim() || !createStudentEmail.includes("@")) {
      setCreateStudentError("A valid email address is required.");
      return;
    }
    if (createStudentPassword.length < 6) {
      setCreateStudentError("Password must be at least 6 characters.");
      return;
    }

    setCreateStudentLoading(true);
    try {
      const res = await fetch("/api/teacher/students", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName: createStudentName.trim(),
          email: createStudentEmail.trim(),
          password: createStudentPassword,
          groupIds: createStudentGroupIds,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Failed to create student account.");
      }

      showToast(`Student "${data.student.name}" created successfully!`);
      setCreateStudentSuccess(`Student "${data.student.name}" created!`);
      setCreateStudentName("");
      setCreateStudentEmail("");
      setCreateStudentPassword("");
      setCreateStudentGroupIds([]);
      await loadGroups();
      setTimeout(() => {
        setShowCreateStudentModal(false);
        setCreateStudentSuccess(null);
      }, 1000);
    } catch (err) {
      setCreateStudentError(err instanceof Error ? err.message : "Failed to create student account.");
    } finally {
      setCreateStudentLoading(false);
    }
  };

  // Teacher Chat Handlers
  const handleCreateTeacherChat = async () => {
    try {
      const res = await fetch("/api/chats", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title: "New Teacher Chat", mode: "teacher" }),
      });
      if (res.ok) {
        const data = await res.json();
        setTeacherChats((prev) => [data.chat, ...prev]);
        setActiveChatId(data.chat.id);
        setMessages([]);
        if (mobileHistoryOpen) setMobileHistoryOpen(false);
      }
    } catch (err) {
      console.error("Failed to create chat:", err);
    }
  };

  // Rename Teacher Chat
  const handleRename = async (id: string, title: string) => {
    try {
      const res = await fetch(`/api/chats/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title }),
      });
      if (!res.ok) throw new Error(`Rename failed with status ${res.status}`);
      setTeacherChats((prev) => prev.map((c) => (c.id === id ? { ...c, title } : c)));
      showToast("Discussion renamed");
    } catch (err) {
      console.error("Failed to rename chat:", err);
      showToast("Failed to rename discussion", "error");
    }
  };

  // Delete Teacher Chat
  const handleDeleteChat = async (id: string) => {
    try {
      const res = await fetch(`/api/chats/${id}`, { method: "DELETE" });
      if (!res.ok) throw new Error(`Delete failed with status ${res.status}`);
      const next = teacherChats.filter((c) => c.id !== id);
      setTeacherChats(next);
      if (activeChatId === id) {
        setActiveChatId(next[0]?.id ?? null);
        if (!next.length) setMessages([]);
      }
      showToast("Discussion deleted");
    } catch (err) {
      console.error("Failed to delete chat:", err);
      showToast("Failed to delete discussion", "error");
    }
  };

  const handleSendChat = async (question: string) => {
    const query = question.trim();
    if (!query || isStreaming) return;

    setIsStreaming(true);

    const userMsgId = newId("usr");
    const assistantMsgId = newId("ast");

    const newMessages: Message[] = [
      ...messages,
      { id: userMsgId, role: "user", content: query },
      { id: assistantMsgId, role: "assistant", content: "", userQuestion: query, isStreaming: true },
    ];
    setMessages(newMessages);

    try {
      let chatId = activeChatId;
      if (!chatId) {
        const chatRes = await fetch("/api/chats", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ title: query.slice(0, 30), mode: "teacher" }),
        });
        if (chatRes.ok) {
          const chatData = await chatRes.json();
          chatId = chatData.chat.id;
          isSelfCreatedChatRef.current = chatId;
          setActiveChatId(chatId);
          setTeacherChats((prev) => [chatData.chat, ...prev]);
        }
      }

      const res = await fetch("/api/ask", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          question: query,
          chatId,
          webSearch: webSearchEnabled,
        }),
      });

      if (!res.ok) {
        throw new Error(`Request failed with status ${res.status}`);
      }

      const reader = res.body?.getReader();
      if (!reader) throw new Error("No response stream");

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
                  ? { ...m, refusal: true, content: data.message, sources: [], images: [], webSources: [] }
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
                  ? { ...m, isError: true, content: data.message || "Failed to complete answer" }
                  : m
              )
            );
          } else if (event === "done") {
            setMessages((prev) =>
              prev.map((m) => (m.id === assistantMsgId ? { ...m, isStreaming: false } : m))
            );
            const title = query.trim().split(/\s+/).slice(0, 6).join(" ");
            setTeacherChats((prev) => prev.map((c) => c.id === chatId && c.title === "New Chat" ? { ...c, title } : c));
          }
        }
      }
    } catch (err) {
      console.error("Teacher chat error:", err);
      setMessages((prev) =>
        prev.map((m) =>
          m.id === assistantMsgId
            ? { ...m, isStreaming: false, isError: true, content: "Request failed. Please try again." }
            : m
        )
      );
    } finally {
      setIsStreaming(false);
    }
  };

  const closeHistory = useCallback(() => setMobileHistoryOpen(false), []);
  const closeCreate = useCallback(() => setShowCreateStudentModal(false), []);

  if (loading || !currentUser) return <Splash label="Loading teacher portal" />;

  const chatList = (
    <>
      <div className="shrink-0 px-3 pb-5">
        <button type="button" onClick={handleCreateTeacherChat} className="btn btn-filled w-full">
          <Plus size={20} />
          New discussion
        </button>
      </div>
      <ChatList
        chats={teacherChats}
        activeId={activeChatId}
        noun="discussion"
        onSelect={(id) => {
          setActiveChatId(id);
          closeHistory();
        }}
        onRename={handleRename}
        onDelete={handleDeleteChat}
      />
    </>
  );

  return (
    <div className="flex h-dvh flex-col overflow-hidden bg-low">
      <header className="flex h-16 shrink-0 items-center gap-2 pl-4 pr-2 lg:h-[72px] lg:pl-6 lg:pr-4">
        <Logo size="md" />
        <div className="ml-auto flex min-w-0 items-center gap-1">
          <ThemeToggle />
          <div className="flex min-w-0 items-center gap-3 pl-2 pr-1">
            <Avatar name={currentUser.fullName || "Teacher"} />
            <div className="hidden min-w-0 md:block">
              <p className="truncate text-[15px] font-medium leading-tight">{currentUser.fullName}</p>
              <p className="text-[13px] text-ink-3">Teacher</p>
            </div>
          </div>
          <SignOutButton onClick={handleLogout} />
        </div>
      </header>

      <div className="flex min-h-0 flex-1 flex-col-reverse lg:flex-row">
        <nav
          aria-label="Main"
          className="flex shrink-0 justify-around bg-low px-2 pb-[max(10px,env(safe-area-inset-bottom))] pt-2.5 lg:w-24 lg:flex-col lg:justify-start lg:gap-6 lg:px-0 lg:pt-4"
        >
          {TABS.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              type="button"
              className="nav-item"
              aria-current={activeTab === id ? "page" : undefined}
              onClick={() => setActiveTab(id)}
            >
              <span>
                <Icon size={22} strokeWidth={activeTab === id ? 2.3 : 1.9} />
              </span>
              <span>{label}</span>
            </button>
          ))}
        </nav>

        <main className="min-h-0 min-w-0 flex-1 overflow-hidden rounded-[28px] bg-paper lg:mb-2 lg:mr-2 lg:rounded-[30px]">
          {activeTab === "dashboard" && (
            <div className="h-full overflow-y-auto">
              <DashboardView
                data={dashboard}
                loading={dashboardLoading}
                failed={dashboardFailed}
                onRetry={() => setDashboardAttempt((n) => n + 1)}
                subjectId={selectedSubjectId}
                days={selectedDays}
                onSubject={setSelectedSubjectId}
                onDays={setSelectedDays}
              />
            </div>
          )}

          {activeTab === "ask" && (
            <div className="flex h-full">
              <div className="hidden w-[280px] shrink-0 flex-col border-r border-line pt-4 lg:flex">{chatList}</div>

              <div className="flex min-w-0 flex-1 flex-col">
                <div className="flex h-14 shrink-0 items-center px-3 lg:hidden">
                  <button type="button" onClick={() => setMobileHistoryOpen(true)} className="btn btn-text !px-3" aria-label="Open discussions list">
                    <Menu size={22} />
                    Discussions
                  </button>
                </div>
                <Thread
                  split
                  messages={messages}
                  loading={loadingMessages}
                  onAsk={handleSendChat}
                  empty={
                    <div className="mx-auto my-auto w-full max-w-[720px] py-4">
                      <h2 className="rise text-[clamp(1.8rem,1.3rem+2vw,2.6rem)] font-semibold leading-[1.1] tracking-[-0.028em]">
                        What are you teaching next?
                      </h2>
                      <p className="rise mt-3 max-w-[54ch] text-[17px] leading-relaxed text-ink-2" style={{ animationDelay: "40ms" }}>
                        Ask about any chapter, draft a quiz, or turn on web search to look beyond the textbooks.
                      </p>
                      <ul className="mt-8 space-y-2">
                        {STARTERS.map((q, i) => (
                          <li key={q} className="rise" style={{ animationDelay: `${90 + i * 45}ms` }}>
                            <button
                              type="button"
                              onClick={() => handleSendChat(q)}
                              className="press w-full rounded-[22px] bg-primary-wash px-5 py-4 text-left text-[17px] font-medium text-on-primary-wash hover:rounded-[14px]"
                            >
                              {q}
                            </button>
                          </li>
                        ))}
                      </ul>
                    </div>
                  }
                />
                <Composer
                  onSend={handleSendChat}
                  busy={isStreaming}
                  placeholder="Ask a question"
                  sendLabel="Send query"
                  options={
                    <label className="flex w-fit items-center gap-3 py-1 pl-3 pr-2 text-[15px] font-medium text-ink-2">
                      <input
                        type="checkbox"
                        role="switch"
                        checked={webSearchEnabled}
                        disabled={!hasTavily}
                        onChange={(e) => setWebSearchEnabled(e.target.checked)}
                        className="sr-only"
                      />
                      <span className="switch" aria-hidden="true" />
                      {hasTavily ? "Web search" : "Web search is not set up, answers use the textbooks only"}
                    </label>
                  }
                />
              </div>
            </div>
          )}

          {activeTab === "groups" && (
            <div className="h-full overflow-y-auto">
              <GroupsView
                groups={groups}
                students={allStudentsList}
                loading={groupsLoading}
                onAdd={handleAddMember}
                onRemove={handleRemoveMember}
                onCreateStudent={() => setShowCreateStudentModal(true)}
              />
            </div>
          )}
        </main>
      </div>

      <Dialog side open={mobileHistoryOpen} onClose={closeHistory} title="Discussions">
        <div className="-mx-3">{chatList}</div>
      </Dialog>

      <Dialog
        open={showCreateStudentModal}
        onClose={closeCreate}
        title="Create student account"
        description="The student signs in with this email and password."
      >
        <form onSubmit={handleCreateStudent} className="space-y-3">
          {createStudentError && <Notice tone="bad">{createStudentError}</Notice>}
          {createStudentSuccess && <Notice tone="ok">{createStudentSuccess}</Notice>}
          <Field label="Full name" data-autofocus required autoComplete="off" value={createStudentName} onChange={(e) => setCreateStudentName(e.target.value)} />
          <Field label="Email address" type="email" required autoComplete="off" value={createStudentEmail} onChange={(e) => setCreateStudentEmail(e.target.value)} />
          <Field
            label="Password, at least 6 characters"
            type="password"
            required
            autoComplete="new-password"
            value={createStudentPassword}
            onChange={(e) => setCreateStudentPassword(e.target.value)}
          />

          <fieldset className="pt-3">
            <legend className="float-left mb-2 text-[15.5px] font-semibold">Groups</legend>
            <div className="clear-both flex flex-wrap gap-2">
              {groups.map((grp) => {
                const on = createStudentGroupIds.includes(grp.id);
                return (
                  <button
                    key={grp.id}
                    type="button"
                    aria-pressed={on}
                    onClick={() => setCreateStudentGroupIds((prev) => (on ? prev.filter((id) => id !== grp.id) : [...prev, grp.id]))}
                    className={`chip !h-11 ${on ? "!rounded-[13px]" : "!rounded-[22px] bg-low"}`}
                    style={{ "--chip-wash": "var(--primary-wash)", "--chip-ink": "var(--on-primary-wash)" } as React.CSSProperties}
                  >
                    {on ? (
                      <span className="grid size-[26px] place-items-center">
                        <Check size={18} strokeWidth={2.6} />
                      </span>
                    ) : (
                      <SubjectShape subject={grp.subjectName} size={26} />
                    )}
                    {grp.name}
                  </button>
                );
              })}
            </div>
          </fieldset>

          <button type="submit" disabled={createStudentLoading} className="btn btn-filled !mt-6 w-full">
            {createStudentLoading ? "Creating account…" : "Create account"}
          </button>
        </form>
      </Dialog>

      <div
        role="status"
        data-show={!!toast?.shown}
        className="toast pointer-events-none fixed bottom-24 left-1/2 z-50 -ml-[160px] flex w-[320px] items-center gap-3 rounded-2xl bg-inverse px-5 py-4 text-[15px] font-medium text-on-inverse shadow-3 lg:bottom-6"
      >
        {toast?.type === "error" ? <AlertCircle size={20} className="shrink-0" /> : <Check size={20} className="shrink-0" />}
        {toast?.text}
      </div>
    </div>
  );
}
