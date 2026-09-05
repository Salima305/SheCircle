import { useEffect, useRef, useMemo, useState } from "react";
import api from "../api/axios";
import { useSelector } from "react-redux";
import { useParams } from "react-router-dom";
import {
  ChevronLeft,
  Info,
  Megaphone,
  Mic,
  Paperclip,
  Phone,
  Search,
  Send,
  Users,
  Video,
  X,
} from "lucide-react";
import socket from "../sockets";
import useCommunityRole from "../hooks/useCommunityRole";

function Chat() {
  const [messages, setMessages] = useState([]);
  const [members, setMembers] = useState([]);
  const [selectedMemberId, setSelectedMemberId] = useState(null);
  const [input, setInput] = useState("");
  const [search, setSearch] = useState("");
  const [typingUser, setTypingUser] = useState(null);
  const [mobileView, setMobileView] = useState("list");
  const [isInfoPanelOpen, setIsInfoPanelOpen] = useState(false);
  const [community, setCommunity] = useState(null);
  const messagesEndRef = useRef(null);
  const [onlineUserIds, setOnlineUserIds] = useState(new Set());
  const typingTimerRef = useRef(null);

  const { role, token, userId } = useSelector((state) => state.auth);
  const { communityId } = useParams();
  const communityRole = useCommunityRole(communityId);

  useEffect(() => {
    if (!communityId) return;

    const savedMemberId = sessionStorage.getItem(
      `shecircle_chat_${communityId}`,
    );

    if (savedMemberId) {
      setSelectedMemberId(savedMemberId);
      setMobileView("chat");
    } else {
      setSelectedMemberId(null);
      setMobileView("list");
    }
  }, [communityId]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  useEffect(() => {
    const fetchCommunity = async () => {
      try {
        const response = await api.get(`/community/mycommunity/${communityId}`);
        setCommunity(response.data.data);
      } catch (error) {
        console.error("Could not load community", error);
      }
    };

    if (token && communityId) fetchCommunity();
  }, [communityId, token]);

  useEffect(() => {
    let cancelled = false;

    const fetchMessages = async () => {
      try {
        const url = selectedMemberId
          ? `/chat/private/${selectedMemberId}`
          : `/chat/community/${communityId}`;

        const response = await api.get(url);

        if (!cancelled) {
          setMessages(response.data.data || []);
        }
      } catch (error) {
        if (!cancelled) {
          console.error("Could not load messages", error);
        }
      }
    };

    if (token && communityId) {
      fetchMessages();
    }

    return () => {
      cancelled = true;
    };
  }, [communityId, selectedMemberId, token]);

  useEffect(() => {
    const fetchMembers = async () => {
      try {
        const response = await api.get(`/members/${communityId}`);
        setMembers(response.data.data || []);
      } catch (error) {
        console.error("Could not load members", error);
      }
    };

    if (token && communityId) fetchMembers();
  }, [communityId, token]);

  useEffect(() => {
    if (token) {
      socket.auth = {
        token,
      };
    }

    if (!socket.connected) {
      socket.connect();
    }

    const handleTyping = (data) => {
      const isCurrentChat = selectedMemberId
        ? data.isPrivate &&
          data.communityId === communityId &&
          data.userId === selectedMemberId &&
          data.toUserId === userId
        : !data.isPrivate && data.communityId === communityId;

      if (isCurrentChat) {
        setTypingUser(data.userId);
      }
    };

    const handleStopTyping = (data) => {
      const isCurrentChat = selectedMemberId
        ? data.isPrivate &&
          data.communityId === communityId &&
          data.userId === selectedMemberId &&
          data.toUserId === userId
        : !data.isPrivate && data.communityId === communityId;

      if (isCurrentChat) {
        setTypingUser(null);
      }
    };

    const handleReceiveMessage = (data) => {
      const senderId = data.senderId?._id || data.senderId;
      const receiverId = data.receiverId?._id || data.receiverId;

      const isCurrentChat = selectedMemberId
        ? data.isPrivate &&
          (senderId === selectedMemberId || receiverId === selectedMemberId)
        : !data.isPrivate;

      if (isCurrentChat) {
        setMessages((previous) => {
          if (previous.some((message) => message._id === data._id)) {
            return previous;
          }

          return [...previous, data];
        });
      }
    };

    const handleOnlineList = (userIds) => {
      setOnlineUserIds(new Set(userIds));
    };

    const handleUserOnline = (data) => {
      setOnlineUserIds((prev) => {
        const next = new Set(prev);
        next.add(data.userId);
        return next;
      });
    };

    const handleUserOffline = (data) => {
      setOnlineUserIds((prev) => {
        const next = new Set(prev);
        next.delete(data.userId);
        return next;
      });
    };

    socket.on("typing", handleTyping);
    socket.on("stop_typing", handleStopTyping);
    socket.on("receive_message", handleReceiveMessage);
    socket.on("online_users_list", handleOnlineList);
    socket.on("user_online", handleUserOnline);
    socket.on("user_offline", handleUserOffline);

    return () => {
      clearTimeout(typingTimerRef.current);
      socket.off("typing", handleTyping);
      socket.off("stop_typing", handleStopTyping);
      socket.off("receive_message", handleReceiveMessage);
      socket.off("online_users_list", handleOnlineList);
      socket.off("user_online", handleUserOnline);
      socket.off("user_offline", handleUserOffline);
    };
  }, [selectedMemberId, communityId, userId, token]);

  const selectedMember = useMemo(
    () => members.find((member) => member._id === selectedMemberId),
    [members, selectedMemberId],
  );

  const activeChatName = selectedMember?.name || "Community Chat";

  const selectChat = (memberId) => {
    setSelectedMemberId(memberId);
    setMobileView("chat");

    if (memberId) {
      sessionStorage.setItem(`shecircle_chat_${communityId}`, memberId);
    } else {
      sessionStorage.removeItem(`shecircle_chat_${communityId}`);
    }
  };

  const sendMessage = () => {
    const message = input.trim();
    if (!message) return;

    clearTimeout(typingTimerRef.current);

    socket.emit("stop_typing", {
      isPrivate: Boolean(selectedMemberId),
      toUserId: selectedMemberId,
      communityId,
    });

    socket.emit("send_message", {
      message,
      isPrivate: Boolean(selectedMemberId),
      toUserId: selectedMemberId,
      communityId,
    });

    setInput("");
  };

  const postAnnouncement = async () => {
    const message = input.trim();
    if (!message) return;

    try {
      await api.post(`/chat/announcement/${communityId}`, { message });
      setInput("");
    } catch (error) {
      console.error("Could not post announcement", error);
    }
  };

  const visibleMembers = members.filter((member) => {
    const matchesSearch = member.name
      ?.toLowerCase()
      .includes(search.toLowerCase());
    return member._id !== userId && matchesSearch;
  });

  const announcements = messages.filter((message) => message.isAnnouncement);
  const regularMessages = messages.filter((message) => !message.isAnnouncement);

  return (
    <main className="min-w-0 h-[calc(100vh-7rem)] bg-[#F3F6F1] p-3 sm:p-5">
      <div className="mx-auto grid grid-cols-[minmax(0,1fr)] h-[calc(100vh-9.5rem)] max-w-7xl overflow-hidden rounded-2xl border border-[#C9D6CD] bg-white shadow-sm md:grid-cols-[18rem_minmax(0,1fr)]">
        <aside
          className={`${mobileView === "chat" ? "hidden md:flex" : "flex"} min-h-0 flex-col border-r border-[#C9D6CD]`}
        >
          <div className="border-b border-[#C9D6CD] p-4">
            <h1 className="text-xl font-semibold text-[#1A2421]">Messages</h1>

            <div className="relative mt-4">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#1F4B43]/50" />
              <input
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search chats..."
                className="w-full rounded-lg border border-[#C9D6CD] bg-[#F3F6F1]/70 py-2 pl-9 pr-3 text-sm outline-none focus:border-[#1F4B43]"
              />
            </div>
          </div>

          <div className="flex-1 overflow-y-auto p-2">
            <button
              onClick={() => selectChat(null)}
              className={`mb-1 flex w-full items-center gap-3 rounded-xl p-3 text-left ${
                !selectedMemberId
                  ? "bg-[#1F4B43]/10 ring-1 ring-[#1F4B43]/25"
                  : "hover:bg-[#F3F6F1]"
              }`}
            >
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#1F4B43] text-white">
                <Users className="h-5 w-5" />
              </div>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-semibold text-[#1A2421]">
                  Community Chat
                </p>
                <p className="truncate text-xs text-[#1A2421]/55">
                  Share updates with everyone
                </p>
              </div>
            </button>

            {visibleMembers.map((member) => (
              <button
                key={member._id}
                onClick={() => selectChat(member._id)}
                className={`mb-1 flex w-full items-center gap-3 rounded-xl p-3 text-left ${
                  selectedMemberId === member._id
                    ? "bg-[#1F4B43]/10 ring-1 ring-[#1F4B43]/25"
                    : "hover:bg-[#F3F6F1]"
                }`}
              >
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#1F4B43]/10 text-xs font-semibold text-[#1F4B43]">
                  {member.name?.slice(0, 2).toUpperCase()}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium text-[#1A2421]">
                    {member.name}
                  </p>
                  <p className="truncate text-xs text-[#1A2421]/55">
                    Start a private conversation
                  </p>
                </div>
              </button>
            ))}
          </div>
        </aside>

        <section
          className={`${mobileView === "list" ? "hidden md:flex" : "flex"} min-h-0 flex-col bg-[#F3F6F1]/35`}
        >
          <header
            onClick={() => setIsInfoPanelOpen(true)}
            className="flex cursor-pointer items-center gap-3 border-b border-[#C9D6CD] bg-white px-4 py-3"
          >
            <button
              onClick={(event) => {
                event.stopPropagation();
                setMobileView("list");
              }}
              className="rounded-lg p-1.5 text-[#1F4B43] md:hidden"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>

            {selectedMember ? (
              <div className="relative">
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#1F4B43]/10 text-xs font-semibold text-[#1F4B43]">
                  {selectedMember.name?.slice(0, 2).toUpperCase() || "?"}
                </div>
                {onlineUserIds.has(selectedMember._id) && (
                  <span className="absolute bottom-0 right-0 h-2.5 w-2.5 rounded-full border-2 border-white bg-green-500" />
                )}
              </div>
            ) : (
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#1F4B43] text-white">
                <Users className="h-5 w-5" />
              </div>
            )}

            <div className="min-w-0 flex-1">
              <h2 className="truncate text-sm font-semibold text-[#1A2421]">
                {activeChatName}
              </h2>
              <p className="text-xs text-[#1A2421]/55">
                {selectedMember
                  ? onlineUserIds.has(selectedMember._id)
                    ? "Online"
                    : "Offline"
                  : "Community space"}
              </p>
            </div>

            <div className="flex items-center text-[#1F4B43]">
              <button
                onClick={(event) => event.stopPropagation()}
                className="rounded-lg p-2"
                title="Voice call coming soon"
              >
                <Phone className="h-4 w-4" />
              </button>
              <button
                onClick={(event) => event.stopPropagation()}
                className="rounded-lg p-2"
                title="Video call coming soon"
              >
                <Video className="h-4 w-4" />
              </button>
            </div>
          </header>

          <div className="flex-1 overflow-y-auto p-4 sm:p-6">
            {!selectedMemberId && announcements.length > 0 && (
              <div className="mb-5 rounded-xl border border-[#E8A33D]/50 bg-[#E8A33D]/10 p-3">
                <p className="mb-2 flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-[#9A661A]">
                  <Megaphone className="h-4 w-4" />
                  Announcements
                </p>
                {announcements.map((message) => (
                  <p key={message._id} className="py-1 text-sm text-[#1A2421]">
                    <span className="font-semibold">
                      {message.senderId?.name}:{" "}
                    </span>
                    {message.message}
                  </p>
                ))}
              </div>
            )}

            {regularMessages.map((message) => {
              const senderId = message.senderId?._id || message.senderId;
              const isMyMessage = senderId === userId;

              return (
                <div
                  key={message._id}
                  className={`mb-4 flex gap-2 ${isMyMessage ? "justify-end" : "justify-start"}`}
                >
                  {!isMyMessage && (
                    <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#1F4B43]/10 text-[10px] font-semibold text-[#1F4B43]">
                      {message.senderId?.name?.slice(0, 2).toUpperCase() || "?"}
                    </div>
                  )}

                  <div className="min-w-0 max-w-[75%]">
                    <p
                      className={`min-w-0 break-all [overflow-wrap:anywhere] rounded-2xl px-4 py-2.5 text-sm leading-5 ${
                        isMyMessage
                          ? "rounded-br-md bg-[#1F4B43] text-white"
                          : "rounded-bl-md border border-[#C9D6CD] bg-white text-[#1A2421]"
                      }`}
                    >
                      {message.message}
                    </p>
                    <p
                      className={`mt-1 text-[10px] text-[#1A2421]/45 ${isMyMessage ? "text-right" : ""}`}
                    >
                      {new Date(message.createdAt).toLocaleTimeString("en-IN", {
                        hour: "numeric",
                        minute: "2-digit",
                      })}
                    </p>
                    <div ref={messagesEndRef} />
                  </div>
                </div>
              );
            })}

            {typingUser && (
              <p className="mt-2 text-xs italic text-[#1A2421]/55">
                {selectedMember?.name || "Someone"} is typing...
              </p>
            )}
          </div>

          <div className="border-t border-[#C9D6CD] bg-white p-3 sm:p-4">
            <div className="flex items-center gap-1 rounded-2xl border border-[#C9D6CD] bg-[#F3F6F1]/60 px-2 py-1.5">
              <button
                className="rounded-lg p-2 text-[#1F4B43]/65"
                title="Attachments coming soon"
              >
                <Paperclip className="h-4 w-4" />
              </button>

              <input
                value={input}
                onChange={(event) => {
                  const value = event.target.value;

                  setInput(value);

                  clearTimeout(typingTimerRef.current);

                  if (!value.trim()) {
                    socket.emit("stop_typing", {
                      isPrivate: Boolean(selectedMemberId),
                      toUserId: selectedMemberId,
                      communityId,
                    });

                    return;
                  }

                  socket.emit("typing", {
                    isPrivate: Boolean(selectedMemberId),
                    toUserId: selectedMemberId,
                    communityId,
                  });

                  typingTimerRef.current = setTimeout(() => {
                    socket.emit("stop_typing", {
                      isPrivate: Boolean(selectedMemberId),
                      toUserId: selectedMemberId,
                      communityId,
                    });
                  }, 1000);
                }}
                onKeyDown={(event) => {
                  if (event.key === "Enter") sendMessage();
                }}
                placeholder={`Message ${activeChatName}...`}
                className="min-w-0 flex-1 bg-transparent px-2 py-2 text-sm text-[#1A2421] outline-none placeholder:text-[#1A2421]/40"
              />

              {!selectedMemberId && communityRole === "admin" && (
                <button
                  onClick={postAnnouncement}
                  aria-label="Announce"
                  title="Announce"
                  className="shrink-0 rounded-lg bg-[#E8A33D] p-2.5 text-white sm:px-3 sm:py-2"
                >
                  <Megaphone className="h-4 w-4 sm:hidden" />
                  <span className="hidden text-xs font-semibold sm:inline">
                    Announce
                  </span>
                </button>
              )}

              <button
                onClick={sendMessage}
                className="rounded-xl bg-[#1F4B43] p-2.5 text-white"
              >
                <Send className="h-4 w-4" />
              </button>
            </div>
          </div>
        </section>

        {isInfoPanelOpen && (
          <div
            onClick={() => setIsInfoPanelOpen(false)}
            className="fixed inset-0 z-10 bg-black/30"
          >
            <aside
              onClick={(event) => event.stopPropagation()}
              className="ml-auto flex h-full w-80 flex-col bg-white"
            >
              <div className="flex items-center justify-between border-b border-[#C9D6CD] p-4">
                <h2 className="text-sm font-semibold text-[#1A2421]">
                  Conversation info
                </h2>
                <button onClick={() => setIsInfoPanelOpen(false)}>
                  <X className="h-4 w-4 text-[#1A2421]/60" />
                </button>
              </div>

              <div className="border-b border-[#C9D6CD] p-5 text-center">
                {selectedMember ? (
                  <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-[#1F4B43]/10 text-lg font-semibold text-[#1F4B43]">
                    {selectedMember.name?.slice(0, 2).toUpperCase() || "?"}
                  </div>
                ) : (
                  <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-[#1F4B43] text-white">
                    <Users className="h-7 w-7" />
                  </div>
                )}

                <h2 className="mt-3 text-sm font-semibold text-[#1A2421]">
                  {activeChatName}
                </h2>
                <p className="mt-1 text-xs text-[#1A2421]/55">
                  {selectedMember
                    ? `Private chat in ${community?.name || "your community"}`
                    : `${community?.area || "Community"} · ${members.length} members`}
                </p>
              </div>

              <div className="space-y-5 overflow-y-auto p-5">
                <div>
                  <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-[#1A2421]/45">
                    Description
                  </p>
                  <p className="text-xs leading-5 text-[#1A2421]/65">
                    {selectedMember
                      ? `A private conversation within ${community?.name || "your community"}.`
                      : community?.description || "No description added yet."}
                  </p>
                  {!selectedMember && (
                    <div className="mt-4">
                      <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-[#1A2421]/45">
                        Members ({members.length})
                      </p>
                      <div className="space-y-2">
                        {members.map((member) => {
                          const isAdmin = member._id === community?.adminId;
                          const isMe = member._id === userId;

                          return (
                            <button
                              key={member._id}
                              disabled={isMe}
                              onClick={() => {
                                selectChat(member._id);
                                setIsInfoPanelOpen(false);
                              }}
                              className={`flex w-full items-center gap-3 rounded-lg p-2 text-left ${
                                isMe ? "cursor-default" : "hover:bg-[#F3F6F1]"
                              }`}
                            >
                              <div className="flex h-8 w-8 items-center justify-center rounded-full bg-[#1F4B43]/10 text-xs font-semibold text-[#1F4B43]">
                                {member.name?.slice(0, 2).toUpperCase() || "?"}
                              </div>
                              <p className="flex-1 text-sm text-[#1A2421]">
                                {member.name}
                                {isMe && (
                                  <span className="text-[#1A2421]/45">
                                    (You)
                                  </span>
                                )}
                              </p>
                              {isAdmin && (
                                <span className="rounded-full bg-[#E8A33D]/15 px-2 py-0.5 text-[10px] font-semibold text-[#9A661A]">
                                  Admin
                                </span>
                              )}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </aside>
          </div>
        )}
      </div>
    </main>
  );
}
export default Chat;
