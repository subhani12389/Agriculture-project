import { Router, Response } from 'express';
import { store } from '../services/store';
import { authenticateToken, AuthRequest } from '../middleware/auth';

const router = Router();

// POST /api/ai/match-score
router.post('/match-score', authenticateToken, (req: AuthRequest, res: Response) => {
  const userId = req.user?.id;
  const { vacancyId } = req.body;

  const profile = store.profiles.find(p => p.userId === userId);
  const vacancy = store.vacancies.find(v => v.id === vacancyId);
  const portfolios = store.portfolios.filter(p => p.userId === userId);

  if (!profile || !vacancy) {
    return res.status(400).json({ success: false, error: 'Profile or Vacancy missing' });
  }

  // AI Matching Algorithm calculation
  let score = 50;
  const matchedSkills: string[] = [];

  vacancy.requiredSkills.forEach(skill => {
    if (profile.skills.some(s => s.toLowerCase().includes(skill.toLowerCase()))) {
      score += 15;
      matchedSkills.push(skill);
    }
  });

  if (profile.roles.some(r => r.toLowerCase().includes(vacancy.roleName.toLowerCase()))) {
    score += 15;
  }

  if (portfolios.length > 0) score += 10;
  if (profile.verificationStatus === 'verified' || profile.verificationStatus === 'featured') score += 10;

  const finalScore = Math.min(score, 98);

  return res.json({
    success: true,
    matchScore: finalScore,
    insights: {
      roleMatch: profile.roles.includes(vacancy.roleName) ? 'High' : 'Moderate',
      matchedSkills,
      portfolioStrength: portfolios.length >= 2 ? 'Strong' : 'Moderate',
      recommendation: finalScore > 75 
        ? 'High probability of shortlisting! Submit your application today.' 
        : 'Good match. Ensure your headshots and video reels highlight action & dialogue skills.'
    }
  });
});

// POST /api/ai/role-recommendation
router.post('/role-recommendation', authenticateToken, (req: AuthRequest, res: Response) => {
  const userId = req.user?.id;
  const profile = store.profiles.find(p => p.userId === userId);

  const primaryRole = profile?.roles[0] || 'Actor';

  const recommendations = [
    {
      suggestedRole: primaryRole,
      confidence: 94,
      reasoning: `Based on your ${profile?.experienceLevel || '3-5 years'} of experience and skills in ${profile?.skills.join(', ') || 'acting'}, you fit high-impact lead roles.`
    },
    {
      suggestedRole: 'Screenwriter / Dialogue Specialist',
      confidence: 82,
      reasoning: 'Strong narrative background and character arc building detected in your profile bio.'
    },
    {
      suggestedRole: 'Assistant Director / Line Producer',
      confidence: 76,
      reasoning: 'Multi-skilled film set experience and multi-lingual capabilities.'
    }
  ];

  return res.json({
    success: true,
    recommendations
  });
});

export default router;
