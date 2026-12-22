import { useEffect, useState } from 'react';
import { Sparkles } from 'lucide-react';
import { candidateApi } from '../../api/services';
import { extractErrorMessage } from '../../api/client';
import { useToast } from '../../context/ToastContext';
import type { Job } from '../../types';
import { JobCard } from '../../components/JobCard';
import { EmptyState, ErrorBanner, JobListSkeleton, PageHeader } from '../../components/ui';

export function RecommendedJobsPage() {
  const toast = useToast();
  const [jobs, setJobs] = useState<Job[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    candidateApi
      .recommendedJobs()
      .then(setJobs)
      .catch((err) => setError(extractErrorMessage(err)))
      .finally(() => setLoading(false));
  }, []);

  const handleToggleSave = async (job: Job) => {
    try {
      if (job.saved) {
        await candidateApi.unsaveJob(job.id);
        toast.success('Removed from saved jobs.');
      } else {
        await candidateApi.saveJob(job.id);
        toast.success('Job saved!');
      }
      setJobs((prev) => prev.map((j) => (j.id === job.id ? { ...j, saved: !j.saved } : j)));
    } catch (err) {
      toast.error(extractErrorMessage(err));
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Recommended Jobs"
        subtitle="Active openings ranked by your Java-powered skill match score (required skills weighted 2×, preferred skills 1×)."
        breadcrumbs={[{ label: 'Candidate', to: '/candidate/dashboard' }, { label: 'Recommended Jobs' }]}
      />
      {error && <ErrorBanner message={error} />}
      {loading ? (
        <JobListSkeleton />
      ) : jobs.length === 0 ? (
        <EmptyState
          icon={Sparkles}
          title="No recommendations yet"
          description="Add technical skills to your profile so we can calculate your best job matches."
          actionLabel="Edit Profile Skills"
          actionTo="/candidate/profile/edit"
        />
      ) : (
        <div className="space-y-4">
          {jobs.map((job) => (
            <JobCard key={job.id} job={job} onToggleSave={handleToggleSave} showMatch />
          ))}
        </div>
      )}
    </div>
  );
}
