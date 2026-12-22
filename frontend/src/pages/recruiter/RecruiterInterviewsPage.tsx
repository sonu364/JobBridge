import { useCallback, useEffect, useState } from 'react';
import { Calendar, Clock, Edit3, ExternalLink, Video, XCircle } from 'lucide-react';
import { interviewsApi } from '../../api/services';
import { extractErrorMessage } from '../../api/client';
import { useToast } from '../../context/ToastContext';
import type { Interview, InterviewStatus } from '../../types';
import { Badge, EmptyState, ErrorBanner, Modal, PageHeader, Pagination, Skeleton } from '../../components/ui';
import { formatDateTime, getInterviewBadgeClass, humanizeEnum } from '../../utils/format';

export function RecruiterInterviewsPage() {
  const toast = useToast();
  const [items, setItems] = useState<Interview[]>([]);
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [editing, setEditing] = useState<Interview | null>(null);
  const [status, setStatus] = useState<InterviewStatus>('SCHEDULED');
  const [feedback, setFeedback] = useState('');
  const [meetingLink, setMeetingLink] = useState('');
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await interviewsApi.recruiter(page, 10);
      setItems(res.content);
      setTotalPages(res.totalPages);
    } catch (err) {
      setError(extractErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [page]);

  useEffect(() => {
    load();
  }, [load]);

  const openEdit = (iv: Interview) => {
    setEditing(iv);
    setStatus(iv.status);
    setFeedback(iv.feedback || '');
    setMeetingLink(iv.meetingLinkOrLocation || '');
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    setSaving(true);
    try {
      await interviewsApi.update(editing.id, { status, feedback, meetingLinkOrLocation: meetingLink });
      toast.success('Interview updated.');
      setEditing(null);
      load();
    } catch (err) {
      toast.error(extractErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const handleCancel = async (id: number) => {
    if (!window.confirm('Cancel this interview? The candidate will be notified.')) return;
    try {
      await interviewsApi.cancel(id);
      toast.success('Interview cancelled.');
      load();
    } catch (err) {
      toast.error(extractErrorMessage(err));
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Interview Scheduling"
        subtitle="Manage scheduled interviews, update statuses, and record interviewer feedback."
        breadcrumbs={[{ label: 'Recruiter', to: '/recruiter/dashboard' }, { label: 'Interviews' }]}
      />
      {error && <ErrorBanner message={error} />}
      {loading ? (
        <Skeleton className="h-48 w-full" />
      ) : items.length === 0 ? (
        <EmptyState
          icon={Calendar}
          title="No interviews scheduled"
          description="Open your Applicants list to schedule an interview with any shortlisted candidate."
          actionLabel="Go to Applicants"
          actionTo="/recruiter/applicants"
        />
      ) : (
        <div className="space-y-4">
          {items.map((iv) => (
            <div key={iv.id} className="card p-5 space-y-3">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div>
                  <h3 className="text-base font-semibold text-slate-900">{iv.candidateName}</h3>
                  <p className="text-sm text-slate-500">{iv.jobTitle} · {iv.candidateEmail}</p>
                </div>
                <div className="flex items-center gap-2">
                  <Badge className={getInterviewBadgeClass(iv.status)}>{humanizeEnum(iv.status)}</Badge>
                  <button onClick={() => openEdit(iv)} className="btn-secondary !py-1 !px-2.5 !text-xs">
                    <Edit3 className="h-3.5 w-3.5" /> Update
                  </button>
                  {iv.status !== 'CANCELLED' && iv.status !== 'COMPLETED' && (
                    <button onClick={() => handleCancel(iv.id)} className="text-xs font-semibold text-red-600 hover:underline inline-flex items-center gap-1 cursor-pointer">
                      <XCircle className="h-3.5 w-3.5" /> Cancel
                    </button>
                  )}
                </div>
              </div>
              <div className="flex flex-wrap gap-x-5 gap-y-2 text-sm text-slate-600">
                <span className="inline-flex items-center gap-1.5 font-medium text-blue-700"><Calendar className="h-4 w-4" /> {formatDateTime(iv.scheduledAt)}</span>
                <span className="inline-flex items-center gap-1.5"><Clock className="h-4 w-4 text-slate-400" /> {iv.durationMinutes} min</span>
                <span className="inline-flex items-center gap-1.5"><Video className="h-4 w-4 text-slate-400" /> {humanizeEnum(iv.mode)}</span>
                {iv.interviewerName && <span>Interviewer: {iv.interviewerName}</span>}
              </div>
              {iv.meetingLinkOrLocation && iv.meetingLinkOrLocation.startsWith('http') && (
                <a href={iv.meetingLinkOrLocation} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-xs font-semibold text-blue-600 hover:underline">
                  {iv.meetingLinkOrLocation} <ExternalLink className="h-3 w-3" />
                </a>
              )}
              {iv.feedback && (
                <div className="text-xs text-slate-700 bg-emerald-50/60 border border-emerald-200 rounded-lg p-3">
                  <span className="font-semibold">Feedback:</span> {iv.feedback}
                </div>
              )}
            </div>
          ))}
          <Pagination page={page} totalPages={totalPages} onPageChange={setPage} />
        </div>
      )}

      <Modal open={!!editing} title={`Update Interview — ${editing?.candidateName}`} onClose={() => setEditing(null)}>
        <form onSubmit={handleSave} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Status</label>
            <select value={status} onChange={(e) => setStatus(e.target.value as InterviewStatus)} className="input-field">
              <option value="SCHEDULED">Scheduled</option>
              <option value="RESCHEDULED">Rescheduled</option>
              <option value="COMPLETED">Completed</option>
              <option value="CANCELLED">Cancelled</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Meeting Link / Location</label>
            <input value={meetingLink} onChange={(e) => setMeetingLink(e.target.value)} className="input-field" />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Interviewer Feedback</label>
            <textarea rows={4} value={feedback} onChange={(e) => setFeedback(e.target.value)} className="input-field" placeholder="Record technical and communication evaluation..." />
          </div>
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setEditing(null)} className="btn-secondary">Cancel</button>
            <button type="submit" disabled={saving} className="btn-primary">{saving ? 'Saving...' : 'Save Changes'}</button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
