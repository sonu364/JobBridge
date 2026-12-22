import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Briefcase, Edit3, FileText, GraduationCap, Link as LinkIcon, MapPin } from 'lucide-react';
import { candidateApi } from '../../api/services';
import { extractErrorMessage } from '../../api/client';
import type { CandidateProfile } from '../../types';
import { Badge, ErrorBanner, PageHeader, Skeleton } from '../../components/ui';
import { humanizeEnum, parseJsonArray } from '../../utils/format';

interface EducationEntry {
  degree?: string;
  institution?: string;
  year?: string;
  grade?: string;
}

interface ExperienceEntry {
  role?: string;
  company?: string;
  duration?: string;
  description?: string;
}

export function CandidateProfilePage() {
  const [profile, setProfile] = useState<CandidateProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    candidateApi
      .profile()
      .then(setProfile)
      .catch((err) => setError(extractErrorMessage(err)))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-32 w-full" />
        <Skeleton className="h-48 w-full" />
      </div>
    );
  }

  if (error || !profile) return <ErrorBanner message={error || 'Profile not found.'} />;

  const education = parseJsonArray<EducationEntry>(profile.educationDetails);
  const experience = parseJsonArray<ExperienceEntry>(profile.workExperienceDetails);

  return (
    <div className="max-w-4xl space-y-6">
      <PageHeader
        title="My Profile"
        subtitle={`Profile completion: ${profile.profileCompletion}%`}
        breadcrumbs={[{ label: 'Candidate', to: '/candidate/dashboard' }, { label: 'Profile' }]}
        action={
          <Link to="/candidate/profile/edit" className="btn-primary">
            <Edit3 className="h-4 w-4" /> Edit Profile
          </Link>
        }
      />

      <div className="card p-6">
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
          <div className="flex items-start gap-4">
            <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-slate-900 text-lg font-bold text-white">
              {profile.fullName.split(' ').map((p) => p[0]).join('').slice(0, 2).toUpperCase()}
            </div>
            <div>
              <h2 className="text-xl font-bold text-slate-900">{profile.fullName}</h2>
              <p className="text-sm text-slate-600 mt-0.5">{profile.headline || 'Add a professional headline'}</p>
              <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-500">
                {profile.location && (
                  <span className="inline-flex items-center gap-1"><MapPin className="h-3.5 w-3.5" /> {profile.location}</span>
                )}
                <span>{profile.email}</span>
                {profile.phone && <span>{profile.phone}</span>}
              </div>
            </div>
          </div>
          {profile.openToWork && (
            <Badge className="bg-emerald-50 text-emerald-700 ring-emerald-200">Open to Work</Badge>
          )}
        </div>

        {profile.bio && (
          <p className="mt-5 text-sm text-slate-600 leading-relaxed border-t border-slate-100 pt-4">{profile.bio}</p>
        )}

        {(profile.linkedinUrl || profile.githubUrl || profile.portfolioUrl) && (
          <div className="mt-4 flex flex-wrap gap-4 text-xs font-medium text-blue-600">
            {profile.linkedinUrl && (
              <a href={profile.linkedinUrl} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 hover:underline">
                <LinkIcon className="h-3.5 w-3.5" /> LinkedIn
              </a>
            )}
            {profile.githubUrl && (
              <a href={profile.githubUrl} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 hover:underline">
                <LinkIcon className="h-3.5 w-3.5" /> GitHub
              </a>
            )}
            {profile.portfolioUrl && (
              <a href={profile.portfolioUrl} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 hover:underline">
                <LinkIcon className="h-3.5 w-3.5" /> Portfolio
              </a>
            )}
          </div>
        )}
      </div>

      {/* Skills */}
      <div className="card p-6">
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-base font-semibold text-slate-900">Technical Skills</h3>
          <Link to="/candidate/profile/edit" className="text-xs font-semibold text-blue-600 hover:underline">Manage →</Link>
        </div>
        {profile.skills.length === 0 ? (
          <p className="text-sm text-slate-500">No skills added yet. Add skills to receive job match scores.</p>
        ) : (
          <div className="flex flex-wrap gap-2">
            {profile.skills.map((s) => (
              <Badge key={s.id} className="bg-blue-50 text-blue-700 ring-blue-200">
                {s.name} · {humanizeEnum(s.proficiency)}
              </Badge>
            ))}
          </div>
        )}
      </div>

      {/* Experience */}
      <div className="card p-6">
        <h3 className="flex items-center gap-2 text-base font-semibold text-slate-900 mb-3">
          <Briefcase className="h-4 w-4 text-blue-600" /> Work Experience
        </h3>
        {experience.length === 0 ? (
          <p className="text-sm text-slate-500">No work experience added yet.</p>
        ) : (
          <div className="space-y-4">
            {experience.map((exp, idx) => (
              <div key={idx} className="border-l-2 border-blue-200 pl-4">
                <div className="text-sm font-semibold text-slate-900">{exp.role}</div>
                <div className="text-xs text-slate-500">{exp.company} · {exp.duration}</div>
                {exp.description && <p className="mt-1 text-sm text-slate-600">{exp.description}</p>}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Education */}
      <div className="card p-6">
        <h3 className="flex items-center gap-2 text-base font-semibold text-slate-900 mb-3">
          <GraduationCap className="h-4 w-4 text-blue-600" /> Education
        </h3>
        {education.length === 0 ? (
          <p className="text-sm text-slate-500">No education entries added yet.</p>
        ) : (
          <div className="space-y-3">
            {education.map((edu, idx) => (
              <div key={idx} className="border-l-2 border-slate-200 pl-4">
                <div className="text-sm font-semibold text-slate-900">{edu.degree}</div>
                <div className="text-xs text-slate-500">
                  {edu.institution} {edu.year && `· ${edu.year}`} {edu.grade && `· ${edu.grade}`}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Resumes Shortcut */}
      <div className="card p-6 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <FileText className="h-5 w-5 text-blue-600" />
          <div>
            <div className="text-sm font-semibold text-slate-900">Resumes</div>
            <div className="text-xs text-slate-500">{profile.resumes.length} PDF resume(s) uploaded</div>
          </div>
        </div>
        <Link to="/candidate/resumes" className="btn-secondary">Manage Resumes</Link>
      </div>
    </div>
  );
}
