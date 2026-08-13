export interface UserStoreItem {
  id: string;
  name: string;
  email: string;
  passwordHash: string;
  role: 'talent' | 'project_admin' | 'super_admin';
  isVerified: boolean;
  avatar: string;
  createdAt: string;
}

export interface ProfileStoreItem {
  id: string;
  userId: string;
  roles: string[];
  bio: string;
  skills: string[];
  experienceLevel: string;
  location: string;
  languages: string[];
  socialLinks: {
    imdb?: string;
    instagram?: string;
    youtube?: string;
    linkedin?: string;
  };
  contactPhone?: string;
  contactEmail?: string;
  isPhonePrivate: boolean;
  isEmailPrivate: boolean;
  verificationStatus: 'unverified' | 'verified' | 'featured';
  featured: boolean;
  qrCodeUrl?: string;
  createdAt: string;
}

export interface PortfolioStoreItem {
  id: string;
  userId: string;
  title: string;
  type: 'image' | 'video' | 'youtube' | 'pdf' | 'resume';
  url: string;
  thumbnailUrl?: string;
  description?: string;
  featured: boolean;
  createdAt: string;
}

export interface ProjectStoreItem {
  id: string;
  createdBy: string;
  title: string;
  projectType: 'movie' | 'web_series' | 'short_film' | 'commercial' | 'theatre' | 'music_video';
  synopsis: string;
  posterUrl: string;
  bannerUrl?: string;
  location: string;
  status: 'casting' | 'in_production' | 'completed';
  budgetRange: string;
  featured: boolean;
  createdAt: string;
}

export interface VacancyStoreItem {
  id: string;
  projectId: string;
  roleName: string;
  requiredSkills: string[];
  experienceLevel: string;
  location: string;
  budget: string;
  auditionDetails: string;
  deadline: string;
  status: 'open' | 'closed';
  createdAt: string;
}

export interface ApplicationStoreItem {
  id: string;
  vacancyId: string;
  projectId: string;
  talentUserId: string;
  coverMessage: string;
  auditionVideoUrl?: string;
  portfolioHighlights?: string[];
  status: 'pending' | 'shortlisted' | 'rejected' | 'selected';
  appliedAt: string;
}

export interface MessageStoreItem {
  id: string;
  conversationId: string;
  senderId: string;
  recipientId: string;
  projectId?: string;
  vacancyId?: string;
  text: string;
  attachments?: string[];
  isRead: boolean;
  createdAt: string;
}

export interface NotificationStoreItem {
  id: string;
  recipientId: string;
  type: 'application_status' | 'new_vacancy' | 'new_message' | 'deadline_alert' | 'verification_update';
  title: string;
  message: string;
  link?: string;
  isRead: boolean;
  createdAt: string;
}

export interface ReportStoreItem {
  id: string;
  reporterId: string;
  targetType: 'user' | 'project' | 'vacancy';
  targetId: string;
  reason: string;
  status: 'pending' | 'resolved' | 'dismissed';
  createdAt: string;
}

class CinePrimeStore {
  public users: UserStoreItem[] = [];
  public profiles: ProfileStoreItem[] = [];
  public portfolios: PortfolioStoreItem[] = [];
  public projects: ProjectStoreItem[] = [];
  public vacancies: VacancyStoreItem[] = [];
  public applications: ApplicationStoreItem[] = [];
  public messages: MessageStoreItem[] = [];
  public notifications: NotificationStoreItem[] = [];
  public reports: ReportStoreItem[] = [];

  constructor() {
    this.seedInitialData();
  }

  private seedInitialData() {
    // 1. Initial Users
    this.users = [
      {
        id: 'usr_super_1',
        name: 'Christopher Nolan Admin',
        email: 'admin@cineprime.com',
        passwordHash: '$2a$10$7v5J24k9y19d7d2E/b1B0.bQG2M5WJ14Xq9/k6K.6q3201416952.', // demo password 'admin123'
        role: 'super_admin',
        isVerified: true,
        avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=400',
        createdAt: new Date().toISOString()
      },
      {
        id: 'usr_prod_1',
        name: 'Karan Johar Productions',
        email: 'recruiter@dharmafilms.com',
        passwordHash: '$2a$10$7v5J24k9y19d7d2E/b1B0.bQG2M5WJ14Xq9/k6K.6q3201416952.', // demo password 'password123'
        role: 'project_admin',
        isVerified: true,
        avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&q=80&w=400',
        createdAt: new Date().toISOString()
      },
      {
        id: 'usr_prod_2',
        name: 'Excel Entertainment',
        email: 'casting@excel.com',
        passwordHash: '$2a$10$7v5J24k9y19d7d2E/b1B0.bQG2M5WJ14Xq9/k6K.6q3201416952.',
        role: 'project_admin',
        isVerified: true,
        avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&q=80&w=400',
        createdAt: new Date().toISOString()
      },
      {
        id: 'usr_talent_1',
        name: 'Aarav Sharma',
        email: 'aarav@talent.com',
        passwordHash: '$2a$10$7v5J24k9y19d7d2E/b1B0.bQG2M5WJ14Xq9/k6K.6q3201416952.',
        role: 'talent',
        isVerified: true,
        avatar: 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?auto=format&fit=crop&q=80&w=400',
        createdAt: new Date().toISOString()
      },
      {
        id: 'usr_talent_2',
        name: 'Ananya Roy',
        email: 'ananya@talent.com',
        passwordHash: '$2a$10$7v5J24k9y19d7d2E/b1B0.bQG2M5WJ14Xq9/k6K.6q3201416952.',
        role: 'talent',
        isVerified: true,
        avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=400',
        createdAt: new Date().toISOString()
      },
      {
        id: 'usr_talent_3',
        name: 'Rohan Mehta',
        email: 'rohan.dop@talent.com',
        passwordHash: '$2a$10$7v5J24k9y19d7d2E/b1B0.bQG2M5WJ14Xq9/k6K.6q3201416952.',
        role: 'talent',
        isVerified: false,
        avatar: 'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?auto=format&fit=crop&q=80&w=400',
        createdAt: new Date().toISOString()
      },
      {
        id: 'usr_talent_4',
        name: 'Maya Kapoor',
        email: 'maya.vfx@talent.com',
        passwordHash: '$2a$10$7v5J24k9y19d7d2E/b1B0.bQG2M5WJ14Xq9/k6K.6q3201416952.',
        role: 'talent',
        isVerified: true,
        avatar: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&q=80&w=400',
        createdAt: new Date().toISOString()
      }
    ];

    // 2. Initial Profiles
    this.profiles = [
      {
        id: 'prf_1',
        userId: 'usr_talent_1',
        roles: ['Actor', 'Screenwriter'],
        bio: 'Method actor and indie screenwriter based in Mumbai. Method trained at Whistling Woods with experience in dramatic theatre and feature films.',
        skills: ['Method Acting', 'Action Sequences', 'Dialogue Delivery', 'Screenwriting', 'Horse Riding'],
        experienceLevel: '3-5 Years',
        location: 'Mumbai, Maharashtra',
        languages: ['English', 'Hindi', 'Punjabi'],
        socialLinks: {
          imdb: 'https://imdb.com/name/nm1234567',
          instagram: 'https://instagram.com/aaravsharma_actor',
          youtube: 'https://youtube.com/@aaravreels'
        },
        contactPhone: '+91 98765 43210',
        contactEmail: 'aarav@talent.com',
        isPhonePrivate: false,
        isEmailPrivate: false,
        verificationStatus: 'featured',
        featured: true,
        qrCodeUrl: 'https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=https://cineprime.com/talents/usr_talent_1',
        createdAt: new Date().toISOString()
      },
      {
        id: 'prf_2',
        userId: 'usr_talent_2',
        roles: ['Actress', 'Dancer'],
        bio: 'Contemporary dancer and versatile lead actress. Specialized in classical Bharatanatyam and modern cinematic drama.',
        skills: ['Lead Performance', 'Contemporary Dance', 'Emotional Expressiveness', 'Improv'],
        experienceLevel: '5-10 Years',
        location: 'Bengaluru, Karnataka',
        languages: ['English', 'Hindi', 'Kannada', 'Tamil'],
        socialLinks: {
          imdb: 'https://imdb.com/name/nm7654321',
          instagram: 'https://instagram.com/ananyaroy_official'
        },
        contactPhone: '+91 98123 45678',
        contactEmail: 'ananya@talent.com',
        isPhonePrivate: true,
        isEmailPrivate: false,
        verificationStatus: 'verified',
        featured: true,
        qrCodeUrl: 'https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=https://cineprime.com/talents/usr_talent_2',
        createdAt: new Date().toISOString()
      },
      {
        id: 'prf_3',
        userId: 'usr_talent_3',
        roles: ['Cinematographer', 'Photographer'],
        bio: 'Award-winning Director of Photography (DoP) specializing in low-light anamorphic framing, ARRI Alexa systems, and moody visual aesthetics.',
        skills: ['ARRI Alexa', 'RED V-Raptor', 'Anamorphic Lenses', 'Color Grading', 'Drone Operative'],
        experienceLevel: '5-10 Years',
        location: 'Delhi NCR',
        languages: ['English', 'Hindi'],
        socialLinks: {
          instagram: 'https://instagram.com/rohan_cinematography',
          linkedin: 'https://linkedin.com/in/rohanmehtadop'
        },
        contactPhone: '+91 99887 76655',
        contactEmail: 'rohan.dop@talent.com',
        isPhonePrivate: false,
        isEmailPrivate: false,
        verificationStatus: 'verified',
        featured: false,
        createdAt: new Date().toISOString()
      },
      {
        id: 'prf_4',
        userId: 'usr_talent_4',
        roles: ['VFX Artist', 'Editor'],
        bio: 'Senior 3D Compositor & Visual Effects supervisor. Experienced in Unreal Engine 5 virtual production, Nuke compositing, and CGI creature design.',
        skills: ['Unreal Engine 5', 'Foundry Nuke', 'Maya 3D', 'Houdini FX', 'DaVinci Resolve'],
        experienceLevel: '5-10 Years',
        location: 'Hyderabad, Telangana',
        languages: ['English', 'Telugu', 'Hindi'],
        socialLinks: {
          linkedin: 'https://linkedin.com/in/mayavfx',
          youtube: 'https://youtube.com/@mayavfxbreakdowns'
        },
        contactPhone: '+91 91234 56789',
        contactEmail: 'maya.vfx@talent.com',
        isPhonePrivate: true,
        isEmailPrivate: false,
        verificationStatus: 'featured',
        featured: true,
        createdAt: new Date().toISOString()
      }
    ];

    // 3. Portfolios
    this.portfolios = [
      {
        id: 'port_1',
        userId: 'usr_talent_1',
        title: 'Action Drama Showreel 2026',
        type: 'youtube',
        url: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
        thumbnailUrl: 'https://images.unsplash.com/photo-1485846234645-a62644f84728?auto=format&fit=crop&q=80&w=600',
        description: 'Compilation of dramatic monologue performances, high-octane fight choreography, and emotional closeups.',
        featured: true,
        createdAt: new Date().toISOString()
      },
      {
        id: 'port_2',
        userId: 'usr_talent_1',
        title: 'Headshots & Studio Stills',
        type: 'image',
        url: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&q=80&w=800',
        thumbnailUrl: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&q=80&w=600',
        description: 'Professional cinematic studio headshots captured in natural rim lighting.',
        featured: true,
        createdAt: new Date().toISOString()
      },
      {
        id: 'port_3',
        userId: 'usr_talent_2',
        title: 'Bharatanatyam Classical Fusion Reel',
        type: 'youtube',
        url: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
        thumbnailUrl: 'https://images.unsplash.com/photo-1518834107812-67b0b7c58434?auto=format&fit=crop&q=80&w=600',
        description: 'Expressive classical dance sequence choreographed for period epic web series.',
        featured: true,
        createdAt: new Date().toISOString()
      },
      {
        id: 'port_4',
        userId: 'usr_talent_3',
        title: 'Neon Nights — Cinematography Reel',
        type: 'video',
        url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4',
        thumbnailUrl: 'https://images.unsplash.com/photo-1536440136628-849c177e76a1?auto=format&fit=crop&q=80&w=600',
        description: 'Low-light anamorphic night shots captured in Tokyo and Mumbai.',
        featured: true,
        createdAt: new Date().toISOString()
      },
      {
        id: 'port_5',
        userId: 'usr_talent_4',
        title: 'Dragon CGI FX Breakdown',
        type: 'video',
        url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ElephantsDream.mp4',
        thumbnailUrl: 'https://images.unsplash.com/photo-1579783902614-a3fb3927b675?auto=format&fit=crop&q=80&w=600',
        description: 'VFX breakdown showing green screen layer extraction, pyro simulations, and final compositing.',
        featured: true,
        createdAt: new Date().toISOString()
      }
    ];

    // 4. Projects
    this.projects = [
      {
        id: 'prj_1',
        createdBy: 'usr_prod_1',
        title: 'Shadows over Varanasi',
        projectType: 'movie',
        synopsis: 'A high-stakes thriller exploring ancient secrets along the banks of the Ganges as an investigative detective uncovers a cyber-occult syndicate.',
        posterUrl: 'https://images.unsplash.com/photo-1518709268805-4e9042af9f23?auto=format&fit=crop&q=80&w=800',
        bannerUrl: 'https://images.unsplash.com/photo-1536440136628-849c177e76a1?auto=format&fit=crop&q=80&w=1200',
        location: 'Varanasi & Mumbai',
        status: 'casting',
        budgetRange: '₹15 Cr - ₹25 Cr',
        featured: true,
        createdAt: new Date().toISOString()
      },
      {
        id: 'prj_2',
        createdBy: 'usr_prod_1',
        title: 'Neon Odyssey 2099',
        projectType: 'web_series',
        synopsis: '8-episode sci-fi cyberpunk web series detailing the rise of AI bounty hunters in futuristic Neo-Delhi.',
        posterUrl: 'https://images.unsplash.com/photo-1578632767115-351597cf2477?auto=format&fit=crop&q=80&w=800',
        bannerUrl: 'https://images.unsplash.com/photo-1508700115892-45ecd05ae2ad?auto=format&fit=crop&q=80&w=1200',
        location: 'Bengaluru & Virtual Studio',
        status: 'casting',
        budgetRange: '₹30 Cr - ₹50 Cr',
        featured: true,
        createdAt: new Date().toISOString()
      },
      {
        id: 'prj_3',
        createdBy: 'usr_prod_2',
        title: 'The Silent Symphony',
        projectType: 'short_film',
        synopsis: 'An emotionally captivating short film about a deaf violinist who invents tactile haptic music for children.',
        posterUrl: 'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?auto=format&fit=crop&q=80&w=800',
        bannerUrl: 'https://images.unsplash.com/photo-1465847899084-d164df4dedc6?auto=format&fit=crop&q=80&w=1200',
        location: 'Kolkata, WB',
        status: 'casting',
        budgetRange: '₹25L - ₹50L',
        featured: false,
        createdAt: new Date().toISOString()
      }
    ];

    // 5. Vacancies
    this.vacancies = [
      {
        id: 'vac_1',
        projectId: 'prj_1',
        roleName: 'Actor',
        requiredSkills: ['Method Acting', 'Action Sequences', 'Hindi Fluency'],
        experienceLevel: '3-5 Years',
        location: 'Varanasi',
        budget: '₹12,00,000 per project',
        auditionDetails: 'Submit a 2-minute monologue portraying an intense interrogation scene.',
        deadline: '2026-09-15',
        status: 'open',
        createdAt: new Date().toISOString()
      },
      {
        id: 'vac_2',
        projectId: 'prj_1',
        roleName: 'Cinematographer',
        requiredSkills: ['ARRI Alexa', 'Low-Light Lighting', 'Handheld Rigging'],
        experienceLevel: '5-10 Years',
        location: 'Varanasi & Mumbai',
        budget: '₹18,00,000 package',
        auditionDetails: 'Share showreel links featuring moody night exteriors and fire-lit scenes.',
        deadline: '2026-09-01',
        status: 'open',
        createdAt: new Date().toISOString()
      },
      {
        id: 'vac_3',
        projectId: 'prj_2',
        roleName: 'VFX Artist',
        requiredSkills: ['Unreal Engine 5', 'Nuke Compositing', 'Cyberpunk Environments'],
        experienceLevel: '5-10 Years',
        location: 'Remote / Bengaluru',
        budget: '₹25,00,000 project contract',
        auditionDetails: 'Provide breakdown reels of sci-fi hologram FX or futuristic city building.',
        deadline: '2026-08-30',
        status: 'open',
        createdAt: new Date().toISOString()
      },
      {
        id: 'vac_4',
        projectId: 'prj_2',
        roleName: 'Actress',
        requiredSkills: ['Stunt Work', 'Emotional Depth', 'English & Hindi'],
        experienceLevel: '3-5 Years',
        location: 'Bengaluru',
        budget: '₹15,00,000 per project',
        auditionDetails: 'Perform a sci-fi rogue hacker monologue with high energy.',
        deadline: '2026-09-10',
        status: 'open',
        createdAt: new Date().toISOString()
      },
      {
        id: 'vac_5',
        projectId: 'prj_3',
        roleName: 'Music Director',
        requiredSkills: ['Orchestral Composition', 'Sound Design', 'Violin Arrangements'],
        experienceLevel: '3-5 Years',
        location: 'Kolkata / Remote',
        budget: '₹5,00,000',
        auditionDetails: 'Upload an original 60-second acoustic composition evoke quiet emotion.',
        deadline: '2026-09-20',
        status: 'open',
        createdAt: new Date().toISOString()
      }
    ];

    // 6. Applications
    this.applications = [
      {
        id: 'app_1',
        vacancyId: 'vac_1',
        projectId: 'prj_1',
        talentUserId: 'usr_talent_1',
        coverMessage: 'I am extremely passionate about the script for Shadows over Varanasi. Trained in action choreography and fluent in dramatic monologue.',
        auditionVideoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4',
        portfolioHighlights: ['Action Drama Showreel 2026', 'Headshots & Studio Stills'],
        status: 'shortlisted',
        appliedAt: new Date().toISOString()
      },
      {
        id: 'app_2',
        vacancyId: 'vac_4',
        projectId: 'prj_2',
        talentUserId: 'usr_talent_2',
        coverMessage: 'I love the cyberpunk aesthetic of Neon Odyssey 2099! My background in dance allows me to execute intricate stunt and combat scenes.',
        auditionVideoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ElephantsDream.mp4',
        portfolioHighlights: ['Bharatanatyam Classical Fusion Reel'],
        status: 'pending',
        appliedAt: new Date().toISOString()
      },
      {
        id: 'app_3',
        vacancyId: 'vac_2',
        projectId: 'prj_1',
        talentUserId: 'usr_talent_3',
        coverMessage: 'I have shot extensive night exteriors in historical locations using ARRI systems. My reel reflects the exact aesthetic needed.',
        auditionVideoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4',
        portfolioHighlights: ['Neon Nights — Cinematography Reel'],
        status: 'selected',
        appliedAt: new Date().toISOString()
      },
      {
        id: 'app_4',
        vacancyId: 'vac_3',
        projectId: 'prj_2',
        talentUserId: 'usr_talent_4',
        coverMessage: 'Experienced in Unreal Engine 5 virtual production & Nuke compositing. Would love to lead the visual effects on Neo-Delhi scenes.',
        auditionVideoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ElephantsDream.mp4',
        portfolioHighlights: ['Dragon CGI FX Breakdown'],
        status: 'pending',
        appliedAt: new Date().toISOString()
      }
    ];

    // 7. Messages
    this.messages = [
      {
        id: 'msg_1',
        conversationId: 'usr_prod_1_usr_talent_1',
        senderId: 'usr_prod_1',
        recipientId: 'usr_talent_1',
        projectId: 'prj_1',
        vacancyId: 'vac_1',
        text: 'Hi Aarav, we loved your monologue submission for Shadows over Varanasi! Would you be available for a live callback on Zoom this Thursday?',
        isRead: true,
        createdAt: new Date(Date.now() - 3600000 * 5).toISOString()
      },
      {
        id: 'msg_2',
        conversationId: 'usr_prod_1_usr_talent_1',
        senderId: 'usr_talent_1',
        recipientId: 'usr_prod_1',
        projectId: 'prj_1',
        vacancyId: 'vac_1',
        text: 'Thank you so much Karan Johar Productions! Absolutely, Thursday works great for me. Please share the meeting link.',
        isRead: true,
        createdAt: new Date(Date.now() - 3600000 * 2).toISOString()
      }
    ];

    // 8. Notifications
    this.notifications = [
      {
        id: 'notif_1',
        recipientId: 'usr_talent_1',
        type: 'application_status',
        title: 'Application Shortlisted!',
        message: 'Your application for Lead Male Protagonist in Shadows over Varanasi has been shortlisted.',
        link: '/applications',
        isRead: false,
        createdAt: new Date(Date.now() - 3600000 * 5).toISOString()
      },
      {
        id: 'notif_2',
        recipientId: 'usr_talent_1',
        type: 'new_message',
        title: 'New Message from Karan Johar Productions',
        message: 'We loved your monologue submission! Would you be available for a live callback...',
        link: '/messages',
        isRead: false,
        createdAt: new Date(Date.now() - 3600000 * 2).toISOString()
      },
      {
        id: 'notif_3',
        recipientId: 'usr_talent_2',
        type: 'new_vacancy',
        title: 'Matching Role Posted!',
        message: 'A new role "Sci-Fi Lead Actress" matching your profile was posted for Neon Odyssey 2099.',
        link: '/projects/prj_2',
        isRead: true,
        createdAt: new Date(Date.now() - 3600000 * 24).toISOString()
      }
    ];

    // 9. Reports
    this.reports = [
      {
        id: 'rep_1',
        reporterId: 'usr_talent_2',
        targetType: 'vacancy',
        targetId: 'vac_5',
        reason: 'Suspicious audition deposit requested (Flagged for review)',
        status: 'pending',
        createdAt: new Date(Date.now() - 3600000 * 48).toISOString()
      }
    ];
  }
}

export const store = new CinePrimeStore();
