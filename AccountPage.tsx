
import React, { useState } from 'react';
import { UserApiKey } from '../types';

interface AccountPageProps {
  user: UserApiKey;
  onUpdateUser: (user: UserApiKey) => void;
}

const AccountPage: React.FC<AccountPageProps> = ({ user, onUpdateUser }) => {
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [msg, setMsg] = useState({ type: '', content: '' });

  const handleChangePassword = (e: React.FormEvent) => {
    e.preventDefault();
    if (newPassword !== confirmPassword) {
      setMsg({ type: 'error', content: 'Mật khẩu không khớp.' });
      return;
    }
    if (newPassword.length < 4) {
      setMsg({ type: 'error', content: 'Mật khẩu quá ngắn.' });
      return;
    }

    onUpdateUser({ ...user, password: newPassword });
    setMsg({ type: 'success', content: 'Cập nhật mật khẩu thành công!' });
    setNewPassword('');
    setConfirmPassword('');
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <div className="bg-slate-800 border border-slate-700 rounded-2xl p-8 shadow-xl">
        <div className="flex items-center gap-6 mb-8 pb-8 border-b border-slate-700/50">
          <div className="w-20 h-20 bg-indigo-600 rounded-full flex items-center justify-center text-3xl font-black text-white">
            {/* Fix: user.name does not exist, use displayName or username */}
            {(user.displayName || user.username).charAt(0)}
          </div>
          <div>
            {/* Fix: user.name does not exist, use displayName or username */}
            <h2 className="text-2xl font-bold text-white">{user.displayName || user.username}</h2>
            <div className="flex gap-4 mt-2">
              <span className="text-xs font-mono bg-slate-900 px-2 py-1 rounded text-slate-400">{user.key}</span>
              <span className="text-xs font-bold uppercase tracking-widest text-indigo-400 bg-indigo-400/10 px-2 py-1 rounded">{user.role}</span>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10">
          <div className="bg-slate-900/50 p-4 rounded-xl border border-slate-700">
            <p className="text-[10px] uppercase font-bold text-slate-500 mb-1">Số dư Credit</p>
            <p className="text-2xl font-black text-emerald-400">{user.role === 'admin' ? '∞' : user.credits}</p>
          </div>
          <div className="bg-slate-900/50 p-4 rounded-xl border border-slate-700">
            <p className="text-[10px] uppercase font-bold text-slate-500 mb-1">Đã sử dụng</p>
            <p className="text-2xl font-black text-white">{user.totalUsed}</p>
          </div>
          <div className="bg-slate-900/50 p-4 rounded-xl border border-slate-700">
            <p className="text-[10px] uppercase font-bold text-slate-500 mb-1">Lượt thất bại</p>
            <p className="text-2xl font-black text-red-500">{user.totalFailed}</p>
          </div>
        </div>

        <div className="bg-slate-900 p-6 rounded-2xl border border-slate-700">
          <h3 className="text-lg font-bold text-white mb-6">Đổi mật khẩu</h3>
          <form onSubmit={handleChangePassword} className="space-y-4 max-w-sm">
            <div>
              <label className="block text-xs font-bold text-slate-500 uppercase mb-2">Mật khẩu mới</label>
              <input
                type="password"
                value={newPassword}
                onChange={e => setNewPassword(e.target.value)}
                className="w-full bg-slate-800 border border-slate-700 rounded-xl px-4 py-2 text-white"
                placeholder="••••••••"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-500 uppercase mb-2">Xác nhận mật khẩu</label>
              <input
                type="password"
                value={confirmPassword}
                onChange={e => setConfirmPassword(e.target.value)}
                className="w-full bg-slate-800 border border-slate-700 rounded-xl px-4 py-2 text-white"
                placeholder="••••••••"
              />
            </div>
            {msg.content && (
              <div className={`text-xs p-3 rounded-lg ${msg.type === 'error' ? 'bg-red-500/10 text-red-400' : 'bg-emerald-500/10 text-emerald-400'}`}>
                {msg.content}
              </div>
            )}
            <button
              type="submit"
              className="bg-indigo-600 hover:bg-indigo-500 text-white font-bold px-6 py-2.5 rounded-xl transition-all"
            >
              Cập nhật mật khẩu
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default AccountPage;
