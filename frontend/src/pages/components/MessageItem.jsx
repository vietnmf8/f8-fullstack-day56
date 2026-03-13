/* eslint-disable react/prop-types */
import React from "react";
import { CheckCheck } from "lucide-react";
import { clsx } from "clsx";

/**
 * Hiển thị từng bong bóng tin nhắn
 * @param {Object} message - Dữ liệu tin nhắn
 * @param {Boolean} isMe - Tin nhắn này có phải của người đang đăng nhập không?
 */
function MessageItem({ message, isMe }) {
    return (
        <div className={clsx(
            "flex gap-3 max-w-[80%]",
            isMe ? "flex-row-reverse self-end" : "self-start"
        )}>
            {/* Avatar nhỏ cho người nhận */}
            {!isMe && (
                <div className="flex h-8 w-8 shrink-0 self-end items-center justify-center rounded-full bg-slate-200 text-[10px] font-bold text-slate-500">
                    {message.sender?.email?.[0].toUpperCase()}
                </div>
            )}

            <div className={clsx("flex flex-col gap-1", isMe ? "items-end" : "items-start")}>
                {/* Tên người gửi (Nếu là chat nhóm và không phải mình) */}
                {!isMe && (
                    <span className="px-1 text-[10px] font-semibold text-slate-400">
                        {message.sender?.name || message.sender?.email}
                    </span>
                )}

                {/* Bong bóng nội dung */}
                <div className={clsx(
                    "p-4 shadow-sm text-sm leading-relaxed",
                    isMe 
                        ? "bg-blue-600 text-white rounded-2xl rounded-br-none" 
                        : "bg-white text-slate-800 border border-slate-100 rounded-2xl rounded-bl-none"
                )}>
                    {message.content}
                </div>

                {/* Thời gian và Trạng thái */}
                <div className="flex items-center gap-1 px-1">
                    <span className="text-[10px] text-slate-400">
                        {new Date(message.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </span>
                    {isMe && <CheckCheck size={14} className="text-blue-500" />}
                </div>
            </div>
        </div>
    );
}

export default MessageItem;