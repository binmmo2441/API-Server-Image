
import React, { useState, useEffect } from 'react';
import { UserApiKey, UserPermissions } from '../types';
import { storageService } from '../services/storageService';

const Icons = {
  Shield: () => <i className="fa-solid fa-shield-halved"></i>,
  Refresh: () => <i className="fa-solid fa-arrows-rotate"></i>,
  UserPlus: () => <i className="fa-solid fa-user-plus"></i>,
  Edit: () => <i className="fa-solid fa-user-pen"></i>,
  Trash: () => <i className="fa-solid fa-trash-can"></i>,
  Key: () => <i className="fa-solid fa-key"></i>,
  Clock: () => <i className="fa-solid fa-clock"></i>,
  Zap: () => <i className="fa-solid fa-bolt"></i>
};

const DEFAULT_PERMISSIONS: UserPermissions = {
  fashionSuite: true,
  bannerSuite: false,
  batchSuite: false,
  adminDashboard: false
};

const getRemainingTime = (expiry?: number) => {
  if (!expiry || expiry === 0) return 'Vô thời hạn';
  const now = Date.now();
  if (now > expiry) return 'ĐÃ HẾT HẠN';
  const diff = expiry - now;
  const days = Math.ceil(diff / (1000 * 60 * 60 * 24));
  return `${days} ngày`;
};

interface KeyManagerProps {
  keys: UserApiKey[];
  onUpdateKeys: () => void;
}

export default function KeyManager({ keys, onUpdateKeys }: KeyManagerProps) {
  const [formData, setFormData] = useState({
    username: '',
    password: '',
    displayName: '',
    bananaToken: '',
    credits: 100
  });
  const [subscriptionMonths, setSubscriptionMonths] = useState(1);
  const [isUnlimited, setIsUnlimited] = useState(false);
  const [permissions, setPermissions] = useState<UserPermissions>(DEFAULT_PERMISSIONS);
  const [editMode, setEditMode] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);

  const handleEditClick = (user: UserApiKey) => {
    setFormData({
      username: user.username,
      password: user.password,
      displayName: user.displayName,
      bananaToken: user.bananaToken || '',
      credits: user.credits
    });
    setPermissions(user.permissions);
    setIsUnlimited(user.expirationDate === 0);
    setEditMode(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleCancelEdit = () => {
    setFormData({ username: '', password: '', displayName: '', bananaToken: '', credits: 100 });
    setPermissions(DEFAULT_PERMISSIONS);
    setEditMode(false);
    setSubscriptionMonths(1);
    setIsUnlimited(false);
  };

  const handleDelete = (username: string) => {
    if (username === 'admin') return alert("Không thể xóa Root Admin.");
    if (window.confirm(`Xóa vĩnh viễn user: ${username}?`)) {
      storageService.deleteUser(username);
      storageService.logEvent(`DELETE_USER: ${username}`);
      onUpdateKeys();
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setIsProcessing(true);

    const username = formData.username.trim().toLowerCase();
    
    // Kiểm tra tồn tại nếu không phải chế độ sửa
    if (!editMode && storageService.getUser(username)) {
      alert(`User "${username}" đã tồn tại!`);
      setIsProcessing(false);
      return;
    }

    const expirationDate = isUnlimited ? 0 : Date.now() + (subscriptionMonths * 30 * 24 * 60 * 60 * 1000);
    
    const userPayload: UserApiKey = {
      id: editMode ? keys.find(k => k.username === username)?.id || crypto.randomUUID() : crypto.randomUUID(),
      username,
      displayName: formData.displayName || username,
      password: formData.password || '123456',
      key: editMode ? keys.find(k => k.username === username)?.key || '' : 'pk_' + Math.random().toString(36).substr(2, 16),
      role: permissions.adminDashboard ? 'admin' : 'user',
      credits: formData.credits,
      totalUsed: editMode ? keys.find(k => k.username === username)?.totalUsed || 0 : 0,
      totalFailed: editMode ? keys.find(k => k.username === username)?.totalFailed || 0 : 0,
      status: 'active',
      createdAt: editMode ? keys.find(k => k.username === username)?.createdAt || Date.now() : Date.now(),
      expirationDate,
      permissions,
      bananaToken: formData.bananaToken,
    };

    storageService.saveUser(userPayload);
    storageService.logEvent(`${editMode ? 'UPDATE' : 'CREATE'}_USER: ${username}`);
    onUpdateKeys();
    handleCancelEdit();
    setIsProcessing(false);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
      {/* FORM QUẢN TRỊ */}
      <div className="lg:col-span-1">
        <div className={`bg-[#0a0a0a] border ${editMode ? 'border-lime-500 shadow-[0_0_30px_rgba(132,204,22,0.1)]' : 'border-gray-800'} rounded-2xl p-6 sticky top-0 transition-all`}>
          <h3 className="text-sm font-bold text-white uppercase tracking-wider mb-6 flex items-center gap-3">
            {editMode ? <Icons.Edit /> : <Icons.UserPlus />}
            {editMode ? 'Chỉnh sửa Hồ sơ User' : 'Thêm / Ghi đè User mới'}
          </h3>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="text-[10px] font-bold text-gray-500 uppercase mb-1 block">Tên hiển thị</label>
              <input type="text" value={formData.displayName} onChange={e => setFormData({...formData, displayName: e.target.value})} className="w-full bg-gray-900 border border-gray-800 rounded p-2.5 text-xs text-white focus:border-lime-500 outline-none" required />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-[10px] font-bold text-gray-500 uppercase mb-1 block">Username {editMode && '(Locked)'}</label>
                <input type="text" disabled={editMode} value={formData.username} onChange={e => setFormData({...formData, username: e.target.value})} className="w-full bg-gray-900 border border-gray-800 rounded p-2.5 text-xs text-white disabled:opacity-50" required />
              </div>
              <div>
                <label className="text-[10px] font-bold text-gray-500 uppercase mb-1 block">Password</label>
                <input type="text" value={formData.password} onChange={e => setFormData({...formData, password: e.target.value})} className="w-full bg-gray-900 border border-gray-800 rounded p-2.5 text-xs text-white" required />
              </div>
            </div>

            <div className="bg-gray-900/50 p-4 rounded border border-gray-800">
              <div className="flex justify-between items-center mb-3">
                <label className="text-[10px] font-bold text-blue-500 uppercase flex items-center gap-2"><Icons.Clock /> Thời hạn sử dụng</label>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input type="checkbox" checked={isUnlimited} onChange={e => setIsUnlimited(e.target.checked)} className="accent-blue-500" />
                  <span className="text-[9px] font-bold text-gray-300 uppercase">Vĩnh viễn</span>
                </label>
              </div>

              {!isUnlimited && (
                <>
                  <input type="range" min="1" max="12" value={subscriptionMonths} onChange={e => setSubscriptionMonths(parseInt(e.target.value))} className="w-full h-1 bg-gray-700 rounded appearance-none cursor-pointer accent-blue-500" />
                  <div className="flex justify-between mt-2">
                    <span className="text-xs font-bold text-white">{subscriptionMonths} Tháng</span>
                    <span className="text-[9px] text-gray-500">Hết hạn: {new Date(Date.now() + subscriptionMonths * 30 * 24 * 60 * 60 * 1000).toLocaleDateString()}</span>
                  </div>
                </>
              )}
            </div>

            <div>
              <label className="text-[10px] font-bold text-gray-500 uppercase mb-1 block">Credits Số dư</label>
              <input type="number" value={formData.credits} onChange={e => setFormData({...formData, credits: Number(e.target.value)})} className="w-full bg-gray-900 border border-gray-800 rounded p-2.5 text-xs text-white" />
            </div>

            <div className="border border-orange-500/30 bg-orange-900/10 rounded p-3">
              <label className="text-[10px] font-bold text-orange-500 uppercase mb-1 block flex items-center gap-2"><Icons.Key /> Banana Token (Optional)</label>
              <input type="text" value={formData.bananaToken} onChange={e => setFormData({...formData, bananaToken: e.target.value})} className="w-full bg-black border border-orange-500/30 rounded p-2 text-xs text-orange-100 outline-none" placeholder="Cấp sẵn token cho user..." />
            </div>

            <div className="border-t border-gray-800 pt-4">
              <label className="text-[10px] font-bold text-gray-500 uppercase mb-3 block">Phân quyền Hệ thống</label>
              <div className="space-y-2">
                <label className="flex items-center gap-3 bg-gray-900 p-2.5 rounded border border-gray-800 cursor-pointer hover:border-lime-500/50">
                  <input type="checkbox" checked={permissions.fashionSuite} onChange={e => setPermissions({...permissions, fashionSuite: e.target.checked})} className="accent-lime-500" />
                  <span className="text-xs font-bold text-gray-300">Studio Thời trang & Video</span>
                </label>
                <label className="flex items-center gap-3 bg-gray-900 p-2.5 rounded border border-gray-800 cursor-pointer hover:border-purple-500/50">
                  <input type="checkbox" checked={permissions.bannerSuite} onChange={e => setPermissions({...permissions, bannerSuite: e.target.checked})} className="accent-purple-500" />
                  <span className="text-xs font-bold text-gray-300">Thiết kế Banner Pro</span>
                </label>
                <label className="flex items-center gap-3 bg-gray-900 p-2.5 rounded border border-red-500/20 cursor-pointer hover:border-red-500/50">
                  <input type="checkbox" checked={permissions.adminDashboard} onChange={e => setPermissions({...permissions, adminDashboard: e.target.checked})} className="accent-red-500" />
                  <span className="text-xs font-bold text-red-400">Admin Dashboard</span>
                </label>
              </div>
            </div>

            <div className="flex gap-2 pt-2">
              {editMode && <button type="button" onClick={handleCancelEdit} className="flex-1 bg-gray-800 hover:bg-gray-700 text-white font-bold py-3 rounded uppercase text-[10px]">Hủy</button>}
              <button type="submit" disabled={isProcessing} className={`flex-1 font-bold py-3 rounded uppercase text-[10px] ${editMode ? 'bg-lime-500 text-black' : 'bg-white text-black'}`}>
                {isProcessing ? 'Processing...' : editMode ? 'Lưu Thay Đổi' : 'Tạo / Ghi đè User'}
              </button>
            </div>
          </form>
        </div>
      </div>

      {/* DANH SÁCH USER */}
      <div className="lg:col-span-2">
        <div className="bg-[#0a0a0a] border border-gray-800 rounded-xl overflow-hidden shadow-2xl h-full flex flex-col">
          <div className="p-4 border-b border-gray-800 bg-gray-900/30 flex justify-between items-center">
            <h3 className="text-xs font-bold text-white uppercase tracking-wider flex items-center gap-2">
              <Icons.Shield /> Hệ thống user Media Pro ({keys.length})
            </h3>
            <button onClick={onUpdateKeys} className="text-gray-500 hover:text-white transition-colors"><Icons.Refresh /></button>
          </div>
          <div className="flex-1 overflow-y-auto">
            <table className="w-full text-left border-collapse">
              <thead className="sticky top-0 bg-[#0a0a0a] z-10 border-b border-gray-800">
                <tr className="text-[10px] text-gray-500 uppercase">
                  <th className="p-4 font-bold">User Info</th>
                  <th className="p-4 font-bold text-center">Credits</th>
                  <th className="p-4 font-bold">Trạng thái gói</th>
                  <th className="p-4 font-bold text-right">Action</th>
                </tr>
              </thead>
              <tbody className="text-xs">
                {keys.map(user => {
                  const isExpired = user.expirationDate > 0 && Date.now() > user.expirationDate;
                  return (
                    <tr key={user.id} className="border-b border-gray-800/50 hover:bg-gray-900/30 transition-colors">
                      <td className="p-4">
                        <div className="font-bold text-white flex items-center gap-2">
                          {user.displayName}
                          {user.role === 'admin' && <span className="bg-red-500/10 text-red-500 text-[8px] px-1.5 rounded border border-red-500/20">ROOT</span>}
                        </div>
                        <div className="text-[10px] text-gray-500 font-mono">@{user.username} | P: {user.password}</div>
                      </td>
                      <td className="p-4 text-center font-bold text-emerald-500">
                        {user.role === 'admin' ? '∞' : user.credits.toLocaleString()}
                      </td>
                      <td className="p-4">
                        <div className={`text-[9px] font-bold ${isExpired ? 'text-red-500' : 'text-lime-500'}`}>
                          {isExpired ? 'HẾT HẠN' : user.expirationDate === 0 ? 'VĨNH VIỄN' : 'HOẠT ĐỘNG'}
                        </div>
                        <div className="text-[9px] text-gray-500 font-mono">{getRemainingTime(user.expirationDate)}</div>
                      </td>
                      <td className="p-4 text-right">
                        <div className="flex items-center justify-end gap-3">
                          <button onClick={() => handleEditClick(user)} className="text-gray-500 hover:text-lime-500 transition-colors"><Icons.Edit /></button>
                          <button onClick={() => handleDelete(user.username)} className="text-gray-500 hover:text-red-500 transition-colors"><Icons.Trash /></button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
