import httpRequest from "@/utils/httpRequest";
import React, { useState, useEffect } from "react";
import { useNavigate, useSearchParams, Link } from "react-router";
import { Send, User, Hash } from "lucide-react";
import ChatSidebar from "./components/ChatSidebar";
import ChatHeader from "./components/ChatHeader";
import MessageInput from "./components/MessageInput";

/**
 * Component hiển thị giao diện soạn tin nhắn cho cuộc hội thoại mới (Chưa tồn tại trong DB)
 */
function NewChat() {
    const [conversations, setConversations] = useState([]);
    const [content, setContent] = useState("");

    const [currentUser, setCurrentUser] = useState(null);
    const [targetUser, setTargetUser] = useState(null);

    const navigate = useNavigate();
    const [searchParams] = useSearchParams();

    /* Lấy ra ID đối phương */
    const targetUserId = parseInt(searchParams.get("userId"));

    /* Lấy thông tin bản thân và Sidebar */
    useEffect(() => {
        const initData = async () => {
            try {
                const [meRes, sidebarRes, targetRes] = await Promise.all([
                    httpRequest.get("/auth/me"),
                    httpRequest.get("/conversations"),
                    httpRequest.get(`/users/${targetUserId}`),
                ]);
                setCurrentUser(meRes.data);
                setConversations(sidebarRes.data);
                setTargetUser(targetRes.data);
            } catch (err) {
                console.error("Lỗi khởi tạo dữ liệu", err);
            }
        };
        if (targetUserId) initData();
    }, [targetUserId]);

    /* Logic gửi tin nhắn đầu tiên: Tạo phòng -> Gửi tin -> Chuyển trang */
    const handleSend = async (e) => {
        e.preventDefault();
        if (!content.trim() || !targetUserId) return;

        try {
            // 1. Tìm/tạo cuộc hội thoại
            const convRes = await httpRequest.post("/conversations", {
                type: "direct",
                participant_ids: [targetUserId],
            });
            const conversationId = convRes.data.id;

            // 2. Gửi tin nhắn đầu tiên vào phòng vừa có
            await httpRequest.post(
                `/conversations/${conversationId}/messages`,
                {
                    content,
                    type: "text",
                },
            );

            // 3. Chuyển hướng sang trang hội thoại chính thức
            navigate(`/conversations/${conversationId}`);
        } catch (err) {
            console.error("Lỗi khi bắt đầu cuộc trò chuyện", err);
        }
    };

    return (
        <div className="flex h-screen overflow-hidden bg-gray-50">
            {/* Sidebar  */}
            <ChatSidebar
                conversations={conversations}
                activeId={null}
                currentUser={currentUser}
            />

            {/* Khung Chat Trống */}
            <main className="relative flex flex-1 flex-col bg-gray-100">
                {/* Header người nhận */}
                <ChatHeader recipient={targetUser} />

                {/* Vùng hiển thị tin nhắn  */}
                <div className="flex flex-1 flex-col items-center justify-center p-6 text-center">
                    <div className="mb-6 flex h-24 w-24 items-center justify-center rounded-full bg-blue-50 text-blue-400">
                        <Send size={48} />
                    </div>
                    <h2 className="text-xl font-bold text-slate-900">
                        Say Hello!
                    </h2>
                    <p className="mt-2 max-w-xs text-sm leading-relaxed text-slate-500">
                        Gửi tin nhắn đầu tiên cho <b>{targetUser?.email}</b> để
                        bắt đầu cuộc trò chuyện.
                    </p>
                </div>

                {/* Input gửi tin */}
                <MessageInput
                    content={content}
                    setContent={setContent}
                    handleSend={handleSend}
                />
            </main>
        </div>
    );
}

export default NewChat;
