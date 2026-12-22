import { useCallback, useEffect, useState } from 'react';
import { Search, Users } from 'lucide-react';
import { adminApi } from '../../api/services';
import { extractErrorMessage } from '../../api/client';
import { useToast } from '../../context/ToastContext';
import type { AccountStatus, Role, User } from '../../types';
import { Badge, EmptyState, ErrorBanner, PageHeader, Pagination, Skeleton } from '../../components/ui';
import { formatDate, humanizeEnum } from '../../utils/format';

export function AdminUsersPage({ fixedRole, title = 'User Management' }: { fixedRole?: Role; title?: string }) {
  const toast = useToast();
  const [users, setUsers] = useState<User[]>([]);
  const [role, setRole] = useState<Role | ''>(fixedRole || '');
  const [status, setStatus] = useState<AccountStatus | ''>('');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    setRole(fixedRole || '');
    setPage(0);
  }, [fixedRole]);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await adminApi.users({
        role: fixedRole || role || undefined,
        status: status || undefined,
        search: search || undefined,
        page,
        size: 10,
      });
      setUsers(res.content);
      setTotalPages(res.totalPages);
    } catch (err) {
      setError(extractErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [fixedRole, role, status, search, page]);

  useEffect(() => {
    load();
  }, [load]);

  const handleToggleSuspend = async (u: User) => {
    const next: AccountStatus = u.status === 'SUSPENDED' ? 'ACTIVE' : 'SUSPENDED';
    if (!window.confirm(`Change ${u.fullName}'s account status to ${next}?`)) return;
    try {
      await adminApi.updateUserStatus(u.id, next);
      toast.success(`Account status updated to ${humanizeEnum(next)}.`);
      load();
    } catch (err) {
      toast.error(extractErrorMessage(err));
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title={title}
        subtitle="View, filter, activate, or suspend platform accounts."
        breadcrumbs={[{ label: 'Admin', to: '/admin/dashboard' }, { label: title }]}
      />

      <div className="card p-4 flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            value={search}
            onChange={(e) => { setSearch(e.target.value); setPage(0); }}
            className="input-field !pl-9"
            placeholder="Search by name or email..."
          />
        </div>
        {!fixedRole && (
          <select value={role} onChange={(e) => { setRole(e.target.value as Role | ''); setPage(0); }} className="input-field sm:w-40">
            <option value="">All Roles</option>
            <option value="CANDIDATE">Candidate</option>
            <option value="RECRUITER">Recruiter</option>
            <option value="ADMIN">Admin</option>
          </select>
        )}
        <select value={status} onChange={(e) => { setStatus(e.target.value as AccountStatus | ''); setPage(0); }} className="input-field sm:w-44">
          <option value="">All Statuses</option>
          <option value="ACTIVE">Active</option>
          <option value="PENDING_APPROVAL">Pending Approval</option>
          <option value="SUSPENDED">Suspended</option>
        </select>
      </div>

      {error && <ErrorBanner message={error} />}

      {loading ? (
        <Skeleton className="h-64 w-full" />
      ) : users.length === 0 ? (
        <EmptyState icon={Users} title="No users found" description="Try adjusting your search or filter criteria." />
      ) : (
        <div className="card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold uppercase text-slate-500">
                <tr>
                  <th className="px-5 py-3">User</th>
                  <th className="px-5 py-3">Role</th>
                  <th className="px-5 py-3">Status</th>
                  <th className="px-5 py-3">Joined</th>
                  <th className="px-5 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {users.map((u) => (
                  <tr key={u.id} className="hover:bg-slate-50/70">
                    <td className="px-5 py-4">
                      <div className="font-semibold text-slate-900">{u.fullName}</div>
                      <div className="text-xs text-slate-500">
                        {u.email} {u.companyName && `· ${u.companyName}`}
                      </div>
                    </td>
                    <td className="px-5 py-4">
                      <Badge className="bg-blue-50 text-blue-700 ring-blue-200">{humanizeEnum(u.role)}</Badge>
                    </td>
                    <td className="px-5 py-4">
                      <Badge
                        className={
                          u.status === 'ACTIVE'
                            ? 'bg-emerald-50 text-emerald-700 ring-emerald-200'
                            : u.status === 'SUSPENDED'
                            ? 'bg-red-50 text-red-700 ring-red-200'
                            : 'bg-amber-50 text-amber-700 ring-amber-200'
                        }
                      >
                        {humanizeEnum(u.status)}
                      </Badge>
                    </td>
                    <td className="px-5 py-4 text-xs text-slate-500">{formatDate(u.createdAt)}</td>
                    <td className="px-5 py-4 text-right">
                      {u.role !== 'ADMIN' && (
                        <button
                          onClick={() => handleToggleSuspend(u)}
                          className={`text-xs font-semibold hover:underline cursor-pointer ${
                            u.status === 'SUSPENDED' ? 'text-emerald-600' : 'text-red-600'
                          }`}
                        >
                          {u.status === 'SUSPENDED' ? 'Reactivate' : 'Suspend'}
                        </button>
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
    </div>
  );
}
