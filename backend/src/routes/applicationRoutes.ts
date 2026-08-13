import { Router, Response } from 'express';
import { store, ApplicationStoreItem } from '../services/store';
import { authenticateToken, requireRole, AuthRequest } from '../middleware/auth';

const router = Router();

// POST /api/applications (Apply for Vacancy)
router.post('/', authenticateToken, requireRole(['talent']), (req: AuthRequest, res: Response) => {
  const userId = req.user?.id;
  const { vacancyId, projectId, coverMessage, auditionVideoUrl, portfolioHighlights } = req.body;

  if (!vacancyId || !projectId || !coverMessage) {
    return res.status(400).json({ success: false, error: 'Vacancy ID, Project ID, and cover message are required' });
  }

  // Prevent Duplicate Applications
  const existingApp = store.applications.find(a => a.vacancyId === vacancyId && a.talentUserId === userId);
  if (existingApp) {
    return res.status(400).json({ success: false, error: 'You have already submitted an application for this vacancy.' });
  }

  const vacancy = store.vacancies.find(v => v.id === vacancyId);
  const project = store.projects.find(p => p.id === projectId);

  if (!vacancy || !project) {
    return res.status(404).json({ success: false, error: 'Target vacancy or project not found' });
  }

  const newApp: ApplicationStoreItem = {
    id: `app_${Date.now()}_${Math.random().toString(36).substr(2, 4)}`,
    vacancyId,
    projectId,
    talentUserId: userId!,
    coverMessage,
    auditionVideoUrl: auditionVideoUrl || '',
    portfolioHighlights: portfolioHighlights || [],
    status: 'pending',
    appliedAt: new Date().toISOString()
  };

  store.applications.unshift(newApp);

  // Notify Project Admin
  store.notifications.unshift({
    id: `notif_${Date.now()}_${Math.random().toString(36).substr(2, 4)}`,
    recipientId: project.createdBy,
    type: 'application_status',
    title: 'New Applicant Received',
    message: `${req.user?.name} applied for "${vacancy.roleName}" in ${project.title}.`,
    link: `/admin/applicants`,
    isRead: false,
    createdAt: new Date().toISOString()
  });

  return res.status(201).json({
    success: true,
    message: 'Application submitted successfully!',
    application: newApp
  });
});

// GET /api/applications/my (Talent view)
router.get('/my', authenticateToken, (req: AuthRequest, res: Response) => {
  const userId = req.user?.id;

  const myApps = store.applications.filter(a => a.talentUserId === userId).map(app => {
    const vacancy = store.vacancies.find(v => v.id === app.vacancyId);
    const project = store.projects.find(p => p.id === app.projectId);
    return {
      ...app,
      vacancy,
      project: project ? {
        id: project.id,
        title: project.title,
        projectType: project.projectType,
        posterUrl: project.posterUrl,
        location: project.location
      } : null
    };
  });

  return res.json({
    success: true,
    count: myApps.length,
    applications: myApps
  });
});

// GET /api/applications/project/:projectId (Recruiter view)
router.get('/project/:projectId', authenticateToken, requireRole(['project_admin', 'super_admin']), (req: AuthRequest, res: Response) => {
  const { projectId } = req.params;

  const project = store.projects.find(p => p.id === projectId);
  if (!project) {
    return res.status(404).json({ success: false, error: 'Project not found' });
  }

  const projectApps = store.applications.filter(a => a.projectId === projectId).map(app => {
    const vacancy = store.vacancies.find(v => v.id === app.vacancyId);
    const talentUser = store.users.find(u => u.id === app.talentUserId);
    const profile = store.profiles.find(p => p.userId === app.talentUserId);
    const portfolios = store.portfolios.filter(p => p.userId === app.talentUserId);

    return {
      ...app,
      vacancy,
      talent: talentUser ? {
        id: talentUser.id,
        name: talentUser.name,
        email: talentUser.email,
        avatar: talentUser.avatar,
        isVerified: talentUser.isVerified
      } : null,
      profile,
      portfolios
    };
  });

  return res.json({
    success: true,
    count: projectApps.length,
    applications: projectApps
  });
});

// PATCH /api/applications/:id/status (Recruiter status update)
router.patch('/:id/status', authenticateToken, requireRole(['project_admin', 'super_admin']), (req: AuthRequest, res: Response) => {
  const { id } = req.params;
  const { status } = req.body;

  if (!['pending', 'shortlisted', 'rejected', 'selected'].includes(status)) {
    return res.status(400).json({ success: false, error: 'Invalid status value' });
  }

  const app = store.applications.find(a => a.id === id);
  if (!app) {
    return res.status(404).json({ success: false, error: 'Application not found' });
  }

  app.status = status;

  const vacancy = store.vacancies.find(v => v.id === app.vacancyId);
  const project = store.projects.find(p => p.id === app.projectId);

  // Send Notification to Talent
  store.notifications.unshift({
    id: `notif_${Date.now()}_${Math.random().toString(36).substr(2, 4)}`,
    recipientId: app.talentUserId,
    type: 'application_status',
    title: `Application ${status.toUpperCase()}!`,
    message: `Your application for "${vacancy?.roleName || 'Role'}" in project "${project?.title || 'Project'}" has been marked as ${status}.`,
    link: '/applications',
    isRead: false,
    createdAt: new Date().toISOString()
  });

  return res.json({
    success: true,
    message: `Application status updated to ${status}`,
    application: app
  });
});

export default router;
