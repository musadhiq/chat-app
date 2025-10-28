import jwt from "jsonwebtoken";
import { prisma } from "../config/prisma.js";

// using map for demo purpose for actual usecases use redis or  pub/sub  with multi socket architecture ... somethig like that
// for demonstrating demo application with minimal setup using online users as in momory Map() here
const onlineUsers = new Map();

export const setupChatSocket = (io) => {
  io.use((socket, next) => {
    const token = socket.handshake.auth?.token;
    if (!token) return next(new Error("Unauthorized"));
    try {
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      socket.data.userId = decoded.userId;
      next();
    } catch (err) {
      next(new Error("Invalid token"));
    }
  });

  io.on("connection", (socket) => {
    const userId = socket.data.userId;

    // cleanup duplicates
    for (const [uid, sid] of onlineUsers.entries()) {
      if (sid === socket.id || uid === userId) onlineUsers.delete(uid);
    }
    onlineUsers.set(userId, socket.id);
    io.emit("users_online", Array.from(onlineUsers.keys()));

    console.log(`✅ User ${userId} connected (${socket.id})`);

    socket.on("is_typing", async ({ receiverId, senderId }) => {
      const receiverSocketId = onlineUsers.get(receiverId);
      if (!receiverSocketId) return;
      console.log("is_typing", receiverId, onlineUsers)
      io.to(receiverSocketId).emit("is_typing", { senderId });
    });

    socket.on("send_message", async ({ receiverId, content, senderName }) => {
      if (!receiverId || !content) return;

      const msg = { senderId: userId, receiverId, content };
      const receiverSocket = onlineUsers.get(receiverId);
      if (receiverSocket) io.to(receiverSocket).emit("receive_message", {...msg, senderName});

      try {
        await prisma.message.create({ data: msg });
      } catch (err) {
        console.error("Message save error:", err);
      }
    });

    socket.on("disconnect", () => {
      console.log(`❌ User ${userId} disconnected (${socket.id})`);
      onlineUsers.delete(userId);
      io.emit("users_online", Array.from(onlineUsers.keys()));
    });
  });
};
