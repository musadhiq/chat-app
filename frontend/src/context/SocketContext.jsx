import { createContext, useContext, useEffect, useRef, useState } from "react";
import { io } from "socket.io-client";
import { useAuth } from "./AuthContext";
import { useChat } from "./ChatContext";
import toast from "react-hot-toast";

const SocketContext = createContext(null);
export const useSocket = () => useContext(SocketContext);

export const SocketProvider = ({ children }) => {
  const { token } = useAuth();
  const { selectedUser } = useChat();
  const socketRef = useRef(null);
  const [socket, setSocket] = useState(null);

  useEffect(() => {
    if (!token) return;

    if (!socketRef.current) {
      console.info("🔌 Initializing socket...");
      const s = io(import.meta.env.VITE_API_BASE_URL || "http://localhost:5000", {
        auth: { token },
      });
      socketRef.current = s;
      setSocket(s);

      return () => {
        console.info("❌ Disconnecting socket...");
        s.disconnect();
        socketRef.current = null;
        setSocket(null);
      };
    }
  }, [token]);

  useEffect(() => {
    const s = socketRef.current;
    if (!s) return;

    const handleMessage = (msg) => {
      if (msg.senderId === selectedUser?.id) return;
      toast(`📧 New message from ${msg.senderName || "Unknown"} : ${msg.content}`);
    };

    s.on("receive_message", handleMessage);
    return () => s.off("receive_message", handleMessage);
  }, [selectedUser]);

  return (
    <SocketContext.Provider value={socket}>
      {children}
    </SocketContext.Provider>
  );
};
