import { useCallback, useEffect, useState } from 'react';
import { Calendar, Clock, ExternalLink, MapPin, Video } from 'lucide-react';
import { interviewsApi } from '../../api/services';
import { extractErrorMessage } from '../../api/client';
import type { Interview } from '../../types';
import { Badge, EmptyState, ErrorBanner, PageHeader, Pagination, Skeleton } from '../../components/ui';
import { formatDateTime, getInterviewBadgeClass, humanizeEnum } from '../../utils/format';

export function CandidateInterviewsPage() {
  const [items, setItems] = useState<Interview[]>([]);
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await interviewsApi.candidate(page, 10);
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

  return (
    <div className="space-y-6">
      <PageHeader
        title="Interview Schedule"
        subtitle="View your upcoming and past interview invitations."
        breadcrumbs={[{ label: 'Candidate', to: '/candidate/dashboard' }, { label: 'Interviews' }]}
      />
      {error && <ErrorBanner message={error} />}
      {loading ? (
        <Skeleton className="h-48 w-full" />
      ) : items.length === 0 ? (
        <EmptyState
          icon={Calendar}
          title="No interviews scheduled"
          description="When a recruiter invites you for an interview, the schedule and meeting details will appear here."
        />
      ) : (
        <div className="space-y-4">
          {items.map((iv) => (
            <div key={iv.id} className="card p-5 space-y-3">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div>
                  <h3 className="text-base font-semibold text-slate-900">{iv.jobTitle}</h3>
                  <p className="text-sm text-slate-500">{iv.companyName}</p>
                </div>
                <Badge className={getInterviewBadgeClass(iv.status)}>{humanizeEnum(iv.status)}</Badge>
              </div>
              <div className="flex flex-wrap gap-x-5 gap-y-2 text-sm text-slate-600">
                <span className="inline-flex items-center gap-1.5 font-medium text-blue-700">
                  <Calendar className="h-4 w-4" /> {formatDateTime(iv.scheduledAt)}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Clock className="h-4 w-4 text-slate-400" /> {iv.durationMinutes} min
                </span>
                <span className="inline-flex items-center gap-1.5">
                  {iv.mode === 'ONLINE' ? <Video className="h-4 w-4 text-slate-400" /> : <MapPin className="h-4 w-4 text-slate-400" />}
                  {humanizeEnum(iv.mode)}
                </span>
                {iv.interviewerName && <span>Interviewer: {iv.interviewerName}</span>}
              </div>
              {iv.meetingLinkOrLocation && (
                <div className="text-sm">
                  {iv.meetingLinkOrLocation.startsWith('http') ? (
                    <a
                      href={iv.meetingLinkOrLocation}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 font-semibold text-blue-600 hover:underline"
                    >
                      Join Interview <ExternalLink className="h-3.5 w-3.5" />
                    </a>
                  ) : (
                    <span className="text-slate-700">Location: {iv.meetingLinkOrLocation}</span>
                  )}
                </div>
              )}
              {iv.notes && <p className="text-xs text-slate-600 bg-slate-50 border border-slate-100 rounded-lg p-3">{iv.notes}</p>}
            </div>
          ))}
          <Pagination page={page} totalPages={totalPages} onPageChange={setPage} />
        </div>
      )}
    </div>
  );
}
