import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Bell, CheckCheck } from 'lucide-react';
import { notificationsApi } from '../../api/services';
import { extractErrorMessage } from '../../api/client';
import { useToast } from '../../context/ToastContext';
import type { NotificationItem, Role } from '../../types';
import { EmptyState, ErrorBanner, PageHeader, Pagination, Skeleton } from '../../components/ui';
import { formatDateTime } from '../../utils/format';

export function NotificationsPage({ role }: { role: Role }) {
  const toast = useToast();
  const [items, setItems] = useState<NotificationItem[]>([]);
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await notificationsApi.list(page, 15);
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

  const handleMarkRead = async (item: NotificationItem) => {
    if (item.read) return;
    try {
      await notificationsApi.markRead(item.id);
      setItems((prev) => prev.map((n) => (n.id === item.id ? { ...n, read: true } : n)));
    } catch (err) {
      toast.error(extractErrorMessage(err));
    }
  };

  const handleMarkAllRead = async () => {
    try {
      await notificationsApi.markAllRead();
      setItems((prev) => prev.map((n) => ({ ...n, read: true })));
      toast.success('All notifications marked as read.');
    } catch (err) {
      toast.error(extractErrorMessage(err));
    }
  };

  const base = role === 'RECRUITER' ? '/recruiter' : role === 'ADMIN' ? '/admin' : '/candidate';

  return (
    <div>
      <PageHeader
        title="Notifications"
        subtitle="Stay up to date with application progress, interviews, and account updates."
        breadcrumbs={[{ label: role, to: `${base}/dashboard` }, { label: 'Notifications' }]}
        action={
          items.some((n) => !n.read) && (
            <button onClick={handleMarkAllRead} className="btn-secondary">
              <CheckCheck className="h-4 w-4" /> Mark all as read
            </button>
          )
        }
      />

      {error && <div className="mb-4"><ErrorBanner message={error} /></div>}

      {loading ? (
        <div className="space-y-3">
          <Skeleton className="h-20 w-full" />
          <Skeleton className="h-20 w-full" />
          <Skeleton className="h-20 w-full" />
        </div>
      ) : items.length === 0 ? (
        <EmptyState
          icon={Bell}
          title="You're all caught up"
          description="No notifications yet. Activity updates like new applications and interview invitations will appear here."
        />
      ) : (
        <div className="space-y-2.5">
          {items.map((item) => (
            <div
              key={item.id}
              onClick={() => handleMarkRead(item)}
              className={`card p-4 transition-colors cursor-pointer ${
                item.read ? 'bg-white' : 'border-blue-200 bg-blue-50/40'
              }`}
            >
              <div className="flex items-start justify-between gap-4">
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    {!item.read && <span className="h-2 w-2 rounded-full bg-blue-600 shrink-0" />}
                    <h3 className="text-sm font-semibold text-slate-900">{item.title}</h3>
                  </div>
                  <p className="mt-1 text-sm text-slate-600">{item.message}</p>
                  <div className="mt-2 flex items-center gap-4 text-xs text-slate-500">
                    <span>{formatDateTime(item.createdAt)}</span>
                    {item.link && (
                      <Link
                        to={item.link}
                        className="font-semibold text-blue-600 hover:underline"
                        onClick={(e) => e.stopPropagation()}
                      >
                        View details →
                      </Link>
                    )}
                  </div>
                </div>
                {!item.read && (
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      handleMarkRead(item);
                    }}
                    className="text-xs font-medium text-blue-600 hover:underline shrink-0"
                  >
                    Mark read
                  </button>
                )}
              </div>
            </div>
          ))}
          <Pagination page={page} totalPages={totalPages} onPageChange={setPage} />
        </div>
      )}
    </div>
  );
}
