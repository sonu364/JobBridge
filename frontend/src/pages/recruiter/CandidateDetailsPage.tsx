import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { Briefcase, Download, FileText, GraduationCap, Link as LinkIcon, MapPin } from 'lucide-react';
import { recruiterApi, resumesApi } from '../../api/services';
import { extractErrorMessage } from '../../api/client';
import type { CandidateProfile } from '../../types';
import { Badge, ErrorBanner, PageHeader, Skeleton } from '../../components/ui';
import { formatFileSize, humanizeEnum, parseJsonArray } from '../../utils/format';

export function CandidateDetailsPage() {
  const { id } = useParams<{ id: string }>();
  const [profile, setProfile] = useState<CandidateProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!id) return;
    recruiterApi
      .candidateDetails(Number(id))
      .then(setProfile)
      .catch((err) => setError(extractErrorMessage(err)))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return <Skeleton className="h-80 w-full" />;
  if (error || !profile) return <ErrorBanner message={error || 'Candidate not found.'} />;

  const education = parseJsonArray<{ degree?: string; institution?: string; year?: string; grade?: string }>(profile.educationDetails);
  const experience = parseJsonArray<{ role?: string; company?: string; duration?: string; description?: string }>(profile.workExperienceDetails);

  return (
    <div className="max-w-4xl space-y-6">
      <PageHeader
        title={profile.fullName}
        subtitle={profile.headline || 'Candidate Profile'}
        breadcrumbs={[
          { label: 'Recruiter', to: '/recruiter/dashboard' },
          { label: 'Applicants', to: '/recruiter/applicants' },
          { label: profile.fullName },
        ]}
      />

      <div className="card p-6 space-y-4">
        <div className="flex flex-wrap gap-x-5 gap-y-2 text-sm text-slate-600">
          <span>{profile.email}</span>
          {profile.phone && <span>{profile.phone}</span>}
          {profile.location && <span className="inline-flex items-center gap-1"><MapPin className="h-4 w-4 text-slate-400" /> {profile.location}</span>}
          <span>{profile.yearsOfExperience || 0} yr(s) experience</span>
        </div>
        {profile.bio && <p className="text-sm text-slate-600 leading-relaxed">{profile.bio}</p>}
        <div className="flex flex-wrap gap-4 text-xs font-semibold text-blue-600">
          {profile.linkedinUrl && <a href={profile.linkedinUrl} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 hover:underline"><LinkIcon className="h-3.5 w-3.5" /> LinkedIn</a>}
          {profile.githubUrl && <a href={profile.githubUrl} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 hover:underline"><LinkIcon className="h-3.5 w-3.5" /> GitHub</a>}
          {profile.portfolioUrl && <a href={profile.portfolioUrl} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 hover:underline"><LinkIcon className="h-3.5 w-3.5" /> Portfolio</a>}
        </div>
      </div>

      <div className="card p-6">
        <h3 className="text-base font-semibold text-slate-900 mb-3">Skills</h3>
        <div className="flex flex-wrap gap-2">
          {profile.skills.length === 0 ? (
            <span className="text-sm text-slate-500">No skills listed.</span>
          ) : (
            profile.skills.map((s) => (
              <Badge key={s.id} className="bg-blue-50 text-blue-700 ring-blue-200">
                {s.name} · {humanizeEnum(s.proficiency)}
              </Badge>
            ))
          )}
        </div>
      </div>

      {experience.length > 0 && (
        <div className="card p-6 space-y-3">
          <h3 className="flex items-center gap-2 text-base font-semibold text-slate-900"><Briefcase className="h-4 w-4 text-blue-600" /> Work Experience</h3>
          {experience.map((exp, i) => (
            <div key={i} className="border-l-2 border-blue-200 pl-4">
              <div className="text-sm font-semibold text-slate-900">{exp.role}</div>
              <div className="text-xs text-slate-500">{exp.company} · {exp.duration}</div>
              {exp.description && <p className="mt-1 text-sm text-slate-600">{exp.description}</p>}
            </div>
          ))}
        </div>
      )}

      {education.length > 0 && (
        <div className="card p-6 space-y-3">
          <h3 className="flex items-center gap-2 text-base font-semibold text-slate-900"><GraduationCap className="h-4 w-4 text-blue-600" /> Education</h3>
          {education.map((edu, i) => (
            <div key={i} className="border-l-2 border-slate-200 pl-4">
              <div className="text-sm font-semibold text-slate-900">{edu.degree}</div>
              <div className="text-xs text-slate-500">{edu.institution} {edu.year && `· ${edu.year}`} {edu.grade && `· ${edu.grade}`}</div>
            </div>
          ))}
        </div>
      )}

      <div className="card p-6 space-y-3">
        <h3 className="flex items-center gap-2 text-base font-semibold text-slate-900"><FileText className="h-4 w-4 text-blue-600" /> Uploaded Resumes</h3>
        {profile.resumes.length === 0 ? (
          <p className="text-sm text-slate-500">No PDF resumes uploaded.</p>
        ) : (
          profile.resumes.map((r) => (
            <div key={r.id} className="flex items-center justify-between rounded-lg border border-slate-200 p-3">
              <div>
                <div className="text-sm font-semibold text-slate-900">{r.originalFileName}</div>
                <div className="text-xs text-slate-500">{formatFileSize(r.fileSize)}</div>
              </div>
              <button onClick={() => resumesApi.download(r.id, r.originalFileName)} className="btn-secondary !py-1.5 !px-3">
                <Download className="h-3.5 w-3.5" /> Download PDF
              </button>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
