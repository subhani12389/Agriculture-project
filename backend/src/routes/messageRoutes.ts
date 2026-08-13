import { Router, Response } from 'express';
import { store, MessageStoreItem } from '../services/store';
import { authenticateToken, AuthRequest } from '../middleware/auth';

const router = Router();

// GET /api/messages/conversations (List user active chats)
router.get('/conversations', authenticateToken, (req: AuthRequest, res: Response) => {
  const userId = req.user?.id;

  const userMessages = store.messages.filter(m => m.senderId === userId || m.recipientId === userId);

  // Group by conversationId or counterparty
  const map = new Map<string, any>();

  userMessages.forEach(m => {
    const otherId = m.senderId === userId ? m.recipientId : m.senderId;
    const otherUser = store.users.find(u => u.id === otherId);
    const project = m.projectId ? store.projects.find(p => p.id === m.projectId) : null;

    if (!map.has(otherId) || new Date(m.createdAt) > new Date(map.get(otherId).lastMessage.createdAt)) {
      map.set(otherId, {
        conversationId: m.conversationId,
        otherUser: otherUser ? {
          id: otherUser.id,
          name: otherUser.name,
          avatar: otherUser.avatar,
          role: otherUser.role
        } : null,
        project: project ? { id: project.id, title: project.title } : null,
        lastMessage: m,
        unreadCount: store.messages.filter(msg => msg.recipientId === userId && msg.senderId === otherId && !msg.isRead).length
      });
    }
  });

  return res.json({
    success: true,
    conversations: Array.from(map.values())
  });
});

// GET /api/messages/:otherUserId (Get message history with specific user)
router.get('/:otherUserId', authenticateToken, (req: AuthRequest, res: Response) => {
  const userId = req.user?.id;
  const { otherUserId } = req.params;

  const history = store.messages.filter(m => 
    (m.senderId === userId && m.recipientId === otherUserId) ||
    (m.senderId === otherUserId && m.recipientId === userId)
  ).sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime());

  // Mark messages as read
  store.messages.forEach(m => {
    if (m.recipientId === userId && m.senderId === otherUserId) {
      m.isRead = true;
    }
  });

  const otherUser = store.users.find(u => u.id === otherUserId);

  return res.json({
    success: true,
    otherUser: otherUser ? {
      id: otherUser.id,
      name: otherUser.name,
      avatar: otherUser.avatar,
      role: otherUser.role
    } : null,
    messages: history
  });
});

// POST /api/messages (Send new message)
router.post('/', authenticateToken, (req: AuthRequest, res: Response) => {
  const userId = req.user?.id;
  const { recipientId, text, projectId, vacancyId } = req.body;

  if (!recipientId || !text) {
    return res.status(400).json({ success: false, error: 'Recipient ID and message text are required' });
  }

  const recipient = store.users.find(u => u.id === recipientId);
  if (!recipient) {
    return res.status(404).json({ success: false, error: 'Recipient user not found' });
  }

  const conversationId = [userId, recipientId].sort().join('_');

  const newMsg: MessageStoreItem = {
    id: `msg_${Date.now()}_${Math.random().toString(36).substr(2, 4)}`,
    conversationId,
    senderId: userId!,
    recipientId,
    projectId,
    vacancyId,
    text,
    isRead: false,
    createdAt: new Date().toISOString()
  };

  store.messages.push(newMsg);

  // Send Notification to recipient
  store.notifications.unshift({
    id: `notif_${Date.now()}_${Math.random().toString(36).substr(2, 4)}`,
    recipientId,
    type: 'new_message',
    title: `New Message from ${req.user?.name}`,
    message: text.length > 60 ? text.substring(0, 60) + '...' : text,
    link: `/messages`,
    isRead: false,
    createdAt: new Date().toISOString()
  });

  return res.status(201).json({
    success: true,
    message: 'Message sent',
    data: newMsg
  });
});

export default router;
