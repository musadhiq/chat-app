import ChatSidebar from "../components/Chat/ChatSidebar";
import ChatWindow from "../components/Chat/ChatWindow";

function Chat() {
  return (
      <div className="flex h-screen bg-linear-to-br from-gray-900 via-gray-800 to-gray-900 overflow-hidden">
        <ChatSidebar />
        <ChatWindow />
      </div>
  );
}

export default Chat;
