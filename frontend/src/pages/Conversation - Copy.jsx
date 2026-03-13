import httpRequest from "@/utils/httpRequest";
import React, { useEffect, useLayoutEffect, useRef, useState } from "react";
import { Link, useParams } from "react-router";
import socketClient from "@/lib/socketClient";
import { ArrowDown, Hash, Send, User } from "lucide-react";
import ChatSidebar from "./components/ChatSidebar";
import ChatHeader from "./components/ChatHeader";
import MessageItem from "./components/MessageItem";
import MessageInput from "./components/MessageInput";

function Conversation() {
    // State quản lý tin nhắn
    const { id: activeId } = useParams();
    const [content, setContent] = useState("");
    const [messages, setMessages] = useState([]);
    const [conversations, setConversations] = useState([]);
    const [currentUser, setCurrentUser] = useState(null);
    const [hasMore, setHasMore] = useState(true);
    const [unreadCount, setUnreadCount] = useState(0);
    const [isLoadingOlder, setIsLoadingOlder] = useState(false);

    const scrollRef = useRef(null);
    const lastScrollHeight = useRef(0);

    /* Lấy thông tin User đang đăng nhập  */
    // Biết ai là người gửi tin nhắn
    useEffect(() => {
        const fetchMe = async () => {
            try {
                const res = await httpRequest.get("/auth/me");
                setCurrentUser(res.data); // { id: 1, email: vietnm.oes@gmail.com" }
            } catch (err) {
                console.error("Lỗi lấy thông tin cá nhân", err);
            }
        };
        fetchMe();
    }, []);

    /* Lấy danh sách Sidebar */
    const fetchSidebar = async () => {
        const res = await httpRequest.get("/conversations");
        setConversations(res.data);
    };

    /* Realtime cập nhật Sidebar cho tất cả phòng */
    useEffect(() => {
        fetchSidebar(); // Lần đầu load sidebar
        const channels = [];

        conversations.forEach((conv) => {
            // Subscribe vào từng conversation một
            const ch = socketClient.subscribe(`conversation-${conv.id}`);

            // Khi có tin mới → fetch lại sidebar để cập nhật lastMessage
            ch.bind("created", () => {
                fetchSidebar();
            });
            channels.push(ch);
        });

        return () => channels.forEach((c) => c.unsubscribe());
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [conversations.length]);

    /* Lấy tin nhắn  */
    const fetchMessages = async (isLoadMore = false) => {
        // Nếu là load thêm → lấy id của tin nhắn CŨ NHẤT đang có
        // để báo BE: "cho tôi các tin có id < before"
        const before =
            isLoadMore && messages.length > 0
                ? messages[0].id // tin đầu tiên = tin cũ nhất
                : null; // null = lần đầu load, không cần before

        // Hiện "Đang tải tin cũ..."
        if (isLoadMore) setIsLoadingOlder(true);

        const res = await httpRequest.get(
            `/conversations/${activeId}/messages`,
            {
                params: { limit: 20, before },
            },
        );

        // Giữ vị trí cuộn và hiển thị tin nhắn
        if (isLoadMore) {
            lastScrollHeight.current = scrollRef.current.scrollHeight;
            setMessages((prev) => [...res.data.messages, ...prev]);
        } else {
            // Lần đầu load: set thẳng, không cần giữ scroll
            // setTimeout 100ms: chờ DOM render xong rồi mới scroll
            setMessages(res.data.messages);
            setTimeout(() => scrollToBottom(true), 100);
        }

        // hasMore = true nghĩa là BE còn tin cũ hơn nữa
        // hasMore = false → ẩn nút "load thêm"
        setHasMore(res.data.hasMore);
        setIsLoadingOlder(false);
    };

    /* Khi đổi Conversation */
    useEffect(() => {
        // BƯỚC 1: Reset state của conversation cũ
        setMessages([]); // xóa tin nhắn cũ, tránh hiển thị tin của conversation trước
        setHasMore(true); // reset về true vì conversation mới chưa biết còn tin cũ không

        // BƯỚC 2: Load tin nhắn của conversation mới
        if (activeId) fetchMessages();

        // BƯỚC 3: Subscribe channel realtime của conversation mới
        const channel = socketClient.subscribe(`conversation-${activeId}`);
        channel.bind("created", (msg) => {
            setMessages((prev) => [...prev, msg]); // thêm tin mới vào cuối danh sách
            handleNewMessageIncoming(); // kiểm tra có cần scroll xuống không
        });

        return () => channel.unsubscribe();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [activeId]);

    /* Logic giữ vị trí scroll */
    useLayoutEffect(() => {
        if (lastScrollHeight.current && scrollRef.current) {
            const delta =
                scrollRef.current.scrollHeight - lastScrollHeight.current;
            scrollRef.current.scrollTop = delta;
            lastScrollHeight.current = 0;
        }
    }, [messages]);

    /* Scroll xuống cuối */
    const scrollToBottom = (force = false) => {
        if (!scrollRef.current) return;
        const { scrollHeight, clientHeight, scrollTop } = scrollRef.current;
        const isNearBottom = scrollHeight - scrollTop - clientHeight <= 100;

        if (force || isNearBottom) {
            scrollRef.current.scrollTo({
                top: scrollHeight,
                behavior: "smooth",
            });
            setUnreadCount(0);
        }
    };

    /* Tin nhắn mới khi user đang đọc tin cũ */
    const handleNewMessageIncoming = () => {
        if (!scrollRef.current) return;
        const { scrollHeight, clientHeight, scrollTop } = scrollRef.current;
        const isNearBottom = scrollHeight - scrollTop - clientHeight <= 100;

        if (isNearBottom) {
            scrollToBottom();
        } else {
            setUnreadCount((prev) => prev + 1);
        }
    };

    /* Xử lý cuộn */
    const handleScroll = (e) => {
        if (e.target.scrollTop === 0 && hasMore && !isLoadingOlder) {
            fetchMessages(true);
        }
    };

    /* Gửi tin nhắn */
    const handleSend = async (e) => {
        e.preventDefault();
        if (!content.trim()) return;
        await httpRequest.post(`/conversations/${activeId}/messages`, {
            content,
        });
        setContent("");
        scrollToBottom(true);
    };

    /* Tìm người nhận trong DM */
    const currentConv = conversations.find((c) => c.id == activeId);
    const recipient =
        currentConv?.type === "direct"
            ? currentConv.participants.find((p) => p.id !== currentUser?.id)
            : null;

    return (
        <div className="font-display flex h-screen w-full overflow-hidden bg-slate-50">
            {/* Sidebar danh sách hội thoại */}
            <ChatSidebar
                conversations={conversations}
                activeId={activeId}
                currentUser={currentUser}
            />

            {/* Vùng nội dung Chat */}
            <main className="flex flex-1 flex-col bg-slate-50">
                {/* Header hiển thị người đang chat cùng */}
                <ChatHeader recipient={recipient} conversation={currentConv} />

                {/* Vùng tin nhắn */}
                <div className="relative flex-1 overflow-hidden">
                    {/* Thông báo tin mới */}
                    {unreadCount > 0 && (
                        <button
                            onClick={() => scrollToBottom(true)}
                            className="absolute bottom-6 left-1/2 z-30 flex -translate-x-1/2 items-center gap-2 rounded-full bg-blue-600 px-4 py-2 text-xs font-bold text-white shadow-xl hover:bg-blue-700"
                        >
                            <ArrowDown size={18} /> {unreadCount} tin nhắn mới
                        </button>
                    )}

                    {/* Danh sách tin nhắn */}
                    <div
                        ref={scrollRef}
                        onScroll={handleScroll}
                        className="scrollbar-hide flex h-full flex-col gap-6 overflow-y-auto p-6"
                    >
                        {isLoadingOlder && (
                            <div className="flex justify-center text-[11px] text-slate-400 italic">
                                Loading older messages...
                            </div>
                        )}

                        <div className="my-4 flex justify-center">
                            <span className="rounded-full bg-slate-200/50 px-3 py-1 text-[10px] font-bold tracking-wider text-slate-500 uppercase">
                                Today
                            </span>
                        </div>

                        {messages.map((m) => (
                            <MessageItem
                                key={m.id}
                                message={m}
                                isMe={m.sender.id === currentUser?.id}
                            />
                        ))}
                    </div>
                </div>

                {/* Ô nhập tin nhắn */}
                <MessageInput
                    content={content}
                    setContent={setContent}
                    handleSend={handleSend}
                />
            </main>
        </div>
    );
}

export default Conversation;
