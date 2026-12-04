import React, { useState } from 'react';
import { Lock, Bell, Globe, Save, CheckCircle2, AlertCircle } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { userService } from '../../api/userService';
import { useLanguage } from '../../context/LanguageContext';

export const SettingsPage = () => {
  const { user, updateUser } = useAuth();
  const { language, setLanguage } = useLanguage();

  // Password form state
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [pwdLoading, setPwdLoading] = useState(false);
  const [pwdSuccess, setPwdSuccess] = useState('');
  const [pwdError, setPwdError] = useState('');

  // Notification preferences (simple example stored in localStorage)
  const [notifyEmail, setNotifyEmail] = useState(
    JSON.parse(localStorage.getItem('notifyEmail') ?? 'true')
  );
  const [notifyPush, setNotifyPush] = useState(
    JSON.parse(localStorage.getItem('notifyPush') ?? 'true')
  );

  const handleChangePassword = async (e) => {
    e.preventDefault();
    setPwdError('');
    setPwdSuccess('');
    if (newPassword.length < 6) {
      setPwdError('New password must be at least 6 characters.');
      return;
    }
    if (newPassword !== confirmPassword) {
      setPwdError('Passwords do not match.');
      return;
    }
    setPwdLoading(true);
    try {
      await userService.changePassword({
        currentPassword,
        newPassword,
        confirmPassword,
      });
      setPwdSuccess('Password changed successfully!');
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
    } catch (err) {
      setPwdError(err?.message || 'Failed to change password');
    } finally {
      setPwdLoading(false);
    }
  };

  const handleSaveNotifications = () => {
    localStorage.setItem('notifyEmail', JSON.stringify(notifyEmail));
    localStorage.setItem('notifyPush', JSON.stringify(notifyPush));
    // In a real app, you might call an API here.
    alert('Notification preferences saved');
  };

  return (
    <div className="max-w-3xl mx-auto space-y-8 p-4">
      <h1 className="text-2xl font-extrabold text-slate-900">Settings</h1>

      {/* Password Change Card */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-2xs space-y-4">
        <div className="flex items-center gap-2 border-b pb-3">
          <Lock className="w-5 h-5 text-purple-700" />
          <h3 className="text-sm font-bold text-slate-900">Change Password</h3>
        </div>
        {pwdSuccess && (
          <div className="flex items-center gap-2 p-3 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-xl text-xs">
            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
            <span>{pwdSuccess}</span>
          </div>
        )}
        {pwdError && (
          <div className="flex items-center gap-2 p-3 bg-red-50 border border-red-200 text-red-800 rounded-xl text-xs">
            <AlertCircle className="w-4 h-4 text-red-600" />
            <span>{pwdError}</span>
          </div>
        )}
        <form onSubmit={handleChangePassword} className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase mb-1">
              Current Password
            </label>
            <input
              type="password"
              required
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-none focus:border-purple-700"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase mb-1">
              New Password
            </label>
            <input
              type="password"
              required
              minLength={6}
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-none focus:border-purple-700"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase mb-1">
              Confirm New Password
            </label>
            <input
              type="password"
              required
              minLength={6}
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-none focus:border-purple-700"
            />
          </div>
          <button
            type="submit"
            disabled={pwdLoading}
            className="inline-flex items-center gap-2 px-4 py-2 bg-purple-700 hover:bg-purple-800 text-white text-xs font-bold rounded-lg disabled:opacity-50"
          >
            <Lock className="w-3.5 h-3.5" />
            {pwdLoading ? 'Updating...' : 'Update Password'}
          </button>
        </form>
      </div>

      {/* Notification Preferences */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-2xs space-y-4">
        <div className="flex items-center gap-2 border-b pb-3">
          <Bell className="w-5 h-5 text-indigo-700" />
          <h3 className="text-sm font-bold text-slate-900">Notification Preferences</h3>
        </div>
        <div className="flex items-center space-x-4">
          <label className="flex items-center space-x-2 text-sm">
            <input
              type="checkbox"
              checked={notifyEmail}
              onChange={() => setNotifyEmail(!notifyEmail)}
              className="form-checkbox h-4 w-4 text-indigo-600"
            />
            <span>Email notifications</span>
          </label>
          <label className="flex items-center space-x-2 text-sm">
            <input
              type="checkbox"
              checked={notifyPush}
              onChange={() => setNotifyPush(!notifyPush)}
              className="form-checkbox h-4 w-4 text-indigo-600"
            />
            <span>Push notifications</span>
          </label>
        </div>
        <button
          onClick={handleSaveNotifications}
          className="mt-3 inline-flex items-center gap-2 px-4 py-2 bg-indigo-700 hover:bg-indigo-800 text-white text-xs font-bold rounded-lg"
        >
          <Save className="w-3.5 h-3.5" /> Save Preferences
        </button>
      </div>

      {/* Language Preference */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-2xs space-y-4">
        <div className="flex items-center gap-2 border-b pb-3">
          <Globe className="w-5 h-5 text-green-700" />
          <h3 className="text-sm font-bold text-slate-900">Language</h3>
        </div>
        <select
          value={language}
          onChange={(e) => setLanguage(e.target.value)}
          className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-none"
        >
          <option value="en">English</option>
          <option value="es">Español</option>
          <option value="fr">Français</option>
          {/* Add more options as needed */}
        </select>
      </div>
    </div>
  );
};
