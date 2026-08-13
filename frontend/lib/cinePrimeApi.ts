const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';

export interface User {
  id: string;
  name: string;
  email: string;
  role: 'talent' | 'project_admin' | 'super_admin';
  isVerified: boolean;
  avatar: string;
}

export interface Profile {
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
}

export interface PortfolioItem {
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

export interface Project {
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
  featured?: boolean;
  creator?: { id: string; name: string; avatar: string; isVerified?: boolean };
  vacancies?: Vacancy[];
  vacancyCount?: number;
  createdAt: string;
}

export interface Vacancy {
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
  project?: {
    id: string;
    title: string;
    projectType: string;
    posterUrl: string;
    createdBy: string;
  };
  createdAt: string;
}

export interface Application {
  id: string;
  vacancyId: string;
  projectId: string;
  talentUserId: string;
  coverMessage: string;
  auditionVideoUrl?: string;
  portfolioHighlights?: string[];
  status: 'pending' | 'shortlisted' | 'rejected' | 'selected';
  appliedAt: string;
  vacancy?: Vacancy;
  project?: Project;
  talent?: User;
  profile?: Profile;
  portfolios?: PortfolioItem[];
}

export interface MessageItem {
  id: string;
  conversationId: string;
  senderId: string;
  recipientId: string;
  projectId?: string;
  vacancyId?: string;
  text: string;
  isRead: boolean;
  createdAt: string;
}

export interface Conversation {
  conversationId: string;
  otherUser?: User;
  project?: { id: string; title: string };
  lastMessage: MessageItem;
  unreadCount: number;
}

export interface NotificationItem {
  id: string;
  recipientId: string;
  type: 'application_status' | 'new_vacancy' | 'new_message' | 'deadline_alert' | 'verification_update';
  title: string;
  message: string;
  link?: string;
  isRead: boolean;
  createdAt: string;
}

class CinePrimeApi {
  private getToken(): string | null {
    if (typeof window !== 'undefined') {
      return localStorage.getItem('cineprime_token');
    }
    return null;
  }

  public setToken(token: string) {
    if (typeof window !== 'undefined') {
      localStorage.setItem('cineprime_token', token);
    }
  }

  public clearToken() {
    if (typeof window !== 'undefined') {
      localStorage.removeItem('cineprime_token');
      localStorage.removeItem('cineprime_user');
    }
  }

  private async request(endpoint: string, options: RequestInit = {}) {
    const token = this.getToken();
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      ...(options.headers as Record<string, string> || {})
    };

    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }

    try {
      const response = await fetch(`${API_BASE_URL}${endpoint}`, {
        ...options,
        headers
      });

      const data = await response.json();
      return data;
    } catch (error: any) {
      console.warn(`API call failed for ${endpoint}:`, error.message);
      // Fallback mock handling if server is offline
      return { success: false, error: 'Network request failed. Operating in offline/cached mode.' };
    }
  }

  // Auth Endpoints
  public async login(email: string, password: string) {
    return this.request('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password })
    });
  }

  public async register(name: string, email: string, password: string, role: string) {
    return this.request('/auth/register', {
      method: 'POST',
      body: JSON.stringify({ name, email, password, role })
    });
  }

  public async getMe() {
    return this.request('/auth/me');
  }

  // Profile & Portfolio
  public async getProfileMe() {
    return this.request('/profile/me');
  }

  public async updateProfile(data: Partial<Profile> & { name?: string; avatar?: string }) {
    return this.request('/profile/me', {
      method: 'PUT',
      body: JSON.stringify(data)
    });
  }

  public async getPublicProfile(userId: string) {
    return this.request(`/profile/${userId}`);
  }

  public async searchTalents(params: Record<string, string> = {}) {
    const queryStr = new URLSearchParams(params).toString();
    return this.request(`/talents/search/list?${queryStr}`);
  }

  public async addPortfolio(item: { title: string; type: string; url: string; thumbnailUrl?: string; description?: string; featured?: boolean }) {
    return this.request('/profile/portfolio', {
      method: 'POST',
      body: JSON.stringify(item)
    });
  }

  public async deletePortfolio(id: string) {
    return this.request(`/profile/portfolio/${id}`, {
      method: 'DELETE'
    });
  }

  // Projects & Vacancies
  public async getProjects(params: Record<string, string> = {}) {
    const queryStr = new URLSearchParams(params).toString();
    return this.request(`/projects?${queryStr}`);
  }

  public async getProjectDetails(id: string) {
    return this.request(`/projects/${id}`);
  }

  public async createProject(data: Partial<Project>) {
    return this.request('/projects', {
      method: 'POST',
      body: JSON.stringify(data)
    });
  }

  public async updateProject(id: string, data: Partial<Project>) {
    return this.request(`/projects/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data)
    });
  }

  public async deleteProject(id: string) {
    return this.request(`/projects/${id}`, {
      method: 'DELETE'
    });
  }

  public async getVacancies(params: Record<string, string> = {}) {
    const queryStr = new URLSearchParams(params).toString();
    return this.request(`/vacancies/vacancies/all?${queryStr}`);
  }

  public async createVacancy(data: Partial<Vacancy>) {
    return this.request('/vacancies/vacancies', {
      method: 'POST',
      body: JSON.stringify(data)
    });
  }

  // Applications
  public async applyForVacancy(data: { vacancyId: string; projectId: string; coverMessage: string; auditionVideoUrl?: string; portfolioHighlights?: string[] }) {
    return this.request('/applications', {
      method: 'POST',
      body: JSON.stringify(data)
    });
  }

  public async getMyApplications() {
    return this.request('/applications/my');
  }

  public async getProjectApplications(projectId: string) {
    return this.request(`/applications/project/${projectId}`);
  }

  public async updateApplicationStatus(applicationId: string, status: 'pending' | 'shortlisted' | 'rejected' | 'selected') {
    return this.request(`/applications/${applicationId}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status })
    });
  }

  // Messages
  public async getConversations() {
    return this.request('/messages/conversations');
  }

  public async getMessagesWithUser(otherUserId: string) {
    return this.request(`/messages/${otherUserId}`);
  }

  public async sendMessage(data: { recipientId: string; text: string; projectId?: string; vacancyId?: string }) {
    return this.request('/messages', {
      method: 'POST',
      body: JSON.stringify(data)
    });
  }

  // Notifications
  public async getNotifications() {
    return this.request('/notifications');
  }

  public async markNotificationRead(id: string) {
    return this.request(`/notifications/${id}/read`, { method: 'PATCH' });
  }

  public async markAllNotificationsRead() {
    return this.request('/notifications/read-all', { method: 'PATCH' });
  }

  // AI Matching
  public async getAIMatchScore(vacancyId: string) {
    return this.request('/ai/match-score', {
      method: 'POST',
      body: JSON.stringify({ vacancyId })
    });
  }

  public async getAIRoleRecommendations() {
    return this.request('/ai/role-recommendation', { method: 'POST' });
  }

  // Admin
  public async getAdminAnalytics() {
    return this.request('/admin/analytics');
  }

  public async getAdminUsers() {
    return this.request('/admin/users');
  }

  public async toggleUserVerification(id: string, isVerified: boolean, verificationStatus?: string) {
    return this.request(`/admin/users/${id}/verify`, {
      method: 'PATCH',
      body: JSON.stringify({ isVerified, verificationStatus })
    });
  }
}

export const api = new CinePrimeApi();
