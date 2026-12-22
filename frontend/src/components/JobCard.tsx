import { Link } from 'react-router-dom';
import { Bookmark, BookmarkCheck, Briefcase, Building2, Clock, MapPin, Sparkles } from 'lucide-react';
import type { Job } from '../types';
import { Badge } from './ui';
import { formatDate, formatSalary, getMatchBadgeClass, humanizeEnum } from '../utils/format';

export function JobCard({
  job,
  onToggleSave,
  showMatch = false,
}: {
  job: Job;
  onToggleSave?: (job: Job) => void;
  showMatch?: boolean;
}) {
  return (
    <div className="card p-5 transition-colors hover:border-blue-200">
      <div className="flex items-start justify-between gap-4">
        <div className="flex items-start gap-3.5 min-w-0">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg border border-slate-200 bg-slate-50 text-slate-700 font-bold text-sm">
            {job.company?.name ? job.company.name.slice(0, 2).toUpperCase() : <Building2 className="h-5 w-5" />}
          </div>
          <div className="min-w-0">
            <Link
              to={`/jobs/${job.id}`}
              className="block truncate text-base font-semibold text-slate-900 hover:text-blue-600 transition-colors"
            >
              {job.title}
            </Link>
            <div className="mt-0.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-slate-500">
              <span className="font-medium text-slate-700">{job.company?.name || 'Company'}</span>
              <span className="inline-flex items-center gap-1">
                <MapPin className="h-3.5 w-3.5" />
                {job.location}
                {job.remoteAllowed && ' · Remote'}
              </span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {(showMatch || job.matchScore !== undefined) && job.matchScore !== undefined && (
            <Badge className={getMatchBadgeClass(job.matchScore, job.matchLevel)}>
              <Sparkles className="mr-1 h-3 w-3" />
              {job.matchScore}% Match
            </Badge>
          )}
          {onToggleSave && (
            <button
              onClick={() => onToggleSave(job)}
              className="rounded-lg border border-slate-200 p-2 text-slate-500 hover:bg-slate-50 hover:text-blue-600 transition-colors"
              aria-label={job.saved ? 'Remove from saved jobs' : 'Save job'}
              title={job.saved ? 'Unsave job' : 'Save job'}
            >
              {job.saved ? <BookmarkCheck className="h-4 w-4 text-blue-600" /> : <Bookmark className="h-4 w-4" />}
            </button>
          )}
        </div>
      </div>

      <p className="mt-3 line-clamp-2 text-sm text-slate-600">{job.description}</p>

      <div className="mt-3.5 flex flex-wrap items-center gap-2">
        <Badge className="bg-slate-100 text-slate-700 ring-slate-200">
          <Briefcase className="mr-1 h-3 w-3" />
          {humanizeEnum(job.jobType)}
        </Badge>
        <Badge className="bg-slate-100 text-slate-700 ring-slate-200">{humanizeEnum(job.experienceLevel)}</Badge>
        {job.skills?.slice(0, 4).map((s) => (
          <Badge key={s.id} className="bg-blue-50 text-blue-700 ring-blue-100">
            {s.name}
          </Badge>
        ))}
        {job.skills && job.skills.length > 4 && (
          <span className="text-xs text-slate-500">+{job.skills.length - 4} more</span>
        )}
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3 text-sm">
        <div className="font-semibold text-slate-900">{formatSalary(job.salaryMin, job.salaryMax, job.currency)}</div>
        <div className="flex items-center gap-4">
          <span className="inline-flex items-center gap-1 text-xs text-slate-500">
            <Clock className="h-3.5 w-3.5" />
            {formatDate(job.createdAt)}
          </span>
          {job.alreadyApplied && (
            <Badge className="bg-emerald-50 text-emerald-700 ring-emerald-200">Applied</Badge>
          )}
          <Link to={`/jobs/${job.id}`} className="text-sm font-semibold text-blue-600 hover:text-blue-700">
            View Details →
          </Link>
        </div>
      </div>
    </div>
  );
}
