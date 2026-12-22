import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Calendar, CheckCircle2, FileText, MapPin, Sparkles, XCircle } from 'lucide-react';
import { applicationsApi, interviewsApi, resumesApi } from '../../api/services';
import { extractErrorMessage } from '../../api/client';
import { useToast } from '../../context/ToastContext';
import type { Application, Interview } from '../../types';
import { Badge, ErrorBanner, PageHeader, Skeleton } from '../../components/ui';
import {
  formatDateTime,
  getApplicationBadgeClass,
  getInterviewBadgeClass,
  getMatchBadgeClass,
  humanizeEnum,
} from '../../utils/format';

export function ApplicationDetailsPage() {
  const { id } = useParams<{ id: string }>();
  const toast = useToast();
  const [app, setApp] = useState<Application | null>(null);
  const [interviews, setInterviews] = useState<Interview[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!id) return;
    setLoading(true);
    Promise.all([applicationsApi.getById(Number(id)), interviewsApi.forApplication(Number(id))])
      .then(([a, ivs]) => {
        setApp(a);
        setInterviews(ivs);
      })
      .catch((err) => setError(extractErrorMessage(err)))
      .finally(() => setLoading(false));
  }, [id]);

  const handleWithdraw = async () => {
    if (!app || !window.confirm('Withdraw this application?')) return;
    try {
      const updated = await applicationsApi.withdraw(app.id);
      setApp(updated);
      toast.success('Application withdrawn.');
    } catch (err) {
      toast.error(extractErrorMessage(err));
    }
  };

  if (loading) return <Skeleton className="h-72 w-full" />;
  if (error || !app) return <ErrorBanner message={error || 'Application not found.'} />;

  return (
    <div className="max-w-4xl space-y-6">
      <PageHeader
        title={app.jobTitle}
        subtitle={`${app.companyName} · ${app.jobLocation}`}
        breadcrumbs={[
          { label: 'Candidate', to: '/candidate/dashboard' },
          { label: 'Applications', to: '/candidate/applications' },
          { label: 'Details' },
        ]}
        action={
          <div className="flex items-center gap-2">
            <Badge className={`${getApplicationBadgeClass(app.status)} !text-sm !px-3 !py-1`}>
              {humanizeEnum(app.status)}
            </Badge>
            {app.status !== 'WITHDRAWN' && app.status !== 'REJECTED' && app.status !== 'OFFERED' && (
              <button onClick={handleWithdraw} className="btn-secondary !text-red-600 !border-red-200 hover:!bg-red-50">
                Withdraw
              </button>
            )}
          </div>
        }
      />

      <div className="card p-6 space-y-4">
        <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-slate-600">
          <span className="inline-flex items-center gap-1.5"><MapPin className="h-4 w-4 text-slate-400" /> {app.jobLocation}</span>
          <span>Applied {formatDateTime(app.appliedAt)}</span>
          <Badge className={getMatchBadgeClass(app.matchScore, app.matchLevel)}>
            <Sparkles className="mr-1 h-3 w-3" /> {app.matchScore}% Skill Match
          </Badge>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-3 border-t border-slate-100 text-sm">
          <div>
            <h3 className="font-semibold text-emerald-700 mb-1.5 flex items-center gap-1">
              <CheckCircle2 className="h-4 w-4" /> Matched Skills
            </h3>
            <div className="flex flex-wrap gap-1.5">
              {app.matchedSkills?.length ? (
                app.matchedSkills.map((s) => <Badge key={s} className="bg-emerald-50 text-emerald-700 ring-emerald-200">{s}</Badge>)
              ) : (
                <span className="text-xs text-slate-500">None</span>
              )}
            </div>
          </div>
          <div>
            <h3 className="font-semibold text-slate-700 mb-1.5 flex items-center gap-1">
              <XCircle className="h-4 w-4 text-amber-500" /> Missing Skills
            </h3>
            <div className="flex flex-wrap gap-1.5">
              {app.missingSkills?.length ? (
                app.missingSkills.map((s) => <Badge key={s} className="bg-amber-50 text-amber-700 ring-amber-200">{s}</Badge>)
              ) : (
                <span className="text-xs text-emerald-700">All listed skills matched</span>
              )}
            </div>
          </div>
        </div>

        {app.resumeId && (
          <div className="pt-3 border-t border-slate-100 flex items-center justify-between">
            <span className="inline-flex items-center gap-2 text-sm text-slate-700">
              <FileText className="h-4 w-4 text-red-500" /> {app.resumeFileName}
            </span>
            <button
              onClick={() => resumesApi.download(app.resumeId!, app.resumeFileName || 'resume.pdf')}
              className="btn-secondary !py-1.5 !px-3"
            >
              Download PDF
            </button>
          </div>
        )}

        {app.coverLetter && (
          <div className="pt-3 border-t border-slate-100">
            <h3 className="text-sm font-semibold text-slate-900 mb-1">Your Cover Letter</h3>
            <p className="text-sm text-slate-600 whitespace-pre-line">{app.coverLetter}</p>
          </div>
        )}

        <div className="pt-2">
          <Link to={`/jobs/${app.jobId}`} className="text-sm font-semibold text-blue-600 hover:underline">
            View Original Job Posting →
          </Link>
        </div>
      </div>

      {/* Scheduled Interviews */}
      <div className="card p-6 space-y-4">
        <h2 className="flex items-center gap-2 text-base font-semibold text-slate-900">
          <Calendar className="h-4 w-4 text-blue-600" /> Interviews
        </h2>
        {interviews.length === 0 ? (
          <p className="text-sm text-slate-500">No interviews have been scheduled for this application yet.</p>
        ) : (
          <div className="space-y-3">
            {interviews.map((iv) => (
              <div key={iv.id} className="rounded-lg border border-slate-200 p-4 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-semibold text-slate-900">{formatDateTime(iv.scheduledAt)} ({iv.durationMinutes} min)</span>
                  <Badge className={getInterviewBadgeClass(iv.status)}>{humanizeEnum(iv.status)}</Badge>
                </div>
                <div className="text-xs text-slate-600">
                  Mode: <span className="font-medium">{humanizeEnum(iv.mode)}</span>
                  {iv.interviewerName && ` · Interviewer: ${iv.interviewerName}`}
                </div>
                {iv.meetingLinkOrLocation && (
                  <div className="text-xs text-blue-600 break-all">
                    {iv.meetingLinkOrLocation.startsWith('http') ? (
                      <a href={iv.meetingLinkOrLocation} target="_blank" rel="noreferrer" className="hover:underline">
                        {iv.meetingLinkOrLocation}
                      </a>
                    ) : (
                      iv.meetingLinkOrLocation
                    )}
                  </div>
                )}
                {iv.notes && <p className="text-xs text-slate-600 bg-slate-50 rounded p-2">{iv.notes}</p>}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
