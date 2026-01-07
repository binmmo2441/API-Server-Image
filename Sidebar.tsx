
import React from 'react';

interface SidebarProps {
  activeTab: string;
  onTabChange: (tab: any) => void;
  role: 'admin' | 'user';
  onLogout: () => void;
}

const Sidebar: React.FC<SidebarProps> = ({ activeTab, onTabChange, role, onLogout }) => {
  const adminItems = [
    { id: 'dashboard', label: 'Thống kê', icon: 'fa-chart-line' },
    { id: 'servers', label: 'Quản lý Server', icon: 'fa-server' },
    { id: 'tokens', label: 'Token Bearer', icon: 'fa-key' },
    { id: 'keys', label: 'Quản lý API Key', icon: 'fa-user-lock' },
    { id: 'docs', label: 'Tài liệu API', icon: 'fa-book' },
    { id: 'playground', label: 'Dùng thử', icon: 'fa-flask' },
  ];

  const userItems = [
    { id: 'dashboard', label: 'Thống kê', icon: 'fa-chart-line' },
    { id: 'account', label: 'Tài khoản', icon: 'fa-user-circle' },
    { id: 'playground', label: 'Tạo ảnh', icon: 'fa-wand-magic-sparkles' },
    { id: 'docs', label: 'Tài liệu API', icon: 'fa-book' },
  ];

  const menuItems = role === 'admin' ? adminItems : userItems;

  return (
    <div className="w-64 bg-slate-950 border-r border-slate-800 flex flex-col h-screen sticky top-0">
      <div className="p-6">
        <div className="flex items-center gap-3 mb-8">
          <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center shadow-lg shadow-indigo-500/20">
            <i className="fa-solid fa-bolt-lightning text-white text-xl"></i>
          </div>
          <span className="font-bold text-xl tracking-tight text-white">API Ultra</span>
        </div>
        
        <nav className="space-y-1">
          {menuItems.map((item) => (
            <button
              key={item.id}
              onClick={() => onTabChange(item.id)}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-all ${
                activeTab === item.id 
                  ? 'bg-indigo-600/10 text-indigo-400 border border-indigo-600/20' 
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900'
              }`}
            >
              <i className={`fa-solid ${item.icon} w-5`}></i>
              {item.label}
            </button>
          ))}
        </nav>
      </div>

      <div className="mt-auto p-6 space-y-4">
        <button
          onClick={onLogout}
          className="w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium text-red-400 hover:bg-red-400/10 transition-all"
        >
          <i className="fa-solid fa-right-from-bracket w-5"></i>
          Đăng xuất
        </button>
        
        <div className="bg-slate-900 rounded-lg p-4">
          <p className="text-xs text-slate-500 uppercase font-semibold mb-2">Status</p>
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-green-500"></div>
            <p className="text-xs text-slate-300">Ready</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Sidebar;
