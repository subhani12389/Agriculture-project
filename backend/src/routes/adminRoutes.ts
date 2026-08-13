import { Router, Response } from 'express';
import { store } from '../services/store';
import { authenticateToken, requireRole, AuthRequest } from '../middleware/auth';

const router = Router();

// GET /api/admin/analytics
router.get('/analytics', authenticateToken, requireRole(['super_admin', 'project_admin']), (req: AuthRequest, res: Response) => {
  const totalUsers = store.users.length;
  const totalTalents = store.users.filter(u => u.role === 'talent').length;
  const totalAdmins = store.users.filter(u => u.role === 'project_admin').length;
  const totalProjects = store.projects.length;
  const totalVacancies = store.vacancies.length;
  const totalApplications = store.applications.length;

  const applicationsByStatus = {
    pending: store.applications.filter(a => a.status === 'pending').length,
    shortlisted: store.applications.filter(a => a.status === 'shortlisted').length,
    selected: store.applications.filter(a => a.status === 'selected').length,
    rejected: store.applications.filter(a => a.status === 'rejected').length
  };

  // Calculate most in-demand roles based on vacancies
  const roleCounts: Record<string, number> = {};
  store.vacancies.forEach(v => {
    roleCounts[v.roleName] = (roleCounts[v.roleName] || 0) + 1;
  });

  const inDemandRoles = Object.entries(roleCounts)
    .map(([role, count]) => ({ role, count }))
    .sort((a, b) => b.count - a.count);

  return res.json({
    success: true,
    analytics: {
      totalUsers,
      totalTalents,
      totalAdmins,
      totalProjects,
      totalVacancies,
      totalApplications,
      applicationsByStatus,
      inDemandRoles,
      userGrowth: [
        { month: 'Jan', count: 120 },
        { month: 'Feb', count: 240 },
        { month: 'Mar', count: 480 },
        { month: 'Apr', count: 750 },
        { month: 'May', count: 1100 },
        { month: 'Jun', count: 1540 }
      ]
    }
  });
});

// GET /api/admin/users
router.get('/users', authenticateToken, requireRole(['super_admin']), (req: AuthRequest, res: Response) => {
  const usersWithProfiles = store.users.map(user => {
    const profile = store.profiles.find(p => p.userId === user.id);
    return {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      isVerified: user.isVerified,
      avatar: user.avatar,
      createdAt: user.createdAt,
      profile: profile ? {
        roles: profile.roles,
        verificationStatus: profile.verificationStatus,
        location: profile.location
      } : null
    };
  });

  return res.json({
    success: true,
    users: usersWithProfiles
  });
});

// PATCH /api/admin/users/:id/verify
router.patch('/users/:id/verify', authenticateToken, requireRole(['super_admin']), (req: AuthRequest, res: Response) => {
  const { id } = req.params;
  const { isVerified, verificationStatus } = req.body;

  const user = store.users.find(u => u.id === id);
  if (!user) {
    return res.status(404).json({ success: false, error: 'User not found' });
  }

  if (isVerified !== undefined) user.isVerified = isVerified;

  const profile = store.profiles.find(p => p.userId === id);
  if (profile && verificationStatus) {
    profile.verificationStatus = verificationStatus;
  }

  return res.json({
    success: true,
    message: `User ${user.name} verification status updated`,
    user
  });
});

// GET /api/admin/reports
router.get('/reports', authenticateToken, requireRole(['super_admin']), (req: AuthRequest, res: Response) => {
  return res.json({
    success: true,
    reports: store.reports
  });
});

export default router;
