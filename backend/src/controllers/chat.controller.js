import { prisma } from "../config/prisma.js";

export const getChatHistory = async (req, res) => {
  const { id: receiverId } = req.params;
  const userId = req.user.id;

  const messages = await prisma.message.findMany({
    where: {
      OR: [
        { senderId: userId, receiverId: Number(receiverId) },
        { senderId: Number(receiverId), receiverId: userId },
      ],
    },
    orderBy: { createdAt: "desc" },
  });

  res.json(messages.reverse());
};


export const getUsers = async (req, res) => {
  const userId = req.user.id;

  // Get all other users
  const users = await prisma.user.findMany({
    where: { id: { not: userId } },
    select: {
      id: true,
      username: true,
      // Get last message exchanged with the current user
      sentMessages: {
        where: { receiverId: userId },
        orderBy: { createdAt: "desc" },
        take: 1,
      },
      receivedMessages: {
        where: { senderId: userId },
        orderBy: { createdAt: "desc" },
        take: 1,
      },
    },
  });

  const result = users.map((user) => {
    const lastSent = user.sentMessages[0];
    const lastReceived = user.receivedMessages[0];

    let lastMessage = null;
    if (lastSent && lastReceived) {
      lastMessage =
        new Date(lastSent.createdAt) > new Date(lastReceived.createdAt)
          ? lastSent
          : lastReceived;
    } else {
      lastMessage = lastSent || lastReceived || null;
    }

    return {
      id: user.id,
      username: user.username,
      lastMessage: lastMessage
        ? {
            id: lastMessage.id,
            content: lastMessage.content,
            createdAt: lastMessage.createdAt,
            senderId: lastMessage.senderId,
            receiverId: lastMessage.receiverId,
          }
        : null,
    };
  });

  res.json(result);
};
