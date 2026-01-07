
import React, { useState } from 'react';
import { BackendServer } from '../types';

interface ServerManagerProps {
  servers: BackendServer[];
  onUpdateServers: (servers: BackendServer[]) => void;
}

const ServerManager: React.FC<ServerManagerProps> = ({ servers, onUpdateServers }) => {
  const [newServer, setNewServer] = useState({ name: '', url: '' });

  const addServer = () => {
    if (!newServer.name || !newServer.url) return;
    const server: BackendServer = {
      id: Math.random().toString(36).substr(2, 9),
      name: newServer.name,
      url: newServer.url,
      isActive: servers.length === 0,
      status: 'online'
    };
    onUpdateServers([...servers, server]);
    setNewServer({ name: '', url: '' });
  };

  const toggleActive = (id: string) => {
    onUpdateServers(servers.map(s => ({
      ...s,
      isActive: s.id === id
    })));
  };

  const removeServer = (id: string) => {
    onUpdateServers(servers.filter(s => s.id !== id));
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="bg-slate-800 border border-slate-700 rounded-xl p-6">
        <h3 className="text-lg font-semibold text-white mb-4">Thêm Server Đầu Vào (Backend)</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <input
            type="text"
            placeholder="Tên Server (VD: Server Chính, Server Dự Phòng 1)"
            value={newServer.name}
            onChange={e => setNewServer({...newServer, name: e.target.value})}
            className="bg-slate-900 border border-slate-700 rounded-lg px-4 py-2 text-white text-sm"
          />
          <input
            type="text"
            placeholder="URL API Endpoint"
            value={newServer.url}
            onChange={e => setNewServer({...newServer, url: e.target.value})}
            className="bg-slate-900 border border-slate-700 rounded-lg px-4 py-2 text-white text-sm"
          />
        </div>
        <button
          onClick={addServer}
          className="mt-4 px-6 py-2 bg-indigo-600 text-white rounded-lg text-sm font-medium hover:bg-indigo-500 transition-colors"
        >
          Lưu Server
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {servers.map(server => (
          <div 
            key={server.id} 
            className={`p-5 rounded-xl border transition-all ${
              server.isActive ? 'bg-indigo-600/10 border-indigo-500' : 'bg-slate-800 border-slate-700 opacity-70'
            }`}
          >
            <div className="flex justify-between items-start mb-3">
              <div>
                <h4 className="font-bold text-white">{server.name}</h4>
                <p className="text-xs text-slate-400 font-mono mt-1 truncate max-w-[200px]">{server.url}</p>
              </div>
              <div className="flex items-center gap-2">
                <span className={`w-2 h-2 rounded-full ${server.status === 'online' ? 'bg-green-500' : 'bg-red-500'}`}></span>
                <span className="text-[10px] text-slate-400 uppercase font-bold">{server.status}</span>
              </div>
            </div>
            <div className="flex gap-2 mt-4">
              {!server.isActive && (
                <button 
                  onClick={() => toggleActive(server.id)}
                  className="flex-1 py-1.5 bg-indigo-600 text-white text-xs rounded font-bold hover:bg-indigo-500"
                >
                  Switch To This
                </button>
              )}
              <button 
                onClick={() => removeServer(server.id)}
                className="px-3 py-1.5 border border-red-500/50 text-red-400 text-xs rounded hover:bg-red-500/10"
              >
                Xóa
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default ServerManager;
