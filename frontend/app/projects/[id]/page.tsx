'use client';

import React, { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { 
  Film, 
  MapPin, 
  Calendar, 
  ShieldCheck, 
  Sparkles, 
  User as UserIcon, 
  CheckCircle2, 
  Send, 
  X, 
  AlertCircle,
  Zap,
  Briefcase
} from 'lucide-react';
import { api, Project, Vacancy } from '@/lib/cinePrimeApi';

export default function ProjectDetailsPage() {
  const params = useParams();
  const router = useRouter();
  const id = params.id as string;

  const [project, setProject] = useState<Project | null>(null);
  const [selectedVacancy, setSelectedVacancy] = useState<Vacancy | null>(null);
  const [showApplyModal, setShowApplyModal] = useState(false);
  const [coverMessage, setCoverMessage] = useState('');
  const [auditionVideoUrl, setAuditionVideoUrl] = useState('');
  const [aiScore, setAiScore] = useState<number | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  useEffect(() => {
    fetchProject();
  }, [id]);

  const fetchProject = async () => {
    const res = await api.getProjectDetails(id);
    if (res.success && res.project) {
      setProject(res.project);
    }
  };

  const handleOpenApplyModal = async (vac: Vacancy) => {
    setSelectedVacancy(vac);
    setShowApplyModal(true);
    setError('');
    setSuccessMsg('');
    setCoverMessage(`I am highly interested in applying for the role of ${vac.roleName} in ${project?.title}. My background matches your requirements.`);
    
    // Calculate AI Match score
    const scoreRes = await api.getAIMatchScore(vac.id);
    if (scoreRes.success && scoreRes.matchScore) {
      setAiScore(scoreRes.matchScore);
    }
  };

  const handleSubmitApplication = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedVacancy || !project) return;
    setSubmitting(true);
    setError('');

    try {
      const res = await api.applyForVacancy({
        vacancyId: selectedVacancy.id,
        projectId: project.id,
        coverMessage,
        auditionVideoUrl
      });

      if (res.success) {
        setSuccessMsg('Application submitted successfully! Track status in My Applications.');
        setTimeout(() => {
          setShowApplyModal(false);
          router.push('/applications');
        }, 1200);
      } else {
        setError(res.error || 'Failed to submit application.');
      }
    } catch (err: any) {
      setError(err.message || 'Submission failed.');
    } finally {
      setSubmitting(false);
    }
  };

  if (!project) {
    return (
      <div className="min-h-[70vh] flex items-center justify-center text-gray-400 text-sm">
        Loading project details...
      </div>
    );
  }

  return (
    <div className="min-h-screen py-10 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto space-y-10">
      
      {/* Project Banner & Hero */}
      <div className="relative rounded-3xl overflow-hidden glass-card border-white/10 shadow-2xl">
        <div className="h-64 sm:h-80 w-full relative">
          <img 
            src={project.bannerUrl || project.posterUrl} 
            alt={project.title} 
            className="w-full h-full object-cover" 
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0A0A0E] via-[#0A0A0E]/60 to-transparent"></div>
        </div>

        <div className="p-6 sm:p-10 -mt-24 relative z-10 space-y-6">
          <div className="flex flex-col md:flex-row items-start md:items-end justify-between gap-6">
            
            <div className="flex items-end gap-6">
              <img 
                src={project.posterUrl} 
                alt={project.title} 
                className="w-28 h-40 sm:w-36 sm:h-52 rounded-2xl object-cover border-2 border-[#D4AF37] shadow-2xl shrink-0" 
              />
              <div className="space-y-2">
                <span className="px-3 py-1 rounded-full bg-[#E50914] text-white text-xs font-bold uppercase tracking-wider font-mono">
                  {project.projectType.replace('_', ' ')}
                </span>
                <h1 className="text-3xl sm:text-5xl font-black text-white">{project.title}</h1>
                <p className="text-xs text-amber-300 font-semibold flex items-center gap-2">
                  <MapPin className="w-4 h-4 text-[#D4AF37]" /> {project.location}
                  <span>•</span>
                  <span className="font-mono text-gray-300">Budget: {project.budgetRange}</span>
                </p>
              </div>
            </div>

            {project.creator && (
              <div className="glass-card-gold p-4 rounded-2xl border-[#D4AF37]/30 flex items-center gap-3">
                <img src={project.creator.avatar} alt={project.creator.name} className="w-10 h-10 rounded-full object-cover border border-[#D4AF37]" />
                <div>
                  <div className="text-xs font-bold text-white flex items-center gap-1">
                    {project.creator.name} {project.creator.isVerified && <ShieldCheck className="w-3.5 h-3.5 text-[#D4AF37]" />}
                  </div>
                  <div className="text-[10px] text-gray-400">Production House / Recruiter</div>
                </div>
              </div>
            )}

          </div>

          {/* Synopsis */}
          <div className="pt-4 border-t border-white/10 space-y-2">
            <h3 className="text-sm font-bold uppercase text-[#D4AF37] font-mono tracking-wider">Synopsis</h3>
            <p className="text-sm text-gray-300 leading-relaxed font-light">{project.synopsis}</p>
          </div>
        </div>
      </div>

      {/* Open Vacancies Section */}
      <div className="space-y-6">
        <div className="flex items-center justify-between border-b border-white/10 pb-4">
          <h2 className="text-2xl font-extrabold text-white flex items-center gap-2">
            <Briefcase className="w-6 h-6 text-[#D4AF37]" /> Casting Calls & Open Vacancies ({project.vacancies?.length || 0})
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {project.vacancies?.map(vac => (
            <div key={vac.id} className="glass-card-gold p-6 rounded-2xl border-[#D4AF37]/30 flex flex-col justify-between space-y-4 hover:border-[#D4AF37] transition-colors">
              <div className="space-y-3">
                <div className="flex items-start justify-between">
                  <div>
                    <span className="px-2.5 py-0.5 rounded bg-amber-500/20 text-amber-300 text-xs font-bold font-mono uppercase border border-amber-500/30">
                      {vac.roleName}
                    </span>
                    <h3 className="text-lg font-bold text-white mt-1">Role: {vac.roleName}</h3>
                  </div>
                  <span className="text-xs font-bold font-mono text-amber-300 bg-black/40 px-3 py-1 rounded-lg border border-amber-500/20">
                    {vac.budget}
                  </span>
                </div>

                <div className="text-xs text-gray-300 bg-black/30 p-3 rounded-xl border border-white/5 space-y-1">
                  <span className="font-semibold text-amber-300 block">Audition Instructions:</span>
                  <p>{vac.auditionDetails}</p>
                </div>

                <div className="flex flex-wrap gap-1.5">
                  {vac.requiredSkills.map((sk, idx) => (
                    <span key={idx} className="px-2 py-0.5 rounded bg-white/5 text-[11px] text-gray-300 border border-white/10">
                      {sk}
                    </span>
                  ))}
                </div>
              </div>

              <div className="pt-3 border-t border-white/10 flex items-center justify-between">
                <span className="text-xs text-gray-400 flex items-center gap-1">
                  <Calendar className="w-3.5 h-3.5 text-red-400" /> Deadline: {vac.deadline}
                </span>

                <button 
                  onClick={() => handleOpenApplyModal(vac)}
                  className="btn-gold px-5 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 shadow-md"
                >
                  Apply for {vac.roleName}
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Apply Modal */}
      {showApplyModal && selectedVacancy && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4">
          <div className="glass-card p-6 sm:p-8 rounded-3xl max-w-lg w-full border-[#D4AF37]/50 shadow-2xl relative space-y-5 animate-fade-in">
            
            <button 
              onClick={() => setShowApplyModal(false)} 
              className="absolute top-4 right-4 text-gray-400 hover:text-white p-2"
            >
              <X className="w-5 h-5" />
            </button>

            <div>
              <span className="text-xs text-amber-400 font-mono uppercase font-bold">Audition Application</span>
              <h3 className="text-xl font-bold text-white">Apply for {selectedVacancy.roleName}</h3>
              <p className="text-xs text-gray-400">{project.title}</p>
            </div>

            {aiScore && (
              <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-between text-xs text-amber-300">
                <span className="flex items-center gap-1.5 font-semibold">
                  <Zap className="w-4 h-4 text-[#D4AF37]" /> AI Match Score for your Profile:
                </span>
                <span className="text-base font-black font-mono">{aiScore}% Match</span>
              </div>
            )}

            {error && (
              <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/30 text-red-300 text-xs flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            {successMsg && (
              <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-xs flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>{successMsg}</span>
              </div>
            )}

            <form onSubmit={handleSubmitApplication} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-gray-300 mb-1">Cover Note to Recruiter</label>
                <textarea 
                  rows={4}
                  required
                  value={coverMessage}
                  onChange={(e) => setCoverMessage(e.target.value)}
                  className="w-full bg-[#0A0A0E] border border-white/10 focus:border-[#D4AF37] rounded-xl p-3 text-xs text-white focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-300 mb-1">Audition Reel / Video Link (Optional)</label>
                <input 
                  type="text" 
                  value={auditionVideoUrl}
                  onChange={(e) => setAuditionVideoUrl(e.target.value)}
                  placeholder="https://youtube.com/watch?v=... or Vimeo reel"
                  className="w-full bg-[#0A0A0E] border border-white/10 focus:border-[#D4AF37] rounded-xl p-2.5 text-xs text-white focus:outline-none"
                />
              </div>

              <button 
                type="submit" 
                disabled={submitting}
                className="w-full btn-gold py-3 rounded-xl text-xs font-bold flex items-center justify-center gap-2 shadow-lg"
              >
                {submitting ? 'Submitting Application...' : 'Submit Application'} <Send className="w-4 h-4" />
              </button>
            </form>

          </div>
        </div>
      )}

    </div>
  );
}
