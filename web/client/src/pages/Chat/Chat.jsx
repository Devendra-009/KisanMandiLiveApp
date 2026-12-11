import { useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowLeft,
  CheckCheck,
  Circle,
  MessageCircle,
  MoreVertical,
  Search,
  Send,
  Smile,
  X,
} from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";
import MainLayout from "@/layouts/MainLayout";
import useAuth from "@/hooks/useAuth";
import { connectSocket } from "@/lib/socket";
import {
  useConversations,
  useConversation,
  useSearchChatUsers,
  useSendMessage,
  useMarkConversationRead,
} from "@/hooks/useChat";

const chatIdFor = (first, second) =>
  [String(first), String(second)].sort().join("_");

const avatarFor = (person) =>
  person?.profileImage ||
  `https://ui-avatars.com/api/?name=${encodeURIComponent(person?.fullName || "User")}&background=dcfce7&color=166534&bold=true`;

function formatTime(value) {
  if (!value) return "";
  return new Date(value).toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
  });
}

function formatDate(value) {
  if (!value) return "";
  const date = new Date(value);
  const today = new Date();
  if (date.toDateString() === today.toDateString()) return "Today";
  return date.toLocaleDateString([], { day: "2-digit", month: "short" });
}

export default function Chat() {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [selectedUser, setSelectedUser] = useState(null);
  const [search, setSearch] = useState("");
  const [message, setMessage] = useState("");
  const [onlineUsers, setOnlineUsers] = useState([]);
  const [typing, setTyping] = useState(false);
  const [emojiOpen, setEmojiOpen] = useState(false);
  const endRef = useRef(null);
  const typingTimer = useRef(null);

  const { data: conversationsData, isLoading: conversationsLoading } = useConversations();
  const { data: searchData, isLoading: searchLoading } = useSearchChatUsers(search);
  const { data: conversationData, isLoading: messagesLoading } = useConversation(selectedUser?._id);
  const sendMutation = useSendMessage();
  const markRead = useMarkConversationRead();

  const conversations = conversationsData?.data || [];
  const searchUsers = searchData?.data || [];
  const messages = conversationData?.data || [];

  const selectedOnline = useMemo(
    () => Boolean(selectedUser && onlineUsers.map(String).includes(String(selectedUser._id))),
    [selectedUser, onlineUsers]
  );

  useEffect(() => {
    if (!user?._id) return undefined;

    const socket = connectSocket();

    const onOnlineUsers = (ids) => setOnlineUsers((ids || []).map(String));

    const onTyping = (event) => {
      if (String(event?.sender) === String(selectedUser?._id)) setTyping(true);
    };

    const onStopTyping = (event) => {
      if (!event?.sender || String(event.sender) === String(selectedUser?._id)) {
        setTyping(false);
      }
    };

    const onReceiveMessage = (incoming) => {
      const currentUserId = String(user._id);
      const sender = String(incoming?.sender?._id || incoming?.sender || "");
      const receiver = String(incoming?.receiver?._id || incoming?.receiver || "");
      if (![sender, receiver].includes(currentUserId)) return;

      const partner = sender === currentUserId ? receiver : sender;
      queryClient.setQueryData(["chat", "conversation", partner], (oldData) => {
        const current = oldData?.data || [];
        if (!incoming?._id || current.some((item) => String(item._id) === String(incoming._id))) {
          return oldData;
        }
        return { ...(oldData || { success: true }), data: [...current, incoming] };
      });

      queryClient.invalidateQueries({ queryKey: ["chat", "conversations"] });

      if (String(selectedUser?._id) === partner) {
        markRead.mutate(partner);
      }
    };

    socket.on("onlineUsers", onOnlineUsers);
    socket.on("typing", onTyping);
    socket.on("stopTyping", onStopTyping);
    socket.on("receiveMessage", onReceiveMessage);

    return () => {
      socket.off("onlineUsers", onOnlineUsers);
      socket.off("typing", onTyping);
      socket.off("stopTyping", onStopTyping);
      socket.off("receiveMessage", onReceiveMessage);
    };
  }, [user?._id, selectedUser?._id, queryClient]);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [selectedUser?._id, messages.length, typing]);

  useEffect(() => () => {
    if (typingTimer.current) window.clearTimeout(typingTimer.current);
  }, []);

  useEffect(() => {
    if (!user?._id || !selectedUser?._id) return;
    const socket = connectSocket();
    const room = chatIdFor(user._id, selectedUser._id);
    socket.emit("joinChat", room);
    markRead.mutate(selectedUser._id);
    setTyping(false);
  }, [user?._id, selectedUser?._id]);

  const pickUser = (person) => {
    if (!person?._id) return;
    setSelectedUser(person);
    setSearch("");
    setMessage("");
  };

  const handleMessageChange = (event) => {
    const value = event.target.value;
    setMessage(value);
    if (!selectedUser?._id || !user?._id) return;

    const socket = connectSocket();
    const room = chatIdFor(user._id, selectedUser._id);
    socket.emit("typing", { chatId: room });

    if (typingTimer.current) window.clearTimeout(typingTimer.current);
    typingTimer.current = window.setTimeout(() => {
      socket.emit("stopTyping", room);
    }, 900);
  };

  const send = (event) => {
    event?.preventDefault();
    const text = message.trim();
    if (!text || !selectedUser?._id || sendMutation.isPending) return;

    sendMutation.mutate(
      { receiver: selectedUser._id, message: text },
      {
        onSuccess: () => {
          setMessage("");
          const socket = connectSocket();
          socket.emit("stopTyping", chatIdFor(user._id, selectedUser._id));
        },
      }
    );
  };

  return (
    <MainLayout>
      <div className="mx-auto max-w-6xl">
        <div className="chat-shell">
          <aside className={`chat-list-panel ${selectedUser ? "chat-list-hidden-mobile" : ""}`}>
            <div className="chat-list-header">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <p className="text-xs font-black uppercase tracking-[0.16em] text-green-700 dark:text-green-400">Connect</p>
                  <h1 className="mt-1 text-2xl font-black">Messages</h1>
                </div>
                <span className="chat-title-icon"><MessageCircle size={19} /></span>
              </div>

              <div className="chat-search mt-4">
                <Search size={17} />
                <input
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  placeholder="Search people…"
                  aria-label="Search chat people"
                />
                {search && (
                  <button type="button" onClick={() => setSearch("")} aria-label="Clear chat search">
                    <X size={16} />
                  </button>
                )}
              </div>
            </div>

            <div className="chat-list-scroll">
              {search.trim() ? (
                searchLoading ? (
                  <div className="chat-empty-small">Searching people…</div>
                ) : searchUsers.length ? (
                  searchUsers.map((person) => (
                    <ChatPerson
                      key={person._id}
                      person={person}
                      online={onlineUsers.includes(String(person._id))}
                      active={selectedUser?._id === person._id}
                      onClick={() => pickUser(person)}
                    />
                  ))
                ) : (
                  <div className="chat-empty-small">No people found.</div>
                )
              ) : conversationsLoading ? (
                <div className="chat-empty-small">Loading conversations…</div>
              ) : conversations.length ? (
                conversations.map((conversation) => conversation.user && (
                  <ChatPerson
                    key={conversation.user._id}
                    person={conversation.user}
                    online={onlineUsers.includes(String(conversation.user._id))}
                    active={selectedUser?._id === conversation.user._id}
                    unread={conversation.unreadCount}
                    preview={conversation.lastMessage?.message}
                    time={conversation.lastMessage?.createdAt}
                    onClick={() => pickUser(conversation.user)}
                  />
                ))
              ) : (
                <div className="chat-empty">
                  <span className="chat-empty-icon"><MessageCircle size={24} /></span>
                  <h2>Start a conversation</h2>
                  <p>Search a farmer or buyer to discuss crops, prices and mandi details.</p>
                </div>
              )}
            </div>
          </aside>

          <section className={`chat-main-panel ${selectedUser ? "chat-main-visible-mobile" : ""}`}>
            {selectedUser ? (
              <>
                <header className="chat-conversation-header">
                  <div className="flex min-w-0 items-center gap-3">
                    <button
                      type="button"
                      className="chat-back-button md:hidden"
                      onClick={() => setSelectedUser(null)}
                      aria-label="Back to conversations"
                    >
                      <ArrowLeft size={19} />
                    </button>

                    <div className="chat-avatar-wrap">
                      <img src={avatarFor(selectedUser)} alt="" />
                      <span className={`chat-status-dot ${selectedOnline ? "online" : ""}`} />
                    </div>

                    <div className="min-w-0">
                      <p className="truncate text-[15px] font-black">{selectedUser.fullName}</p>
                      <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-500 dark:text-slate-400">
                        {typing ? (
                          <span className="font-bold text-green-700 dark:text-green-400">typing…</span>
                        ) : selectedOnline ? (
                          <><Circle size={8} fill="currentColor" className="text-emerald-500" /> Online</>
                        ) : (
                          <span className="capitalize">{selectedUser.role || "member"}</span>
                        )}
                      </div>
                    </div>
                  </div>

                  <button type="button" className="chat-more-button" aria-label="Conversation options">
                    <MoreVertical size={19} />
                  </button>
                </header>

                <div className="chat-messages-scroll">
                  <div className="chat-messages-inner">
                    <div className="chat-day-divider">Conversation</div>

                    {messagesLoading ? (
                      <div className="chat-empty">Loading messages…</div>
                    ) : messages.length ? (
                      messages.map((item, index) => {
                        const mine = String(item.sender?._id || item.sender) === String(user?._id);
                        const previous = messages[index - 1];
                        const sameDay = previous && formatDate(previous.createdAt) === formatDate(item.createdAt);

                        return (
                          <div key={item._id} className="space-y-1">
                            {!sameDay && index > 0 && <div className="chat-date-label">{formatDate(item.createdAt)}</div>}
                            <div className={`chat-message-row ${mine ? "mine" : "theirs"}`}>
                              <div className={`chat-bubble ${mine ? "mine" : "theirs"}`}>
                                <p>{item.message}</p>
                                <span className="chat-message-meta">
                                  {formatTime(item.createdAt)}
                                  {mine && <CheckCheck size={13} />}
                                </span>
                              </div>
                            </div>
                          </div>
                        );
                      })
                    ) : (
                      <div className="chat-empty chat-empty-conversation">
                        <span className="chat-empty-icon"><MessageCircle size={24} /></span>
                        <h2>Say hello 👋</h2>
                        <p>Ask about crop quality, availability, price or mandi details.</p>
                      </div>
                    )}

                    {typing && (
                      <div className="chat-message-row theirs">
                        <div className="chat-typing-bubble" aria-label="Typing">
                          <span /><span /><span />
                        </div>
                      </div>
                    )}
                    <div ref={endRef} />
                  </div>
                </div>

                <form onSubmit={send} className="chat-composer">
                  <div className="relative">
                    <button
                      type="button"
                      className="chat-attach"
                      aria-label="Emoji"
                      onClick={() => setEmojiOpen((value) => !value)}
                    >
                      <Smile size={18} />
                    </button>
                    {emojiOpen && (
                      <div className="chat-emoji-picker">
                        {['🙂','👍','❤️','😂','🙏','🌾','🚜','🌱','👏','😊','🔥','✅'].map((emoji) => (
                          <button
                            key={emoji}
                            type="button"
                            onClick={() => { setMessage((value) => `${value}${emoji}`); setEmojiOpen(false); }}
                          >
                            {emoji}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                  <textarea
                    value={message}
                    onChange={handleMessageChange}
                    onKeyDown={(event) => {
                      if (event.key === "Enter" && !event.shiftKey) {
                        event.preventDefault();
                        send(event);
                      }
                    }}
                    rows={1}
                    maxLength={1000}
                    placeholder="Write a message…"
                    className="chat-textarea"
                  />
                  <button
                    type="submit"
                    disabled={!message.trim() || sendMutation.isPending}
                    className="chat-send"
                    aria-label="Send message"
                  >
                    <Send size={18} />
                  </button>
                </form>
              </>
            ) : (
              <div className="chat-desktop-empty">
                <span className="chat-empty-icon"><MessageCircle size={28} /></span>
                <h2>Your messages</h2>
                <p>Choose a conversation from the left or search for someone new.</p>
              </div>
            )}
          </section>
        </div>
      </div>
    </MainLayout>
  );
}

function ChatPerson({ person, online, active, unread = 0, preview = "", time, onClick }) {
  return (
    <button type="button" onClick={onClick} className={`chat-person ${active ? "active" : ""}`}>
      <div className="chat-person-avatar-wrap">
        <img src={avatarFor(person)} alt="" />
        {online && <span className="chat-status-dot online" />}
      </div>
      <div className="min-w-0 flex-1 text-left">
        <div className="flex items-center justify-between gap-2">
          <p className="truncate text-sm font-black">{person.fullName}</p>
          {time && <span className="shrink-0 text-[10px] font-semibold text-slate-400">{formatTime(time)}</span>}
        </div>
        <div className="mt-0.5 flex items-center justify-between gap-2">
          <p className={`truncate text-xs ${unread ? "font-bold text-slate-700 dark:text-slate-200" : "text-slate-500 dark:text-slate-400"}`}>
            {preview || <span className="capitalize">{person.role || "member"}</span>}
          </p>
          {unread > 0 && <span className="chat-unread-count">{unread > 99 ? "99+" : unread}</span>}
        </div>
      </div>
    </button>
  );
}
