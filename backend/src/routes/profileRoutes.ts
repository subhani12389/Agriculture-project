import { Router, Response } from 'express';
import { store, ProfileStoreItem, PortfolioStoreItem } from '../services/store';
import { authenticateToken, AuthRequest } from '../middleware/auth';

const router = Router();

// GET /api/profile/me
router.get('/me', authenticateToken, (req: AuthRequest, res: Response) => {
  const userId = req.user?.id;
  const user = store.users.find(u => u.id === userId);
  let profile = store.profiles.find(p => p.userId === userId);

  if (!profile && user) {
    // Create default profile if not exists
    profile = {
      id: `prf_${Date.now()}`,
      userId: user.id,
      roles: ['Actor'],
      bio: 'Professional film talent on CinePrime.',
      skills: ['Acting'],
      experienceLevel: '1-3 Years',
      location: 'Mumbai, MH',
      languages: ['English', 'Hindi'],
      socialLinks: {},
      isPhonePrivate: true,
      isEmailPrivate: false,
      verificationStatus: 'unverified',
      featured: false,
      qrCodeUrl: `https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=https://cineprime.com/talents/${user.id}`,
      createdAt: new Date().toISOString()
    };
    store.profiles.push(profile);
  }

  const userPortfolios = store.portfolios.filter(p => p.userId === userId);

  return res.json({
    success: true,
    user: user ? {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      isVerified: user.isVerified,
      avatar: user.avatar
    } : null,
    profile,
    portfolios: userPortfolios
  });
});

// PUT /api/profile
router.put('/me', authenticateToken, (req: AuthRequest, res: Response) => {
  const userId = req.user?.id;
  let profile = store.profiles.find(p => p.userId === userId);
  const user = store.users.find(u => u.id === userId);

  const {
    name,
    avatar,
    roles,
    bio,
    skills,
    experienceLevel,
    location,
    languages,
    socialLinks,
    contactPhone,
    contactEmail,
    isPhonePrivate,
    isEmailPrivate
  } = req.body;

  if (user) {
    if (name) user.name = name;
    if (avatar) user.avatar = avatar;
  }

  if (!profile) {
    profile = {
      id: `prf_${Date.now()}`,
      userId: userId!,
      roles: roles || ['Actor'],
      bio: bio || '',
      skills: skills || [],
      experienceLevel: experienceLevel || '1-3 Years',
      location: location || 'Mumbai',
      languages: languages || ['English', 'Hindi'],
      socialLinks: socialLinks || {},
      contactPhone: contactPhone || '',
      contactEmail: contactEmail || '',
      isPhonePrivate: isPhonePrivate ?? true,
      isEmailPrivate: isEmailPrivate ?? false,
      verificationStatus: 'unverified',
      featured: false,
      qrCodeUrl: `https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=https://cineprime.com/talents/${userId}`,
      createdAt: new Date().toISOString()
    };
    store.profiles.push(profile);
  } else {
    if (roles) profile.roles = roles;
    if (bio !== undefined) profile.bio = bio;
    if (skills) profile.skills = skills;
    if (experienceLevel) profile.experienceLevel = experienceLevel;
    if (location) profile.location = location;
    if (languages) profile.languages = languages;
    if (socialLinks) profile.socialLinks = { ...profile.socialLinks, ...socialLinks };
    if (contactPhone !== undefined) profile.contactPhone = contactPhone;
    if (contactEmail !== undefined) profile.contactEmail = contactEmail;
    if (isPhonePrivate !== undefined) profile.isPhonePrivate = isPhonePrivate;
    if (isEmailPrivate !== undefined) profile.isEmailPrivate = isEmailPrivate;
  }

  return res.json({
    success: true,
    message: 'Profile updated successfully',
    user: user ? {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      isVerified: user.isVerified,
      avatar: user.avatar
    } : null,
    profile
  });
});

// GET /api/profile/:userId (Public Profile)
router.get('/:userId', (req: AuthRequest, res: Response) => {
  const { userId } = req.params;
  const user = store.users.find(u => u.id === userId);
  const profile = store.profiles.find(p => p.userId === userId);

  if (!user || !profile) {
    return res.status(404).json({ success: false, error: 'Talent profile not found' });
  }

  const portfolios = store.portfolios.filter(p => p.userId === userId);

  return res.json({
    success: true,
    user: {
      id: user.id,
      name: user.name,
      email: profile.isEmailPrivate ? undefined : user.email,
      role: user.role,
      isVerified: user.isVerified,
      avatar: user.avatar
    },
    profile: {
      ...profile,
      contactPhone: profile.isPhonePrivate ? undefined : profile.contactPhone,
      contactEmail: profile.isEmailPrivate ? undefined : profile.contactEmail
    },
    portfolios
  });
});

// GET /api/talents/search (Talent search and filtering)
router.get('/search/list', (req: AuthRequest, res: Response) => {
  const { role, location, skill, experience, query, featured } = req.query;

  let results = store.profiles.map(p => {
    const user = store.users.find(u => u.id === p.userId);
    const portfolios = store.portfolios.filter(port => port.userId === p.userId);
    return {
      user: user ? {
        id: user.id,
        name: user.name,
        email: p.isEmailPrivate ? undefined : user.email,
        role: user.role,
        isVerified: user.isVerified,
        avatar: user.avatar
      } : null,
      profile: p,
      portfolioCount: portfolios.length,
      featuredPortfolio: portfolios.find(port => port.featured) || portfolios[0]
    };
  }).filter(item => item.user !== null);

  if (role) {
    const roleStr = (role as string).toLowerCase();
    results = results.filter(item => 
      item.profile.roles.some(r => r.toLowerCase().includes(roleStr))
    );
  }

  if (location) {
    const locStr = (location as string).toLowerCase();
    results = results.filter(item => 
      item.profile.location.toLowerCase().includes(locStr)
    );
  }

  if (skill) {
    const skillStr = (skill as string).toLowerCase();
    results = results.filter(item => 
      item.profile.skills.some(s => s.toLowerCase().includes(skillStr))
    );
  }

  if (experience) {
    results = results.filter(item => 
      item.profile.experienceLevel.toLowerCase() === (experience as string).toLowerCase()
    );
  }

  if (query) {
    const q = (query as string).toLowerCase();
    results = results.filter(item => 
      item.user?.name.toLowerCase().includes(q) ||
      item.profile.bio.toLowerCase().includes(q) ||
      item.profile.skills.some(s => s.toLowerCase().includes(q)) ||
      item.profile.roles.some(r => r.toLowerCase().includes(q))
    );
  }

  if (featured === 'true') {
    results = results.filter(item => item.profile.featured || item.profile.verificationStatus === 'featured');
  }

  return res.json({
    success: true,
    count: results.length,
    talents: results
  });
});

// POST /api/portfolio
router.post('/portfolio', authenticateToken, (req: AuthRequest, res: Response) => {
  const userId = req.user?.id;
  const { title, type, url, thumbnailUrl, description, featured } = req.body;

  if (!title || !type || !url) {
    return res.status(400).json({ success: false, error: 'Title, media type, and URL are required' });
  }

  const newPortfolio: PortfolioStoreItem = {
    id: `port_${Date.now()}_${Math.random().toString(36).substr(2, 4)}`,
    userId: userId!,
    title,
    type,
    url,
    thumbnailUrl: thumbnailUrl || url,
    description: description || '',
    featured: featured || false,
    createdAt: new Date().toISOString()
  };

  store.portfolios.unshift(newPortfolio);

  return res.status(201).json({
    success: true,
    message: 'Portfolio item added',
    portfolio: newPortfolio
  });
});

// DELETE /api/portfolio/:id
router.delete('/portfolio/:id', authenticateToken, (req: AuthRequest, res: Response) => {
  const { id } = req.params;
  const userId = req.user?.id;

  const index = store.portfolios.findIndex(p => p.id === id && p.userId === userId);
  if (index === -1) {
    return res.status(404).json({ success: false, error: 'Portfolio item not found or unauthorized' });
  }

  store.portfolios.splice(index, 1);

  return res.json({
    success: true,
    message: 'Portfolio item deleted successfully'
  });
});

export default router;
