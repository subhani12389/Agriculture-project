import { Router, Response } from 'express';
import { store, ProjectStoreItem, VacancyStoreItem } from '../services/store';
import { authenticateToken, requireRole, AuthRequest } from '../middleware/auth';

const router = Router();

// GET /api/projects
router.get('/', (req: AuthRequest, res: Response) => {
  const { type, status, location, query, featured } = req.query;

  let results = store.projects.map(p => {
    const creator = store.users.find(u => u.id === p.createdBy);
    const vacancies = store.vacancies.filter(v => v.projectId === p.id);
    return {
      ...p,
      creator: creator ? { id: creator.id, name: creator.name, avatar: creator.avatar } : null,
      vacancyCount: vacancies.length,
      vacancies
    };
  });

  if (type) {
    results = results.filter(p => p.projectType.toLowerCase() === (type as string).toLowerCase());
  }

  if (status) {
    results = results.filter(p => p.status.toLowerCase() === (status as string).toLowerCase());
  }

  if (location) {
    const locStr = (location as string).toLowerCase();
    results = results.filter(p => p.location.toLowerCase().includes(locStr));
  }

  if (query) {
    const q = (query as string).toLowerCase();
    results = results.filter(p => 
      p.title.toLowerCase().includes(q) || 
      p.synopsis.toLowerCase().includes(q) || 
      p.location.toLowerCase().includes(q)
    );
  }

  if (featured === 'true') {
    results = results.filter(p => p.featured);
  }

  return res.json({
    success: true,
    count: results.length,
    projects: results
  });
});

// GET /api/projects/:id
router.get('/:id', (req: AuthRequest, res: Response) => {
  const { id } = req.params;
  const project = store.projects.find(p => p.id === id);

  if (!project) {
    return res.status(404).json({ success: false, error: 'Project not found' });
  }

  const creator = store.users.find(u => u.id === project.createdBy);
  const vacancies = store.vacancies.filter(v => v.projectId === project.id);

  return res.json({
    success: true,
    project: {
      ...project,
      creator: creator ? { id: creator.id, name: creator.name, avatar: creator.avatar, isVerified: creator.isVerified } : null,
      vacancies
    }
  });
});

// POST /api/projects (Create Project)
router.post('/', authenticateToken, requireRole(['project_admin', 'super_admin']), (req: AuthRequest, res: Response) => {
  const userId = req.user?.id;
  const { title, projectType, synopsis, posterUrl, bannerUrl, location, status, budgetRange, featured } = req.body;

  if (!title || !projectType || !synopsis || !posterUrl || !location) {
    return res.status(400).json({ success: false, error: 'Title, project type, synopsis, poster, and location are required' });
  }

  const newProject: ProjectStoreItem = {
    id: `prj_${Date.now()}_${Math.random().toString(36).substr(2, 4)}`,
    createdBy: userId!,
    title,
    projectType,
    synopsis,
    posterUrl,
    bannerUrl: bannerUrl || posterUrl,
    location,
    status: status || 'casting',
    budgetRange: budgetRange || '₹10L - ₹50L',
    featured: featured || false,
    createdAt: new Date().toISOString()
  };

  store.projects.unshift(newProject);

  return res.status(201).json({
    success: true,
    message: 'Project created successfully',
    project: newProject
  });
});

// PUT /api/projects/:id
router.put('/:id', authenticateToken, requireRole(['project_admin', 'super_admin']), (req: AuthRequest, res: Response) => {
  const { id } = req.params;
  const userId = req.user?.id;
  const project = store.projects.find(p => p.id === id);

  if (!project) {
    return res.status(404).json({ success: false, error: 'Project not found' });
  }

  if (project.createdBy !== userId && req.user?.role !== 'super_admin') {
    return res.status(403).json({ success: false, error: 'Unauthorized to edit this project' });
  }

  const { title, projectType, synopsis, posterUrl, bannerUrl, location, status, budgetRange, featured } = req.body;

  if (title) project.title = title;
  if (projectType) project.projectType = projectType;
  if (synopsis) project.synopsis = synopsis;
  if (posterUrl) project.posterUrl = posterUrl;
  if (bannerUrl) project.bannerUrl = bannerUrl;
  if (location) project.location = location;
  if (status) project.status = status;
  if (budgetRange) project.budgetRange = budgetRange;
  if (featured !== undefined) project.featured = featured;

  return res.json({
    success: true,
    message: 'Project updated successfully',
    project
  });
});

// DELETE /api/projects/:id
router.delete('/:id', authenticateToken, requireRole(['project_admin', 'super_admin']), (req: AuthRequest, res: Response) => {
  const { id } = req.params;
  const userId = req.user?.id;
  const index = store.projects.findIndex(p => p.id === id);

  if (index === -1) {
    return res.status(404).json({ success: false, error: 'Project not found' });
  }

  if (store.projects[index].createdBy !== userId && req.user?.role !== 'super_admin') {
    return res.status(403).json({ success: false, error: 'Unauthorized to delete this project' });
  }

  store.projects.splice(index, 1);
  // Also clean up associated vacancies
  store.vacancies = store.vacancies.filter(v => v.projectId !== id);

  return res.json({
    success: true,
    message: 'Project and associated vacancies deleted'
  });
});

// GET /api/vacancies (List/search vacancies)
router.get('/vacancies/all', (req: AuthRequest, res: Response) => {
  const { role, experience, location, query, status } = req.query;

  let results = store.vacancies.map(v => {
    const project = store.projects.find(p => p.id === v.projectId);
    return {
      ...v,
      project: project ? {
        id: project.id,
        title: project.title,
        projectType: project.projectType,
        posterUrl: project.posterUrl,
        createdBy: project.createdBy
      } : null
    };
  }).filter(v => v.project !== null);

  if (role) {
    const roleStr = (role as string).toLowerCase();
    results = results.filter(v => v.roleName.toLowerCase().includes(roleStr));
  }

  if (experience) {
    results = results.filter(v => v.experienceLevel.toLowerCase() === (experience as string).toLowerCase());
  }

  if (location) {
    const locStr = (location as string).toLowerCase();
    results = results.filter(v => v.location.toLowerCase().includes(locStr));
  }

  if (status) {
    results = results.filter(v => v.status === status);
  } else {
    results = results.filter(v => v.status === 'open');
  }

  if (query) {
    const q = (query as string).toLowerCase();
    results = results.filter(v => 
      v.roleName.toLowerCase().includes(q) || 
      v.project?.title.toLowerCase().includes(q) || 
      v.requiredSkills.some(s => s.toLowerCase().includes(q))
    );
  }

  return res.json({
    success: true,
    count: results.length,
    vacancies: results
  });
});

// POST /api/vacancies (Add Vacancy)
router.post('/vacancies', authenticateToken, requireRole(['project_admin', 'super_admin']), (req: AuthRequest, res: Response) => {
  const { projectId, roleName, requiredSkills, experienceLevel, location, budget, auditionDetails, deadline } = req.body;

  if (!projectId || !roleName || !deadline) {
    return res.status(400).json({ success: false, error: 'Project ID, role name, and application deadline are required' });
  }

  const project = store.projects.find(p => p.id === projectId);
  if (!project) {
    return res.status(404).json({ success: false, error: 'Project not found' });
  }

  const newVacancy: VacancyStoreItem = {
    id: `vac_${Date.now()}_${Math.random().toString(36).substr(2, 4)}`,
    projectId,
    roleName,
    requiredSkills: requiredSkills || [],
    experienceLevel: experienceLevel || 'Intermediate',
    location: location || project.location,
    budget: budget || 'Industry Standard',
    auditionDetails: auditionDetails || 'Submit portfolio showreel and headshots.',
    deadline,
    status: 'open',
    createdAt: new Date().toISOString()
  };

  store.vacancies.unshift(newVacancy);

  // Notify matching talents automatically!
  const matchingTalents = store.profiles.filter(p => p.roles.some(r => r.toLowerCase() === roleName.toLowerCase()));
  matchingTalents.forEach(t => {
    store.notifications.unshift({
      id: `notif_${Date.now()}_${Math.random().toString(36).substr(2, 4)}`,
      recipientId: t.userId,
      type: 'new_vacancy',
      title: `New Casting Call: ${roleName}`,
      message: `A new role for "${roleName}" was posted in project "${project.title}". Apply before ${deadline}!`,
      link: `/projects/${projectId}`,
      isRead: false,
      createdAt: new Date().toISOString()
    });
  });

  return res.status(201).json({
    success: true,
    message: 'Vacancy posted successfully',
    vacancy: newVacancy
  });
});

export default router;
