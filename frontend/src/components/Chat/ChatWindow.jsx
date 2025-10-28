import { useEffect, useRef, useState } from "react";
import MessageBubble from "./MessageBubble";
import { useSocket } from "../../context/SocketContext";
import apiClient from "../../api/apiClient";
import { useAuth } from "../../context/AuthContext";
import { Send, MessageCircle } from "lucide-react";
import { useChat } from "../../context/ChatContext";

const ChatWindow = () => {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const socket = useSocket();
  const messagesEndRef = useRef();
  const inputRef = useRef();
  const { user: currentUser } = useAuth();
  const { selectedUser } = useChat();

  useEffect(() => {
    socket?.emit("join", currentUser.id);
  }, [socket, currentUser.id]);

  useEffect(() => {
    setMessages([]);
    if (!selectedUser) return;

    setIsLoading(true);
    apiClient
      .get(`/api/chat/history/${selectedUser.id}`)
      .then((res) => {
        setMessages(res.data);
        setIsLoading(false);
      })
      .catch(() => setIsLoading(false));

    const handleReceiveMessage = (msg) => {
      if (msg.senderId === selectedUser.id) {
        setMessages((prev) => [...prev, msg]);
        setIsTyping(false);
      }
    };

    const handleTyping = (data) => {
      if (data.senderId === selectedUser.id && !isTyping) {
        setIsTyping(true);
        setTimeout(() => setIsTyping(false), 3000);
      }
    };

    socket.on("receive_message", handleReceiveMessage);
    socket.on("is_typing", handleTyping);

    return () => {
      socket.off("receive_message", handleReceiveMessage);
      socket.off("is_typing", handleTyping);
    };
  }, [selectedUser, socket]);

  const sendMessage = () => {
    if (!input.trim()) return;
    const msg = {
      receiverId: selectedUser.id,
      senderName: currentUser.username,
      content: input,
      senderId: currentUser.id,
      timestamp: new Date().toISOString(),
    };
    socket.emit("send_message", msg);
    setMessages((prev) => [...prev, msg]);
    setInput("");
    inputRef.current?.focus();
  };

  const handleInputChange = (e) => {
    setInput(e.target.value);
    socket.emit("is_typing", {
      receiverId: selectedUser.id,
      senderId: currentUser.id,
    });
  };

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  if (!selectedUser) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center bg-linear-to-br from-gray-900 via-gray-800 to-gray-900">
        <div className="text-center space-y-4">
          <div className="w-24 h-24 mx-auto bg-gray-800 rounded-full flex items-center justify-center">
            <MessageCircle className="w-12 h-12 text-gray-600" />
          </div>
          <div>
            <h3 className="text-xl font-semibold text-white mb-2">
              Welcome to Chat
            </h3>
            <p className="text-gray-400">
              Select a conversation to start messaging
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col flex-1 bg-gray-900">
      <div className="bg-gray-800 border-b border-gray-700 px-6 py-4 flex items-center justify-between shadow-lg">
        <div className="flex items-center space-x-3">
          <div className="relative">
            <div className="w-10 h-10 rounded-full bg-linear-to-br from-blue-500 to-purple-600 flex items-center justify-center text-white font-semibold">
              {selectedUser.username?.charAt(0).toUpperCase()}
            </div>
          </div>
          <div>
            <h2 className="text-white font-semibold">
              {selectedUser.username}
            </h2>
          </div>
        </div>
      </div>

      {/* Messages Container */}
      <div className="flex-1 overflow-y-auto p-6 space-y-4 bg-linear-to-b from-gray-900 to-gray-800 custom-scrollbar">
        {isLoading ? (
          <div className="flex items-center justify-center h-full">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500" />
          </div>
        ) : (
          <>
            {messages.map((msg, i) => (
              <MessageBubble
                key={i}
                message={msg}
                isOwn={msg.senderId === currentUser.id}
              />
            ))}
            {isTyping && (
              <div className="flex items-center space-x-2 text-gray-400 text-sm">
                <div className="flex space-x-1">
                  <div
                    className="w-2 h-2 bg-gray-500 rounded-full animate-bounce"
                    style={{ animationDelay: "0ms" }}
                  />
                  <div
                    className="w-2 h-2 bg-gray-500 rounded-full animate-bounce"
                    style={{ animationDelay: "150ms" }}
                  />
                  <div
                    className="w-2 h-2 bg-gray-500 rounded-full animate-bounce"
                    style={{ animationDelay: "300ms" }}
                  />
                </div>
                <span>{selectedUser.username} is typing...</span>
              </div>
            )}
            <div ref={messagesEndRef} />
          </>
        )}
      </div>

      {/* Input Area */}
      <div className="bg-gray-800 border-t border-gray-700 p-4">
        <div className="flex items-end space-x-3">
          <div className="flex-1 bg-gray-700 rounded-2xl px-4 py-2 focus-within:ring-2 focus-within:ring-blue-500 transition-all">
            <input
              ref={inputRef}
              type="text"
              value={input}
              onChange={handleInputChange}
              onKeyDown={(e) =>
                e.key === "Enter" && !e.shiftKey && sendMessage()
              }
              placeholder="Type a message..."
              className="w-full bg-transparent text-white outline-none placeholder-gray-400"
              aria-label="Message input"
            />
          </div>
          <button
            onClick={sendMessage}
            disabled={!input.trim()}
            className="bg-blue-600 hover:bg-blue-700 disabled:bg-gray-700 disabled:cursor-not-allowed text-white p-3 rounded-full transition-all transform hover:scale-105 active:scale-95"
            aria-label="Send message"
          >
            <Send className="w-5 h-5" />
          </button>
        </div>
      </div>
    </div>
  );
};

export default ChatWindow;
