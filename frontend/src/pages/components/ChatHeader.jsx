/* eslint-disable react/prop-types */
import React from "react";
import { User, Phone, Video, Info } from "lucide-react";

/**
 * Header của vùng chat hiển thị thông tin đối phương
 * @param {Object} recipient - Thông tin người nhận (nếu chat 1-1)
 * @param {Object} conversation - Thông tin hội thoại (nếu chat nhóm)
 */
function ChatHeader({ recipient, conversation }) {
    return (
        <header className="flex h-20 shrink-0 items-center justify-between border-b border-slate-200 bg-white px-6">
            <div className="flex items-center gap-4">
                <div className="relative shrink-0">
                    <div className="flex h-12 w-12 items-center justify-center rounded-full bg-blue-100 text-blue-600 shadow-inner">
                        <User size={24} />
                    </div>
                    <div className="absolute bottom-0 right-0 h-3 w-3 rounded-full border-2 border-white bg-green-500"></div>
                </div>
                <div>
                    <h2 className="text-base font-bold text-slate-900">
                        {recipient 
                            ? (recipient.name || recipient.email) 
                            : (conversation?.name || "Loading...")}
                    </h2>
                    <p className="text-xs font-medium text-green-500">Online</p>
                </div>
            </div>

            {/* Các nút chức năng phụ (Mockup) */}
            <div className="flex items-center gap-2">
                <button className="p-2 text-slate-400 hover:text-blue-600 transition-colors">
                    <Phone size={20} />
                </button>
                <button className="p-2 text-slate-400 hover:text-blue-600 transition-colors">
                    <Video size={20} />
                </button>
                <button className="p-2 text-slate-400 hover:text-blue-600 transition-colors">
                    <Info size={20} />
                </button>
            </div>
        </header>
    );
}

export default ChatHeader;