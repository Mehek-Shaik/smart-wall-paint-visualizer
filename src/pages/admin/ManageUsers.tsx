import React, { useEffect, useState, useMemo } from 'react';
import { api, authStorage } from '../../services/api';
import { User } from '../../types';
import {
  Users,
  ArrowLeft,
  Shield,
  Trash2,
  Check,
  AlertCircle,
  Search,
  Filter,
  Eye,
  X,
  Calendar,
  FolderKanban,
  Heart,
  Palette,
  Layers,
} from 'lucide-react';

interface ManageUsersProps {
  navigate: (route: string) => void;
}

export const ManageUsers: React.FC<ManageUsersProps> = ({ navigate }) => {
  const [users, setUsers] = useState<User[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [roleFilter, setRoleFilter] = useState<'ALL' | 'ADMIN' | 'USER'>('ALL');
  const [selectedUser, setSelectedUser] = useState<User | null>(null);

  const [message, setMessage] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const [pendingRoleChange, setPendingRoleChange] = useState<{ user: User; newRole: 'USER' | 'ADMIN' } | null>(null);
  const [userToDelete, setUserToDelete] = useState<User | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);

  const currentAdminId = authStorage.getUser()?._id;

  const loadUsers = async () => {
    setIsLoading(true);
    try {
      const data = await api.getAllUsersAdmin();
      setUsers(data);
    } catch (err: any) {
      setErrorMessage(err.message || 'Failed to load user accounts.');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadUsers();
  }, []);

  const requestToggleRole = (user: User) => {
    const newRole = user.role === 'ADMIN' ? 'USER' : 'ADMIN';
    setPendingRoleChange({ user, newRole });
  };

  const confirmToggleRole = async () => {
    if (!pendingRoleChange) return;
    const { user, newRole } = pendingRoleChange;
    setIsProcessing(true);
    setErrorMessage('');
    try {
      const updated = await api.updateUserRoleAdmin(user._id, newRole);
      setUsers(users.map((u) => (u._id === user._id ? { ...u, role: updated.role } : u)));
      if (selectedUser && selectedUser._id === user._id) {
        setSelectedUser({ ...selectedUser, role: updated.role });
      }
      setMessage(`Updated ${user.name}'s role to ${newRole}.`);
      setPendingRoleChange(null);
      setTimeout(() => setMessage(''), 3000);
    } catch (err: any) {
      setErrorMessage(err.message || 'Failed to update user role.');
    } finally {
      setIsProcessing(false);
    }
  };

  const confirmDeleteUser = async () => {
    if (!userToDelete) return;
    setIsProcessing(true);
    setErrorMessage('');
    try {
      await api.deleteUserAdmin(userToDelete._id);
      setUsers(users.filter((u) => u._id !== userToDelete._id));
      if (selectedUser && selectedUser._id === userToDelete._id) {
        setSelectedUser(null);
      }
      setMessage(`User ${userToDelete.name} removed from database.`);
      setUserToDelete(null);
      setTimeout(() => setMessage(''), 3000);
    } catch (err: any) {
      setErrorMessage(err.message || 'Failed to delete user.');
    } finally {
      setIsProcessing(false);
    }
  };

  const filteredUsers = useMemo(() => {
    return users.filter((u) => {
      const matchesRole = roleFilter === 'ALL' || u.role === roleFilter;
      const q = searchQuery.toLowerCase().trim();
      const matchesSearch =
        !q ||
        u.name.toLowerCase().includes(q) ||
        u.email.toLowerCase().includes(q) ||
        u.role.toLowerCase().includes(q);

      return matchesRole && matchesSearch;
    });
  }, [users, roleFilter, searchQuery]);

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Back to Admin Console */}
      <button
        onClick={() => navigate('admin/dashboard')}
        className="text-xs font-semibold text-slate-500 hover:text-slate-800 flex items-center gap-1.5 mb-4 cursor-pointer"
      >
        <ArrowLeft className="w-3.5 h-3.5" />
        <span>Return to Admin Console</span>
      </button>

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">System User Directory</h1>
          <p className="text-sm text-slate-500 mt-1">
            Review registered accounts, project creation counts, profile metadata, and grant administrator authorities
          </p>
        </div>

        <div className="text-xs font-semibold text-slate-500 bg-slate-100 px-3 py-1.5 rounded-xl self-start sm:self-auto">
          Total Users: {users.length}
        </div>
      </div>

      {/* Notifications */}
      {message && (
        <div className="mb-4 p-3 bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs rounded-xl flex items-center gap-2">
          <Check className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>{message}</span>
        </div>
      )}

      {errorMessage && (
        <div className="mb-4 p-3 bg-red-50 border border-red-200 text-red-700 text-xs rounded-xl flex items-center gap-2">
          <AlertCircle className="w-4 h-4 text-red-600 shrink-0" />
          <span>{errorMessage}</span>
        </div>
      )}

      {/* Search & Role Filter Bar */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs mb-6 flex flex-col md:flex-row gap-4 items-stretch md:items-center justify-between">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search accounts by designer name or email address..."
            className="w-full pl-10 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 focus:outline-none focus:border-blue-500 focus:bg-white transition-all"
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery('')}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        {/* Role Filters */}
        <div className="flex items-center gap-1.5">
          <Filter className="w-3.5 h-3.5 text-slate-400 shrink-0 mr-1" />
          {(['ALL', 'ADMIN', 'USER'] as const).map((r) => (
            <button
              key={r}
              onClick={() => setRoleFilter(r)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer transition-all ${
                roleFilter === r
                  ? 'bg-blue-600 text-white shadow-xs'
                  : 'bg-slate-100 hover:bg-slate-200 text-slate-600'
              }`}
            >
              {r === 'ALL' ? 'All Roles' : r === 'ADMIN' ? 'Admins' : 'Designers (User)'}
            </button>
          ))}
        </div>
      </div>

      {/* Users Table */}
      <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-xs">
        {isLoading ? (
          <div className="py-16 text-center text-slate-400 text-xs">Loading user directory from MongoDB...</div>
        ) : filteredUsers.length === 0 ? (
          <div className="py-16 text-center text-slate-400 text-xs">No user accounts matched your search.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 uppercase font-semibold">
                <tr>
                  <th className="px-5 py-3.5">User Name</th>
                  <th className="px-5 py-3.5">Email Address</th>
                  <th className="px-5 py-3.5">Role Authority</th>
                  <th className="px-5 py-3.5">Projects Created</th>
                  <th className="px-5 py-3.5">Registered</th>
                  <th className="px-5 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredUsers.map((u) => (
                  <tr key={u._id} className="hover:bg-slate-50/50 transition-colors">
                    <td className="px-5 py-3.5 font-bold text-slate-900 flex items-center gap-2.5">
                      <div className="w-8 h-8 rounded-full bg-blue-100 text-blue-700 flex items-center justify-center font-bold text-xs shrink-0">
                        {u.name.charAt(0).toUpperCase()}
                      </div>
                      <div className="min-w-0">
                        <div className="truncate">{u.name}</div>
                        <div className="text-[10px] text-slate-400 font-mono font-normal truncate">
                          ID: {u._id}
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-3.5 text-slate-600">{u.email}</td>
                    <td className="px-5 py-3.5">
                      <span
                        className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full font-bold text-[10px] ${
                          u.role === 'ADMIN'
                            ? 'bg-red-50 text-red-700 border border-red-200'
                            : 'bg-slate-100 text-slate-700'
                        }`}
                      >
                        <Shield className="w-3 h-3" />
                        <span>{u.role}</span>
                      </span>
                    </td>
                    <td className="px-5 py-3.5">
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-emerald-50 text-emerald-700 font-semibold text-[11px]">
                        <FolderKanban className="w-3 h-3" />
                        <span>{u.projectCount ?? 0}</span>
                      </span>
                    </td>
                    <td className="px-5 py-3.5 text-slate-500">
                      {new Date(u.createdAt || Date.now()).toLocaleDateString()}
                    </td>
                    <td className="px-5 py-3.5 text-right space-x-1.5">
                      <button
                        onClick={() => setSelectedUser(u)}
                        className="px-2.5 py-1 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-[11px] font-semibold inline-flex items-center gap-1 cursor-pointer transition-colors"
                        title="View User Details"
                      >
                        <Eye className="w-3 h-3" />
                        <span>Inspect</span>
                      </button>
                      <button
                        onClick={() => requestToggleRole(u)}
                        disabled={u._id === currentAdminId}
                        title={u._id === currentAdminId ? 'You cannot demote your own account' : undefined}
                        className="px-2.5 py-1 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-[11px] font-semibold cursor-pointer transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
                      >
                        {u.role === 'ADMIN' ? 'Demote' : 'Promote'}
                      </button>
                      <button
                        onClick={() => setUserToDelete(u)}
                        disabled={u._id === currentAdminId}
                        className="p-1 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg cursor-pointer transition-colors disabled:opacity-30 disabled:cursor-not-allowed"
                        title={u._id === currentAdminId ? 'You cannot delete your own account' : 'Delete User'}
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* User Information Inspect Modal */}
      {selectedUser && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs">
          <div className="bg-white border border-slate-200 rounded-2xl shadow-xl w-full max-w-md p-6">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100 mb-4">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-full bg-blue-100 text-blue-700 flex items-center justify-center font-bold text-xs">
                  {selectedUser.name.charAt(0).toUpperCase()}
                </div>
                <div>
                  <h2 className="text-sm font-bold text-slate-900">{selectedUser.name}</h2>
                  <span className="text-[11px] text-slate-500">{selectedUser.email}</span>
                </div>
              </div>
              <button
                onClick={() => setSelectedUser(null)}
                className="text-slate-400 hover:text-slate-600 p-1 rounded-lg cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-3.5 text-xs">
              <div className="p-3 bg-slate-50 rounded-xl border border-slate-100 flex items-center justify-between">
                <span className="text-slate-500">Security Authority</span>
                <span
                  className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full font-bold text-[10px] ${
                    selectedUser.role === 'ADMIN'
                      ? 'bg-red-50 text-red-700 border border-red-200'
                      : 'bg-slate-200 text-slate-700'
                  }`}
                >
                  <Shield className="w-3 h-3" />
                  <span>{selectedUser.role}</span>
                </span>
              </div>

              <div className="p-3 bg-slate-50 rounded-xl border border-slate-100 flex items-center justify-between">
                <span className="text-slate-500">Total Saved Projects</span>
                <span className="font-bold text-slate-900">{selectedUser.projectCount ?? 0}</span>
              </div>

              <div className="p-3 bg-slate-50 rounded-xl border border-slate-100 flex items-center justify-between">
                <span className="text-slate-500">Member Since</span>
                <span className="font-bold text-slate-900">
                  {new Date(selectedUser.createdAt || Date.now()).toLocaleDateString()}
                </span>
              </div>

              {/* Favorites summary */}
              <div className="p-3 bg-slate-50 rounded-xl border border-slate-100">
                <div className="flex items-center gap-1 font-semibold text-slate-700 mb-1">
                  <Palette className="w-3.5 h-3.5 text-pink-600" />
                  <span>Favorite Paint Colors</span>
                </div>
                {selectedUser.favoriteColors && selectedUser.favoriteColors.length > 0 ? (
                  <div className="flex flex-wrap gap-1 mt-1">
                    {selectedUser.favoriteColors.map((fav, i) => (
                      <span key={i} className="px-2 py-0.5 bg-white border border-slate-200 rounded text-[10px]">
                        {fav}
                      </span>
                    ))}
                  </div>
                ) : (
                  <span className="text-slate-400 text-[11px]">No color favorites saved</span>
                )}
              </div>

              <div className="p-3 bg-slate-50 rounded-xl border border-slate-100">
                <div className="flex items-center gap-1 font-semibold text-slate-700 mb-1">
                  <Layers className="w-3.5 h-3.5 text-indigo-600" />
                  <span>Favorite Wallpaper Patterns</span>
                </div>
                {selectedUser.favoritePatterns && selectedUser.favoritePatterns.length > 0 ? (
                  <div className="flex flex-wrap gap-1 mt-1">
                    {selectedUser.favoritePatterns.map((fav, i) => (
                      <span key={i} className="px-2 py-0.5 bg-white border border-slate-200 rounded text-[10px]">
                        {fav}
                      </span>
                    ))}
                  </div>
                ) : (
                  <span className="text-slate-400 text-[11px]">No pattern favorites saved</span>
                )}
              </div>

              <div className="pt-2 text-[10px] text-slate-400">
                Database Reference: <span className="font-mono">{selectedUser._id}</span>
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-4 border-t border-slate-100 mt-5">
              <button
                onClick={() => requestToggleRole(selectedUser)}
                disabled={selectedUser._id === currentAdminId}
                className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-semibold cursor-pointer transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
              >
                {selectedUser.role === 'ADMIN' ? 'Demote to USER' : 'Promote to ADMIN'}
              </button>
              <button
                onClick={() => setSelectedUser(null)}
                className="px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-semibold cursor-pointer transition-colors"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Confirm Role Change Modal */}
      {pendingRoleChange && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs">
          <div className="bg-white border border-slate-200 rounded-2xl shadow-xl w-full max-w-sm p-6">
            <h3 className="text-base font-bold text-slate-900">Change User Role?</h3>
            <p className="text-xs text-slate-500 mt-2 leading-relaxed">
              Update role authority for <span className="font-semibold text-slate-800">{pendingRoleChange.user.name}</span> to{' '}
              <span className="font-bold text-slate-900">{pendingRoleChange.newRole}</span>?
            </p>
            <div className="flex items-center justify-end gap-2 mt-5 pt-4 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setPendingRoleChange(null)}
                disabled={isProcessing}
                className="px-3.5 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-semibold cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={confirmToggleRole}
                disabled={isProcessing}
                className="px-3.5 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-semibold cursor-pointer disabled:opacity-50"
              >
                {isProcessing ? 'Updating...' : 'Confirm Change'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Confirm Delete User Modal */}
      {userToDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs">
          <div className="bg-white border border-slate-200 rounded-2xl shadow-xl w-full max-w-sm p-6">
            <h3 className="text-base font-bold text-slate-900">Delete User Account?</h3>
            <p className="text-xs text-slate-500 mt-2 leading-relaxed">
              Permanently delete <span className="font-semibold text-slate-800">{userToDelete.name}</span> ({userToDelete.email})? This action cannot be undone.
            </p>
            <div className="flex items-center justify-end gap-2 mt-5 pt-4 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setUserToDelete(null)}
                disabled={isProcessing}
                className="px-3.5 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-semibold cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={confirmDeleteUser}
                disabled={isProcessing}
                className="px-3.5 py-2 bg-red-600 hover:bg-red-700 text-white rounded-xl text-xs font-semibold cursor-pointer disabled:opacity-50"
              >
                {isProcessing ? 'Deleting...' : 'Delete User'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
