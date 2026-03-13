/* eslint-disable react/prop-types */
import React from "react";
import { Send, PlusCircle, Smile, Mic } from "lucide-react";

/**
 * Ô nhập tin nhắn phía dưới cùng
 */
function MessageInput({ content, setContent, handleSend }) {
    return (
        <footer className="border-t border-slate-200 bg-white p-6">
            <form
                onSubmit={handleSend}
                className="mx-auto flex max-w-5xl items-end gap-3 rounded-2xl border border-slate-200 bg-slate-50 p-2 shadow-sm transition-all focus-within:border-blue-300 focus-within:ring-1 focus-within:ring-blue-100"
            >
                <div className="flex items-center">
                    <button
                        type="button"
                        className="p-2 text-slate-400 transition-colors hover:text-blue-600"
                    >
                        <PlusCircle size={22} />
                    </button>
                    <button
                        type="button"
                        className="p-2 text-slate-400 transition-colors hover:text-blue-600"
                    >
                        <Smile size={22} />
                    </button>
                </div>

                <div className="flex-1">
                    <textarea
                        rows="1"
                        value={content}
                        onChange={(e) => setContent(e.target.value)}
                        placeholder="Type a message..."
                        className="w-full resize-none border-none bg-transparent px-1 py-2 text-sm placeholder:text-slate-400 focus:ring-0 focus:outline-none"
                        onKeyDown={(e) => {
                            if (e.key === "Enter" && !e.shiftKey) {
                                e.preventDefault();
                                handleSend(e);
                            }
                        }}
                    />
                </div>

                <div className="flex items-center gap-1">
                    <button
                        type="button"
                        className="p-2 text-slate-400 transition-colors hover:text-blue-600"
                    >
                        <Mic size={22} />
                    </button>
                    <button
                        type="submit"
                        disabled={!content.trim()}
                        className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-600 text-white shadow-lg shadow-blue-200 transition-all hover:bg-blue-700 disabled:bg-slate-300 disabled:shadow-none"
                    >
                        <Send size={18} />
                    </button>
                </div>
            </form>
        </footer>
    );
}

export default MessageInput;
