import { Router, Response } from 'express';
import { store } from '../services/store';
import { authenticateToken, AuthRequest } from '../middleware/auth';

const router = Router();

// GET /api/notifications
router.get('/', authenticateToken, (req: AuthRequest, res: Response) => {
  const userId = req.user?.id;
  const userNotifs = store.notifications.filter(n => n.recipientId === userId)
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

  const unreadCount = userNotifs.filter(n => !n.isRead).length;

  return res.json({
    success: true,
    unreadCount,
    notifications: userNotifs
  });
});

// PATCH /api/notifications/:id/read
router.patch('/:id/read', authenticateToken, (req: AuthRequest, res: Response) => {
  const { id } = req.params;
  const notif = store.notifications.find(n => n.id === id && n.recipientId === req.user?.id);

  if (notif) {
    notif.isRead = true;
  }

  return res.json({ success: true, message: 'Notification marked as read' });
});

// PATCH /api/notifications/read-all
router.patch('/read-all', authenticateToken, (req: AuthRequest, res: Response) => {
  const userId = req.user?.id;
  store.notifications.forEach(n => {
    if (n.recipientId === userId) n.isRead = true;
  });

  return res.json({ success: true, message: 'All notifications marked as read' });
});

export default router;
