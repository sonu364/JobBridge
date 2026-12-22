import { useCallback, useEffect, useState } from 'react';
import { Download, FileText, Star, Trash2, UploadCloud } from 'lucide-react';
import { resumesApi } from '../../api/services';
import { extractErrorMessage } from '../../api/client';
import { useToast } from '../../context/ToastContext';
import type { Resume } from '../../types';
import { Badge, EmptyState, ErrorBanner, PageHeader, Skeleton } from '../../components/ui';
import { formatDateTime, formatFileSize } from '../../utils/format';

export function ResumeManagementPage() {
  const toast = useToast();
  const [resumes, setResumes] = useState<Resume[]>([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    try {
      setResumes(await resumesApi.list());
    } catch (err) {
      setError(extractErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.name.toLowerCase().endsWith('.pdf')) {
      toast.error('Only PDF files (.pdf) are allowed.');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      toast.error('Maximum allowed file size is 5 MB.');
      return;
    }
    setUploading(true);
    try {
      await resumesApi.upload(file, resumes.length === 0);
      toast.success('Resume uploaded successfully!');
      load();
    } catch (err) {
      toast.error(extractErrorMessage(err));
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  const handleSetPrimary = async (id: number) => {
    try {
      await resumesApi.setPrimary(id);
      toast.success('Primary resume updated.');
      load();
    } catch (err) {
      toast.error(extractErrorMessage(err));
    }
  };

  const handleDelete = async (id: number) => {
    if (!window.confirm('Delete this resume permanently?')) return;
    try {
      await resumesApi.remove(id);
      toast.success('Resume deleted.');
      load();
    } catch (err) {
      toast.error(extractErrorMessage(err));
    }
  };

  const handleDownload = async (resume: Resume) => {
    try {
      await resumesApi.download(resume.id, resume.originalFileName);
    } catch (err) {
      toast.error(extractErrorMessage(err));
    }
  };

  return (
    <div className="max-w-4xl space-y-6">
      <PageHeader
        title="Resume Management"
        subtitle="Upload PDF resumes (max 5 MB) and choose your primary default resume for job applications."
        breadcrumbs={[{ label: 'Candidate', to: '/candidate/dashboard' }, { label: 'Resumes' }]}
      />

      {error && <ErrorBanner message={error} />}

      {/* Upload Dropzone */}
      <label className="card flex flex-col items-center justify-center border-2 border-dashed border-slate-300 bg-white p-10 text-center cursor-pointer hover:border-blue-400 hover:bg-blue-50/30 transition-colors">
        <div className="flex h-12 w-12 items-center justify-center rounded-full bg-blue-50 text-blue-600 mb-3">
          <UploadCloud className="h-6 w-6" />
        </div>
        <span className="text-sm font-semibold text-slate-900">
          {uploading ? 'Uploading PDF resume...' : 'Click to upload a PDF resume'}
        </span>
        <span className="mt-1 text-xs text-slate-500">PDF format only · Maximum file size 5 MB</span>
        <input
          type="file"
          accept=".pdf,application/pdf"
          className="sr-only"
          disabled={uploading}
          onChange={handleUpload}
        />
      </label>

      {loading ? (
        <Skeleton className="h-32 w-full" />
      ) : resumes.length === 0 ? (
        <EmptyState
          icon={FileText}
          title="No resumes uploaded"
          description="Upload a clean PDF resume above so you can attach it quickly when applying for roles."
        />
      ) : (
        <div className="space-y-3">
          {resumes.map((r) => (
            <div key={r.id} className="card p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-center gap-3.5 min-w-0">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-red-50 text-red-600">
                  <FileText className="h-5 w-5" />
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="truncate text-sm font-semibold text-slate-900">{r.originalFileName}</span>
                    {r.primary && (
                      <Badge className="bg-emerald-50 text-emerald-700 ring-emerald-200">Primary</Badge>
                    )}
                  </div>
                  <div className="text-xs text-slate-500">
                    {formatFileSize(r.fileSize)} · Uploaded {formatDateTime(r.uploadedAt)}
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                {!r.primary && (
                  <button onClick={() => handleSetPrimary(r.id)} className="btn-secondary !py-1.5 !px-3">
                    <Star className="h-3.5 w-3.5" /> Set Primary
                  </button>
                )}
                <button onClick={() => handleDownload(r)} className="btn-secondary !py-1.5 !px-3">
                  <Download className="h-3.5 w-3.5" /> Download
                </button>
                <button
                  onClick={() => handleDelete(r.id)}
                  className="rounded-lg border border-red-200 p-2 text-red-600 hover:bg-red-50 cursor-pointer"
                  aria-label="Delete resume"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
