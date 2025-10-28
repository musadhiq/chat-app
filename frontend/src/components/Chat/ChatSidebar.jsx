import { useEffect, useState } from "react";
import apiClient from "../../api/apiClient";
import { useChat } from "../../context/ChatContext";

const ChatSidebar = () => {
  const [users, setUsers] = useState([]);
   const { selectedUser, setSelectedUser } = useChat();

  useEffect(() => {
    apiClient.get("/api/chat/users").then((res) => {
      setUsers(res.data);
    });
  }, []);

  const formatLastSeen = (timestamp) => {
    if (!timestamp) return "";
    const date = new Date(timestamp);
    const now = new Date();
    const diff = now - date;
    const minutes = Math.floor(diff / 60000);

    if (minutes < 1) return "Just now";
    if (minutes < 60) return `${minutes}m ago`;
    if (minutes < 1440) return `${Math.floor(minutes / 60)}h ago`;
    return date.toLocaleDateString();
  };

  return (
    <div className="w-80 bg-gray-800 border-r border-gray-700 flex flex-col">
      <div className="p-4 border-b border-gray-700">
        <div className="flex items-center justify-between mb-4">
          <h1 className="text-xl font-bold text-white">Messages</h1>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto">
        {users.length === 0 ? (
          <div className="p-4 text-center text-gray-400">
            No users available
          </div>
        ) : (
          users.map((user) => (
            <div
              key={user.id}
              onClick={() => setSelectedUser(user)}
              className={`p-4 cursor-pointer hover:bg-gray-700 transition-colors border-l-4 ${
                selectedUser?.id === user.id
                  ? "bg-gray-700 border-blue-500"
                  : "border-transparent"
              }`}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => e.key === "Enter" && setSelectedUser(user)}
            >
              <div className="flex items-center space-x-3">
                <div className="relative shrink-0">
                  <div className="w-12 h-12 rounded-full bg-linear-to-br from-blue-500 to-purple-600 flex items-center justify-center text-white font-semibold text-lg">
                    {user.username?.charAt(0).toUpperCase()}
                  </div>
                  {user.isOnline && (
                    <span className="absolute bottom-0 right-0 w-3 h-3 bg-green-500 border-2 border-gray-800 rounded-full" />
                  )}
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between mb-1">
                    <h3 className="text-white font-medium truncate">
                      {user.username}
                    </h3>
                    {user.lastMessage?.createdAt && (
                      <span className="text-xs text-gray-400">
                        {formatLastSeen(user.lastMessage.createdAt)}
                      </span>
                    )}
                  </div>
                  <div className="flex items-center justify-between">
                    <p className="text-sm text-gray-400 truncate">
                      {user.lastMessage?.content || "No messages yet"}
                    </p>
                    {user.unreadCount > 0 && (
                      <span className="bg-blue-600 text-white text-xs font-bold px-2 py-1 rounded-full ml-2">
                        {user.unreadCount}
                      </span>
                    )}
                  </div>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default ChatSidebar;
