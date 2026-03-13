/* eslint-disable react/prop-types */
import React from "react";
import { Link } from "react-router";
import { Search, Edit, Hash, User } from "lucide-react";
import { cn } from "@/lib/utils";


/**
 * Component hiển thị danh sách hội thoại bên trái
 * @param {Array} conversations - Danh sách hội thoại từ API
 * @param {String} activeId - ID của hội thoại đang được chọn
 * @param {Object} currentUser - Thông tin người dùng hiện tại
 */
function ChatSidebar({ conversations, activeId, currentUser }) {
    return (
        <section className="flex h-full w-80 flex-col border-r border-slate-200 bg-white lg:w-96">
            {/* Header Sidebar */}
            <div className="p-6">
                <div className="mb-6 flex items-center justify-between">
                    <h1 className="text-2xl font-bold tracking-tight text-slate-900">Chats</h1>
                    <button className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-50 text-blue-600 transition-colors hover:bg-blue-100">
                        <Edit size={16} />
                    </button>
                </div>

                {/* Ô tìm kiếm */}
                <div className="relative mb-6">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                    <input
                        type="text"
                        placeholder="Search conversations"
                        className="w-full rounded-xl border-none bg-slate-100 py-2 pl-10 pr-4 text-sm focus:ring-2 focus:ring-blue-500"
                    />
                </div>

                {/* Tabs phân loại (Mockup theo thiết kế) */}
                <div className="flex gap-4 border-b border-slate-100">
                    <button className="border-b-2 border-blue-600 pb-3 text-sm font-semibold text-blue-600">All</button>
                    <button className="pb-3 text-sm font-semibold text-slate-400 hover:text-slate-600">Unread</button>
                    <button className="pb-3 text-sm font-semibold text-slate-400 hover:text-slate-600">Groups</button>
                </div>
            </div>

            {/* Danh sách hội thoại */}
            <div className="flex-1 overflow-y-auto overflow-x-hidden">
                {conversations.map((conv) => {
                    // Tìm người chat cùng trong trường hợp là chat 1-1 (direct)
                    const otherUser =
                        conv.type === "direct"
                            ? conv.participants?.find((p) => p.id !== currentUser?.id)
                            : null;

                    const isActive = activeId == conv.id;

                    return (
                        <Link
                            key={conv.id}
                            to={`/conversations/${conv.id}`}
                            className={cn(
                                "flex cursor-pointer gap-3 px-6 py-4 transition-colors",
                                isActive 
                                    ? "bg-blue-50/50 border-l-4 border-blue-600" 
                                    : "hover:bg-slate-50 border-l-4 border-transparent"
                            )}
                        >
                            {/* Avatar */}
                            <div className="relative shrink-0">
                                <div className={cn(
                                    "flex h-12 w-12 items-center justify-center rounded-full text-white font-bold text-lg shadow-sm",
                                    conv.type === "direct" ? "bg-blue-500" : "bg-slate-200 text-slate-500"
                                )}>
                                    {conv.type === "direct" ? (
                                        otherUser?.email?.[0].toUpperCase() || "?"
                                    ) : (
                                        <Hash size={20} />
                                    )}
                                </div>
                                {/* Online Status Dot (Giả lập) */}
                                <div className="absolute bottom-0 right-0 h-3 w-3 rounded-full border-2 border-white bg-green-500"></div>
                            </div>

                            {/* Thông tin nội dung */}
                            <div className="min-w-0 flex-1">
                                <div className="mb-0.5 flex items-baseline justify-between">
                                    <h3 className={cn(
                                        "truncate font-semibold",
                                        isActive ? "text-blue-600" : "text-slate-900"
                                    )}>
                                        {conv.type === "direct" 
                                            ? (otherUser?.name || otherUser?.email) 
                                            : (conv.name || "Group Chat")}
                                    </h3>
                                    <span className="text-[10px] font-medium text-slate-400 uppercase">
                                        {conv.lastMessage?.created_at ? "Today" : ""}
                                    </span>
                                </div>
                                <p className={cn(
                                    "truncate text-sm",
                                    isActive ? "text-blue-500 font-medium" : "text-slate-500"
                                )}>
                                    {conv.lastMessage?.content || "No messages yet"}
                                </p>
                            </div>
                        </Link>
                    );
                })}
            </div>
        </section>
    );
}

export default ChatSidebar;