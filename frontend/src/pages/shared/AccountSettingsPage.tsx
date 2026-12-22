import { useState } from 'react';
import { Lock, Save, User as UserIcon } from 'lucide-react';
import { authApi } from '../../api/services';
import { extractErrorMessage } from '../../api/client';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import type { Role } from '../../types';
import { ErrorBanner, PageHeader } from '../../components/ui';

export function AccountSettingsPage({ role }: { role: Role }) {
  const { user, refreshUser } = useAuth();
  const toast = useToast();

  const [fullName, setFullName] = useState(user?.fullName || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [savingAccount, setSavingAccount] = useState(false);

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [savingPassword, setSavingPassword] = useState(false);
  const [pwError, setPwError] = useState('');

  const base = role === 'RECRUITER' ? '/recruiter' : role === 'ADMIN' ? '/admin' : '/candidate';

  const handleSaveAccount = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingAccount(true);
    try {
      await authApi.updateMe({ fullName, phone });
      await refreshUser();
      toast.success('Account details updated.');
    } catch (err) {
      toast.error(extractErrorMessage(err));
    } finally {
      setSavingAccount(false);
    }
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setPwError('');
    if (newPassword.length < 8) {
      setPwError('New password must be at least 8 characters.');
      return;
    }
    if (newPassword !== confirmPassword) {
      setPwError('New password and confirmation do not match.');
      return;
    }
    setSavingPassword(true);
    try {
      const res = await authApi.changePassword({ currentPassword, newPassword });
      toast.success(res.message);
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
    } catch (err) {
      setPwError(extractErrorMessage(err));
    } finally {
      setSavingPassword(false);
    }
  };

  return (
    <div className="max-w-3xl">
      <PageHeader
        title="Account Settings"
        subtitle="Manage your personal information and security preferences."
        breadcrumbs={[{ label: role, to: `${base}/dashboard` }, { label: 'Settings' }]}
      />

      <div className="space-y-6">
        <form onSubmit={handleSaveAccount} className="card p-6 space-y-4">
          <h2 className="flex items-center gap-2 text-base font-semibold text-slate-900">
            <UserIcon className="h-4 w-4 text-blue-600" /> Account Information
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1" htmlFor="acct-name">Full Name</label>
              <input id="acct-name" required value={fullName} onChange={(e) => setFullName(e.target.value)} className="input-field" />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1" htmlFor="acct-phone">Phone Number</label>
              <input id="acct-phone" value={phone} onChange={(e) => setPhone(e.target.value)} className="input-field" placeholder="+91 94210 68374" />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Email Address</label>
            <input disabled value={user?.email || ''} className="input-field bg-slate-50 text-slate-500" />
          </div>
          <div className="flex justify-end">
            <button type="submit" disabled={savingAccount} className="btn-primary">
              <Save className="h-4 w-4" />
              {savingAccount ? 'Saving...' : 'Save Changes'}
            </button>
          </div>
        </form>

        <form onSubmit={handleChangePassword} className="card p-6 space-y-4">
          <h2 className="flex items-center gap-2 text-base font-semibold text-slate-900">
            <Lock className="h-4 w-4 text-blue-600" /> Change Password
          </h2>
          {pwError && <ErrorBanner message={pwError} />}
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1" htmlFor="pw-curr">Current Password</label>
            <input id="pw-curr" type="password" required value={currentPassword} onChange={(e) => setCurrentPassword(e.target.value)} className="input-field" />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1" htmlFor="pw-new">New Password</label>
              <input id="pw-new" type="password" required value={newPassword} onChange={(e) => setNewPassword(e.target.value)} className="input-field" placeholder="Minimum 8 characters" />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1" htmlFor="pw-confirm">Confirm New Password</label>
              <input id="pw-confirm" type="password" required value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} className="input-field" />
            </div>
          </div>
          <div className="flex justify-end">
            <button type="submit" disabled={savingPassword} className="btn-primary">
              {savingPassword ? 'Updating...' : 'Update Password'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
