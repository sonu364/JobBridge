import { useCallback, useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Calendar, Download, Users } from 'lucide-react';
import { applicationsApi, interviewsApi, recruiterApi, resumesApi } from '../../api/services';
import { extractErrorMessage } from '../../api/client';
import { useToast } from '../../context/ToastContext';
import type { Application, ApplicationStatus, InterviewMode, Job } from '../../types';
import { Badge, EmptyState, ErrorBanner, Modal, PageHeader, Pagination, Skeleton } from '../../components/ui';
import {
  APPLICATION_STATUSES,
  formatDate,
  getApplicationBadgeClass,
  getMatchBadgeClass,
  humanizeEnum,
} from '../../utils/format';

export function ApplicantsManagementPage() {
  const [searchParams] = useSearchParams();
  const toast = useToast();

  const [jobs, setJobs] = useState<Job[]>([]);
  const [jobId, setJobId] = useState<string>(searchParams.get('jobId') || '');
  const [status, setStatus] = useState<ApplicationStatus | ''>('');
  const [apps, setApps] = useState<Application[]>([]);
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Status Modal
  const [activeApp, setActiveApp] = useState<Application | null>(null);
  const [nextStatus, setNextStatus] = useState<ApplicationStatus>('SHORTLISTED');
  const [recruiterNotes, setRecruiterNotes] = useState('');
  const [updating, setUpdating] = useState(false);

  // Schedule Interview Modal
  const [scheduleApp, setScheduleApp] = useState<Application | null>(null);
  const [scheduledAt, setScheduledAt] = useState('');
  const [durationMinutes, setDurationMinutes] = useState(45);
  const [mode, setMode] = useState<InterviewMode>('ONLINE');
  const [meetingLink, setMeetingLink] = useState('');
  const [interviewerName, setInterviewerName] = useState('');
  const [notes, setNotes] = useState('');
  const [scheduling, setScheduling] = useState(false);

  useEffect(() => {
    recruiterApi.myJobs('', 0, 50).then((r) => setJobs(r.content)).catch(() => {});
  }, []);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await applicationsApi.recruiter(jobId ? Number(jobId) : undefined, status, page, 10);
      setApps(res.content);
      setTotalPages(res.totalPages);
    } catch (err) {
      setError(extractErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [jobId, status, page]);

  useEffect(() => {
    load();
  }, [load]);

  const openStatusModal = (app: Application) => {
    setActiveApp(app);
    setNextStatus(app.status === 'APPLIED' ? 'SHORTLISTED' : app.status);
    setRecruiterNotes(app.recruiterNotes || '');
  };

  const handleUpdateStatus = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeApp) return;
    setUpdating(true);
    try {
      await applicationsApi.updateStatus(activeApp.id, { status: nextStatus, recruiterNotes });
      toast.success('Application status updated and candidate notified.');
      setActiveApp(null);
      load();
    } catch (err) {
      toast.error(extractErrorMessage(err));
    } finally {
      setUpdating(false);
    }
  };

  const handleScheduleInterview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!scheduleApp || !scheduledAt) return;
    setScheduling(true);
    try {
      await interviewsApi.schedule({
        applicationId: scheduleApp.id,
        scheduledAt: scheduledAt.length === 16 ? `${scheduledAt}:00` : scheduledAt,
        durationMinutes: Number(durationMinutes),
        mode,
        meetingLinkOrLocation: meetingLink,
        interviewerName,
        notes,
      });
      toast.success('Interview scheduled and candidate notified!');
      setScheduleApp(null);
      setScheduledAt('');
      setMeetingLink('');
      setInterviewerName('');
      setNotes('');
      load();
    } catch (err) {
      toast.error(extractErrorMessage(err));
    } finally {
      setScheduling(false);
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Applicants Management"
        subtitle="Filter candidates by job or stage, review skill matches, download resumes, and schedule interviews."
        breadcrumbs={[{ label: 'Recruiter', to: '/recruiter/dashboard' }, { label: 'Applicants' }]}
        action={
          <div className="flex flex-wrap gap-2">
            <select
              value={jobId}
              onChange={(e) => { setJobId(e.target.value); setPage(0); }}
              className="input-field !w-52"
            >
              <option value="">All Jobs</option>
              {jobs.map((j) => <option key={j.id} value={j.id}>{j.title}</option>)}
            </select>
            <select
              value={status}
              onChange={(e) => { setStatus(e.target.value as ApplicationStatus | ''); setPage(0); }}
              className="input-field !w-44"
            >
              <option value="">All Statuses</option>
              {APPLICATION_STATUSES.map((st) => <option key={st} value={st}>{humanizeEnum(st)}</option>)}
            </select>
          </div>
        }
      />

      {error && <ErrorBanner message={error} />}

      {loading ? (
        <Skeleton className="h-64 w-full" />
      ) : apps.length === 0 ? (
        <EmptyState
          icon={Users}
          title="No applicants found"
          description="Applicants for your published job postings will appear here."
        />
      ) : (
        <div className="card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold uppercase text-slate-500">
                <tr>
                  <th className="px-5 py-3">Candidate</th>
                  <th className="px-5 py-3">Job Role</th>
                  <th className="px-5 py-3">Skill Match</th>
                  <th className="px-5 py-3">Status</th>
                  <th className="px-5 py-3">Applied</th>
                  <th className="px-5 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {apps.map((app) => (
                  <tr key={app.id} className="hover:bg-slate-50/70">
                    <td className="px-5 py-4">
                      <Link to={`/recruiter/candidates/${app.candidateId}`} className="font-semibold text-slate-900 hover:text-blue-600">
                        {app.candidateName}
                      </Link>
                      <div className="text-xs text-slate-500">{app.candidateEmail}</div>
                    </td>
                    <td className="px-5 py-4 text-xs text-slate-700 font-medium">{app.jobTitle}</td>
                    <td className="px-5 py-4">
                      <Badge className={getMatchBadgeClass(app.matchScore)}>{app.matchScore}%</Badge>
                    </td>
                    <td className="px-5 py-4">
                      <Badge className={getApplicationBadgeClass(app.status)}>{humanizeEnum(app.status)}</Badge>
                    </td>
                    <td className="px-5 py-4 text-xs text-slate-500">{formatDate(app.appliedAt)}</td>
                    <td className="px-5 py-4 text-right whitespace-nowrap space-x-2">
                      {app.resumeId && (
                        <button
                          onClick={() => resumesApi.download(app.resumeId!, app.resumeFileName || 'resume.pdf')}
                          className="inline-flex items-center gap-1 text-xs font-semibold text-slate-600 hover:text-blue-600 cursor-pointer"
                          title="Download Resume"
                        >
                          <Download className="h-3.5 w-3.5" /> CV
                        </button>
                      )}
                      {app.status !== 'WITHDRAWN' && (
                        <>
                          <button
                            onClick={() => openStatusModal(app)}
                            className="text-xs font-semibold text-blue-600 hover:underline cursor-pointer"
                          >
                            Update
                          </button>
                          {app.status !== 'REJECTED' && (
                            <button
                              onClick={() => setScheduleApp(app)}
                              className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 hover:underline cursor-pointer"
                            >
                              <Calendar className="h-3.5 w-3.5" /> Interview
                            </button>
                          )}
                        </>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="px-5 pb-4">
            <Pagination page={page} totalPages={totalPages} onPageChange={setPage} />
          </div>
        </div>
      )}

      {/* Update Status Modal */}
      <Modal open={!!activeApp} title={`Update Status — ${activeApp?.candidateName}`} onClose={() => setActiveApp(null)}>
        <form onSubmit={handleUpdateStatus} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Application Stage</label>
            <select value={nextStatus} onChange={(e) => setNextStatus(e.target.value as ApplicationStatus)} className="input-field">
              {APPLICATION_STATUSES.filter((s) => s !== 'WITHDRAWN').map((st) => (
                <option key={st} value={st}>{humanizeEnum(st)}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Recruiter Notes</label>
            <textarea rows={4} value={recruiterNotes} onChange={(e) => setRecruiterNotes(e.target.value)} className="input-field" placeholder="Internal notes on candidate evaluation..." />
          </div>
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setActiveApp(null)} className="btn-secondary">Cancel</button>
            <button type="submit" disabled={updating} className="btn-primary">
              {updating ? 'Saving...' : 'Save Status'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Schedule Interview Modal */}
      <Modal open={!!scheduleApp} title={`Schedule Interview — ${scheduleApp?.candidateName}`} onClose={() => setScheduleApp(null)}>
        <form onSubmit={handleScheduleInterview} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Date & Time *</label>
              <input type="datetime-local" required value={scheduledAt} onChange={(e) => setScheduledAt(e.target.value)} className="input-field" />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Duration (minutes)</label>
              <input type="number" min={15} max={240} value={durationMinutes} onChange={(e) => setDurationMinutes(Number(e.target.value))} className="input-field" />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Interview Mode</label>
              <select value={mode} onChange={(e) => setMode(e.target.value as InterviewMode)} className="input-field">
                <option value="ONLINE">Online Video</option>
                <option value="IN_PERSON">In Person</option>
                <option value="PHONE">Phone Call</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Interviewer Name</label>
              <input value={interviewerName} onChange={(e) => setInterviewerName(e.target.value)} className="input-field" placeholder="e.g. Dhananjay Dumbre" />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Meeting Link or Office Location</label>
            <input value={meetingLink} onChange={(e) => setMeetingLink(e.target.value)} className="input-field" placeholder="https://meet.google.com/..." />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Preparation Notes</label>
            <textarea rows={3} value={notes} onChange={(e) => setNotes(e.target.value)} className="input-field" placeholder="Topics to cover, instructions..." />
          </div>
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setScheduleApp(null)} className="btn-secondary">Cancel</button>
            <button type="submit" disabled={scheduling} className="btn-primary">
              {scheduling ? 'Scheduling...' : 'Schedule Interview'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
