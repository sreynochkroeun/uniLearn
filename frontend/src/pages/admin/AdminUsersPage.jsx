import React, { useState, useEffect } from 'react';
import {
  Users,
  UserPlus,
  Search,
  ShieldCheck,
  GraduationCap,
  BookOpen,
  CheckCircle,
  XCircle,
  Trash2,
  Lock,
  Unlock,
  AlertCircle,
  X,
  UserCog
} from 'lucide-react';
import { adminService } from '../../api/adminService';
import { useAuth } from '../../context/AuthContext';
import { useLanguage } from '../../context/LanguageContext';

export const AdminUsersPage = ({ initialRole = '' }) => {
  const { user: currentAdmin } = useAuth();
  const { t } = useLanguage();

  const [users, setUsers] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [selectedRole, setSelectedRole] = useState(initialRole); // '' | 'ROLE_STUDENT' | 'ROLE_TEACHER' | 'ROLE_ADMIN'

  useEffect(() => {
    setSelectedRole(initialRole);
  }, [initialRole]);

  // Create User Modal
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [newName, setNewName] = useState('');
  const [newEmail, setNewEmail] = useState('');
  const [newPassword, setNewPassword] = useState('password123');
  const [newRole, setNewRole] = useState('ROLE_TEACHER');
  const [createLoading, setCreateLoading] = useState(false);
  const [createError, setCreateError] = useState('');

  // Promote / Role Change Modal
  const [roleModalUser, setRoleModalUser] = useState(null);
  const [targetRole, setTargetRole] = useState('');
  const [roleUpdateLoading, setRoleUpdateLoading] = useState(false);
  const [roleUpdateError, setRoleUpdateError] = useState('');

  useEffect(() => {
    fetchData();
  }, [search, selectedRole]);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [usersRes, statsRes] = await Promise.all([
        adminService.getAllUsers(search, selectedRole),
        adminService.getStats(),
      ]);
      setUsers(usersRes.data || []);
      setStats(statsRes.data || null);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateUser = async (e) => {
    e.preventDefault();
    setCreateError('');
    setCreateLoading(true);

    try {
      await adminService.createUser({
        name: newName.trim(),
        email: newEmail.trim().toLowerCase(),
        password: newPassword,
        role: newRole,
      });

      setShowCreateModal(false);
      setNewName('');
      setNewEmail('');
      setNewPassword('password123');
      setNewRole('ROLE_TEACHER');
      fetchData();
    } catch (err) {
      setCreateError(err?.message || 'Failed to create user account.');
    } finally {
      setCreateLoading(false);
    }
  };

  const handleOpenRoleModal = (u) => {
    setRoleModalUser(u);
    setTargetRole(u.role);
    setRoleUpdateError('');
  };

  const handleUpdateRole = async (e) => {
    e.preventDefault();
    if (!roleModalUser || !targetRole) return;
    setRoleUpdateError('');
    setRoleUpdateLoading(true);

    try {
      await adminService.updateUserRole(roleModalUser.id, targetRole);
      setRoleModalUser(null);
      fetchData();
    } catch (err) {
      setRoleUpdateError(err?.message || 'Failed to update user role.');
    } finally {
      setRoleUpdateLoading(false);
    }
  };

  const handleToggleStatus = async (userId) => {
    try {
      await adminService.toggleUserStatus(userId);
      fetchData();
    } catch (err) {
      alert(err?.message || 'Failed to toggle account status.');
    }
  };

  const handleDeleteUser = async (userId, userName) => {
    if (!window.confirm(`Are you sure you want to permanently delete account "${userName}"?`)) {
      return;
    }
    try {
      await adminService.deleteUser(userId);
      fetchData();
    } catch (err) {
      alert(err?.message || 'Failed to delete account.');
    }
  };

  const getRoleBadge = (role) => {
    switch (role) {
      case 'ROLE_ADMIN':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-purple-100 text-purple-800 border border-purple-200">
            <ShieldCheck className="w-3 h-3" /> {t.roleAdmin}
          </span>
        );
      case 'ROLE_TEACHER':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-blue-100 text-blue-800 border border-blue-200">
            <BookOpen className="w-3 h-3" /> {t.roleInstructor}
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-slate-100 text-slate-800 border border-slate-200">
            <GraduationCap className="w-3 h-3" /> {t.roleStudent}
          </span>
        );
    }
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="px-2 py-0.5 rounded text-[11px] font-bold bg-purple-100 text-purple-800">
              {t.adminMgmtBadge}
            </span>
            <span className="text-xs text-slate-500">• {t.adminMgmtSub}</span>
          </div>
          <h1 className="text-2xl font-bold text-slate-900">{t.adminDirectoryTitle}</h1>
          <p className="text-xs text-slate-500 mt-1">
            {t.adminDirectoryDesc}
          </p>
        </div>

        <button
          onClick={() => setShowCreateModal(true)}
          className="inline-flex items-center gap-2 px-4 py-2.5 bg-blue-700 hover:bg-blue-800 text-white text-xs font-bold rounded-lg shadow-2xs transition self-start sm:self-center"
        >
          <UserPlus className="w-4 h-4" />
          {t.adminCreateBtn}
        </button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-2xs">
          <div className="text-xs text-slate-500 font-medium">{t.adminTotalAccounts}</div>
          <div className="text-2xl font-extrabold text-slate-900 mt-1">
            {stats?.totalUsers ?? users.length}
          </div>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-2xs">
          <div className="text-xs text-blue-700 font-medium">{t.adminStudentsEnrolled}</div>
          <div className="text-2xl font-extrabold text-blue-700 mt-1">
            {stats?.studentCount ?? 0}
          </div>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-2xs">
          <div className="text-xs text-indigo-700 font-medium">{t.adminFacultyInstructors}</div>
          <div className="text-2xl font-extrabold text-indigo-700 mt-1">
            {stats?.teacherCount ?? 0}
          </div>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-2xs">
          <div className="text-xs text-purple-700 font-medium">{t.adminSystemAdmins}</div>
          <div className="text-2xl font-extrabold text-purple-700 mt-1">
            {stats?.adminCount ?? 0}
          </div>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-2xs flex flex-col sm:flex-row gap-3 items-center justify-between">
        <div className="relative flex-1 w-full sm:w-auto">
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={t.adminSearchPlaceholder}
            className="w-full pl-9 pr-4 py-2 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:border-blue-700 transition"
          />
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
        </div>

        <div className="flex items-center gap-1.5 w-full sm:w-auto overflow-x-auto pb-1 sm:pb-0">
          <button
            onClick={() => setSelectedRole('')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
              selectedRole === ''
                ? 'bg-slate-900 text-white'
                : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
            }`}
          >
            {t.adminTabAll}
          </button>
          <button
            onClick={() => setSelectedRole('ROLE_STUDENT')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
              selectedRole === 'ROLE_STUDENT'
                ? 'bg-blue-700 text-white'
                : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
            }`}
          >
            {t.adminTabStudents}
          </button>
          <button
            onClick={() => setSelectedRole('ROLE_TEACHER')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
              selectedRole === 'ROLE_TEACHER'
                ? 'bg-indigo-700 text-white'
                : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
            }`}
          >
            {t.adminTabTeachers}
          </button>
          <button
            onClick={() => setSelectedRole('ROLE_ADMIN')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
              selectedRole === 'ROLE_ADMIN'
                ? 'bg-purple-700 text-white'
                : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
            }`}
          >
            {t.adminTabAdmins}
          </button>
        </div>
      </div>

      {/* Users Data Table */}
      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-2xs">
        {loading ? (
          <div className="py-16 text-center">
            <div className="w-6 h-6 border-2 border-blue-800 border-t-transparent rounded-full animate-spin mx-auto" />
          </div>
        ) : users.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 uppercase tracking-wider font-semibold text-[11px]">
                <tr>
                  <th className="px-5 py-3.5">{t.adminColUser}</th>
                  <th className="px-4 py-3.5">ID (MSSV/GV)</th>
                  <th className="px-4 py-3.5">{t.adminColEmail}</th>
                  <th className="px-4 py-3.5">{t.adminColRole}</th>
                  <th className="px-4 py-3.5">{t.adminColStatus}</th>
                  <th className="px-4 py-3.5">{t.adminColDate}</th>
                  <th className="px-4 py-3.5 text-right">{t.adminColActions}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-700">
                {users.map((u) => {
                  const isCurrentAdmin = currentAdmin?.id === u.id;

                  return (
                    <tr key={u.id} className="hover:bg-slate-50/70 transition">
                      <td className="px-5 py-3.5">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-full bg-blue-50 text-blue-800 font-bold flex items-center justify-center border border-blue-200 text-xs">
                            {u.name?.charAt(0).toUpperCase() || 'U'}
                          </div>
                          <div>
                            <div className="font-bold text-slate-900">{u.name}</div>
                            {isCurrentAdmin && (
                              <span className="text-[10px] text-purple-700 font-bold">
                                ({t.roleAdmin})
                              </span>
                            )}
                          </div>
                        </div>
                      </td>

                      <td className="px-4 py-3.5">
                        <span className="font-mono text-[11px] font-bold text-slate-800 bg-slate-100 px-2 py-0.5 rounded border border-slate-200">
                          {u.institutionalId || 'N/A'}
                        </span>
                      </td>

                      <td className="px-4 py-3.5 font-medium text-slate-600">{u.email}</td>

                      <td className="px-4 py-3.5">{getRoleBadge(u.role)}</td>

                      <td className="px-4 py-3.5">
                        {u.active ? (
                          <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">
                            <CheckCircle className="w-3 h-3" /> {t.adminStatusActive}
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 text-[11px] font-bold text-red-700 bg-red-50 px-2 py-0.5 rounded-full border border-red-200">
                            <XCircle className="w-3 h-3" /> {t.adminStatusSuspended}
                          </span>
                        )}
                      </td>

                      <td className="px-4 py-3.5 text-slate-500">
                        {u.createdAt ? new Date(u.createdAt).toLocaleDateString() : 'N/A'}
                      </td>

                      <td className="px-4 py-3.5 text-right">
                        <div className="inline-flex items-center gap-1.5">
                          {/* Promote / Change Role Button */}
                          <button
                            onClick={() => handleOpenRoleModal(u)}
                            disabled={isCurrentAdmin}
                            title={isCurrentAdmin ? 'Cannot modify own role' : t.adminRoleBtn}
                            className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-bold text-blue-700 hover:text-blue-900 bg-blue-50 hover:bg-blue-100 rounded-lg transition disabled:opacity-30"
                          >
                            <UserCog className="w-3.5 h-3.5" />
                            <span>{t.adminRoleBtn}</span>
                          </button>

                          {/* Toggle Active / Inactive */}
                          <button
                            onClick={() => handleToggleStatus(u.id)}
                            disabled={isCurrentAdmin}
                            title={
                              isCurrentAdmin
                                ? 'Cannot disable self'
                                : u.active
                                ? t.adminSuspendTitle
                                : t.adminActivateTitle
                            }
                            className={`p-1.5 rounded-lg transition disabled:opacity-30 ${
                              u.active
                                ? 'text-amber-600 hover:bg-amber-50'
                                : 'text-emerald-600 hover:bg-emerald-50'
                            }`}
                          >
                            {u.active ? (
                              <Lock className="w-3.5 h-3.5" />
                            ) : (
                              <Unlock className="w-3.5 h-3.5" />
                            )}
                          </button>

                          {/* Delete Account */}
                          <button
                            onClick={() => handleDeleteUser(u.id, u.name)}
                            disabled={isCurrentAdmin}
                            title={isCurrentAdmin ? 'Cannot delete self' : t.adminDeleteTitle}
                            className="p-1.5 text-slate-400 hover:text-red-700 hover:bg-red-50 rounded-lg transition disabled:opacity-30"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="p-12 text-center text-slate-500 space-y-2">
            <Users className="w-10 h-10 text-slate-300 mx-auto" />
            <div className="font-semibold text-slate-700 text-sm">No accounts found</div>
            <p className="text-xs max-w-xs mx-auto">
              No users matched your search criteria or role filter.
            </p>
          </div>
        )}
      </div>

      {/* Modal: Provision Faculty or Admin Account */}
      {showCreateModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-slate-200 space-y-5">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div>
                <h3 className="text-base font-bold text-slate-900">Provision Academic Account</h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Create privileged Instructor or Admin credentials
                </p>
              </div>
              <button
                onClick={() => setShowCreateModal(false)}
                className="p-1.5 text-slate-400 hover:text-slate-600 rounded-lg transition"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {createError && (
              <div className="p-3 bg-red-50 border border-red-200 text-red-700 text-xs rounded-lg flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                {createError}
              </div>
            )}

            <form onSubmit={handleCreateUser} className="space-y-4">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1">
                  Full Name & Title <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  placeholder="e.g. TS. Tran Thi C"
                  className="w-full px-3 py-2 text-xs bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-blue-700"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1">
                  Institutional Email <span className="text-red-500">*</span>
                </label>
                <input
                  type="email"
                  required
                  value={newEmail}
                  onChange={(e) => setNewEmail(e.target.value)}
                  placeholder="e.g. teacher.tran@unilearn.edu"
                  className="w-full px-3 py-2 text-xs bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-blue-700"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1">
                  Initial Password <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full px-3 py-2 text-xs bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-blue-700"
                />
                <p className="text-[11px] text-slate-400 mt-1">Minimum 6 characters</p>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1">
                  Assigned Authority Role <span className="text-red-500">*</span>
                </label>
                <div className="grid grid-cols-2 gap-3 mt-1">
                  <label
                    onClick={() => setNewRole('ROLE_TEACHER')}
                    className={`flex items-center gap-2 p-3 rounded-lg border text-xs font-semibold cursor-pointer transition ${
                      newRole === 'ROLE_TEACHER'
                        ? 'border-blue-700 bg-blue-50 text-blue-900'
                        : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                    }`}
                  >
                    <input
                      type="radio"
                      name="role-select"
                      checked={newRole === 'ROLE_TEACHER'}
                      onChange={() => setNewRole('ROLE_TEACHER')}
                    />
                    <span>Instructor (Teacher)</span>
                  </label>

                  <label
                    onClick={() => setNewRole('ROLE_ADMIN')}
                    className={`flex items-center gap-2 p-3 rounded-lg border text-xs font-semibold cursor-pointer transition ${
                      newRole === 'ROLE_ADMIN'
                        ? 'border-purple-700 bg-purple-50 text-purple-900'
                        : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                    }`}
                  >
                    <input
                      type="radio"
                      name="role-select"
                      checked={newRole === 'ROLE_ADMIN'}
                      onChange={() => setNewRole('ROLE_ADMIN')}
                    />
                    <span>Administrator</span>
                  </label>
                </div>
              </div>

              <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowCreateModal(false)}
                  className="px-4 py-2 text-xs font-semibold text-slate-600 hover:text-slate-900"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={createLoading}
                  className="px-5 py-2 bg-blue-700 hover:bg-blue-800 text-white text-xs font-bold rounded-lg shadow-2xs transition disabled:opacity-50"
                >
                  {createLoading ? 'Provisioning...' : 'Provision Account'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal: Promote or Change Role */}
      {roleModalUser && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-slate-200 space-y-5">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div>
                <h3 className="text-base font-bold text-slate-900">Change Role & Authority</h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Promote or adjust access for <span className="font-bold text-slate-800">{roleModalUser.name}</span>
                </p>
              </div>
              <button
                onClick={() => setRoleModalUser(null)}
                className="p-1.5 text-slate-400 hover:text-slate-600 rounded-lg transition"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {roleUpdateError && (
              <div className="p-3 bg-red-50 border border-red-200 text-red-700 text-xs rounded-lg flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                {roleUpdateError}
              </div>
            )}

            <form onSubmit={handleUpdateRole} className="space-y-4">
              <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 text-xs space-y-1">
                <div className="text-slate-500">
                  Email: <span className="font-semibold text-slate-800">{roleModalUser.email}</span>
                </div>
                <div className="text-slate-500 flex items-center gap-2">
                  <span>Current Role:</span> {getRoleBadge(roleModalUser.role)}
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-2">
                  Select Target Authority Role <span className="text-red-500">*</span>
                </label>
                <div className="space-y-2">
                  <label
                    onClick={() => setTargetRole('ROLE_STUDENT')}
                    className={`flex items-center gap-3 p-3 rounded-xl border text-xs font-semibold cursor-pointer transition ${
                      targetRole === 'ROLE_STUDENT'
                        ? 'border-blue-700 bg-blue-50 text-blue-900 shadow-2xs'
                        : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                    }`}
                  >
                    <input
                      type="radio"
                      name="target-role"
                      checked={targetRole === 'ROLE_STUDENT'}
                      onChange={() => setTargetRole('ROLE_STUDENT')}
                    />
                    <div>
                      <div className="font-bold text-slate-900">Student (ROLE_STUDENT)</div>
                      <div className="text-[11px] text-slate-500 font-normal">
                        Learner access only: browse courses, enroll, access materials, take quizzes.
                      </div>
                    </div>
                  </label>

                  <label
                    onClick={() => setTargetRole('ROLE_TEACHER')}
                    className={`flex items-center gap-3 p-3 rounded-xl border text-xs font-semibold cursor-pointer transition ${
                      targetRole === 'ROLE_TEACHER'
                        ? 'border-indigo-700 bg-indigo-50 text-indigo-900 shadow-2xs'
                        : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                    }`}
                  >
                    <input
                      type="radio"
                      name="target-role"
                      checked={targetRole === 'ROLE_TEACHER'}
                      onChange={() => setTargetRole('ROLE_TEACHER')}
                    />
                    <div>
                      <div className="font-bold text-slate-900">Faculty Instructor (ROLE_TEACHER)</div>
                      <div className="text-[11px] text-slate-500 font-normal">
                        Create and manage courses, design syllabus weeks, upload slide PDFs, create quizzes.
                      </div>
                    </div>
                  </label>

                  <label
                    onClick={() => setTargetRole('ROLE_ADMIN')}
                    className={`flex items-center gap-3 p-3 rounded-xl border text-xs font-semibold cursor-pointer transition ${
                      targetRole === 'ROLE_ADMIN'
                        ? 'border-purple-700 bg-purple-50 text-purple-900 shadow-2xs'
                        : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                    }`}
                  >
                    <input
                      type="radio"
                      name="target-role"
                      checked={targetRole === 'ROLE_ADMIN'}
                      onChange={() => setTargetRole('ROLE_ADMIN')}
                    />
                    <div>
                      <div className="font-bold text-slate-900">Administrator (ROLE_ADMIN)</div>
                      <div className="text-[11px] text-slate-500 font-normal">
                        Full institutional system clearance: provision users, promote roles, oversee all courses.
                      </div>
                    </div>
                  </label>
                </div>
              </div>

              <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setRoleModalUser(null)}
                  className="px-4 py-2 text-xs font-semibold text-slate-600 hover:text-slate-900"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={roleUpdateLoading || targetRole === roleModalUser.role}
                  className="px-5 py-2 bg-blue-700 hover:bg-blue-800 text-white text-xs font-bold rounded-lg shadow-2xs transition disabled:opacity-50"
                >
                  {roleUpdateLoading ? 'Saving Role...' : 'Save Role Assignment'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
