import { useCallback, useEffect, useState } from 'react';
import { Bookmark } from 'lucide-react';
import { candidateApi } from '../../api/services';
import { extractErrorMessage } from '../../api/client';
import { useToast } from '../../context/ToastContext';
import type { Job, SavedJob } from '../../types';
import { JobCard } from '../../components/JobCard';
import { EmptyState, ErrorBanner, JobListSkeleton, PageHeader, Pagination } from '../../components/ui';

export function SavedJobsPage() {
  const toast = useToast();
  const [items, setItems] = useState<SavedJob[]>([]);
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await candidateApi.savedJobs(page, 10);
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

  const handleUnsave = async (job: Job) => {
    try {
      await candidateApi.unsaveJob(job.id);
      toast.success('Removed from saved jobs.');
      setItems((prev) => prev.filter((item) => item.job.id !== job.id));
    } catch (err) {
      toast.error(extractErrorMessage(err));
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Saved Jobs"
        subtitle="Opportunities you bookmarked for later review."
        breadcrumbs={[{ label: 'Candidate', to: '/candidate/dashboard' }, { label: 'Saved Jobs' }]}
      />
      {error && <ErrorBanner message={error} />}
      {loading ? (
        <JobListSkeleton />
      ) : items.length === 0 ? (
        <EmptyState
          icon={Bookmark}
          title="No saved jobs"
          description="Bookmark interesting jobs while browsing to compare and apply when you are ready."
          actionLabel="Browse Jobs"
          actionTo="/candidate/jobs"
        />
      ) : (
        <div className="space-y-4">
          {items.map((item) => (
            <JobCard key={item.id} job={item.job} onToggleSave={handleUnsave} showMatch />
          ))}
          <Pagination page={page} totalPages={totalPages} onPageChange={setPage} />
        </div>
      )}
    </div>
  );
}
