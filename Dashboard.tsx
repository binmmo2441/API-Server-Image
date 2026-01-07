
import React from 'react';
import { TokenStatus, RequestLog, UserApiKey } from '../types';

interface DashboardProps {
  tokens: TokenStatus[];
  logs: RequestLog[];
  userKeys: UserApiKey[];
  clearLogs: () => void;
  pricePerRequest: number;
  onUpdatePrice: (price: number) => void;
  currentUser: UserApiKey;
  fsLogs: any[];
}

const Dashboard: React.FC<DashboardProps> = ({ tokens, logs, userKeys, clearLogs, currentUser, fsLogs }) => {
  const isAdmin = currentUser.role === 'admin';
  const myLogs = isAdmin ? logs : logs.filter(l => l.proxyKeyId === currentUser.id);
  
  const totalActive = tokens.reduce((acc, t) => acc + t.activeRequests, 0);
  const totalCapacity = tokens.length * 10;
  const loadPercentage = totalCapacity > 0 ? (totalActive / totalCapacity) * 100 : 0;

  return (
    <div className="space-y-8">
      {/* SYSTEM STATS */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="bg-[#111827] border border-slate-800 p-7 rounded-[2.5rem] shadow-xl relative overflow-hidden group">
          <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:opacity-10 transition-opacity">
            <i className="fa-solid fa-microchip text-6xl text-white"></i>
          </div>
          <p className="text-slate-500 text-[10px] font-black uppercase tracking-widest mb-4">Cluster Utilization</p>
          <div className="flex items-end justify-between">
            <h3 className="text-4xl font-black text-white tracking-tighter">{totalActive}<span className="text-sm text-slate-600 font-medium ml-1">/{totalCapacity}</span></h3>
            <span className={`text-[10px] font-black px-2 py-1 rounded-lg ${loadPercentage > 80 ? 'bg-red-500/10 text-red-400' : 'bg-emerald-500/10 text-emerald-400'}`}>
              {loadPercentage.toFixed(0)}% LOAD
            </span>
          </div>
          <div className="w-full bg-slate-800 h-1.5 rounded-full mt-5 overflow-hidden">
            <div className={`h-full transition-all duration-700 ease-out ${loadPercentage > 80 ? 'bg-red-500 shadow-[0_0_10px_rgba(239,68,68,0.5)]' : 'bg-indigo-500 shadow-[0_0_10px_rgba(99,102,241,0.5)]'}`} style={{ width: `${loadPercentage}%` }}></div>
          </div>
        </div>

        <div className="bg-[#111827] border border-slate-800 p-7 rounded-[2.5rem] shadow-xl">
          <p className="text-slate-500 text-[10px] font-black uppercase tracking-widest mb-4">Node Health</p>
          <h3 className="text-4xl font-black text-indigo-400 tracking-tighter">{tokens.filter(t => t.status === 'online').length}<span className="text-sm text-slate-600 font-medium ml-1">/{tokens.length}</span></h3>
          <p className="text-[10px] text-slate-600 font-bold mt-3 uppercase tracking-wider">Bearer Instances OK</p>
        </div>

        <div className="bg-[#111827] border border-slate-800 p-7 rounded-[2.5rem] shadow-xl">
          <p className="text-slate-500 text-[10px] font-black uppercase tracking-widest mb-4">Filesystem Usage</p>
          <h3 className="text-4xl font-black text-white tracking-tighter">{userKeys.length}<span className="text-sm text-slate-600 font-medium ml-1">FILES</span></h3>
          <p className="text-[10px] text-slate-600 font-bold mt-3 uppercase tracking-wider">Provisioned JSONs</p>
        </div>

        <div className="bg-[#111827] border border-slate-800 p-7 rounded-[2.5rem] shadow-xl">
          <p className="text-slate-500 text-[10px] font-black uppercase tracking-widest mb-4">Success Throughput</p>
          <h3 className="text-4xl font-black text-emerald-400 tracking-tighter">{tokens.reduce((acc, t) => acc + t.successCount, 0)}</h3>
          <p className="text-[10px] text-slate-600 font-bold mt-3 uppercase tracking-wider">Requests Routed</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* MAIN PANEL */}
        <div className="lg:col-span-8 space-y-8">
          {/* LOAD BALANCER VISUAL */}
          <div className="bg-[#111827] border border-slate-800 rounded-[3rem] overflow-hidden shadow-2xl">
            <div className="px-10 py-7 border-b border-slate-800 bg-slate-900/50 flex justify-between items-center">
              <h3 className="font-black text-white text-xs uppercase tracking-widest flex items-center gap-4">
                <i className="fa-solid fa-microchip text-indigo-500"></i> Bearer Cluster Distribution
              </h3>
            </div>
            <div className="p-10 grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-4">
              {tokens.map(t => (
                <div key={t.id} className={`p-4 rounded-2xl border transition-all duration-300 ${t.activeRequests >= 10 ? 'bg-red-500/5 border-red-500/20' : 'bg-slate-900/80 border-slate-800'}`}>
                  <div className="flex justify-between items-center mb-4">
                    <span className="text-[8px] font-black text-slate-500 font-mono tracking-tighter">{t.id}</span>
                    <div className={`w-1.5 h-1.5 rounded-full ${t.status === 'online' ? 'bg-emerald-500 animate-pulse' : 'bg-red-500'}`}></div>
                  </div>
                  <div className="flex gap-0.5 mb-3">
                    {Array.from({ length: 10 }).map((_, i) => (
                      <div 
                        key={i} 
                        className={`flex-1 h-2.5 rounded-[2px] transition-all duration-500 ${
                          i < t.activeRequests 
                            ? (t.activeRequests >= 8 ? 'bg-red-500' : 'bg-indigo-500') 
                            : 'bg-slate-800'
                        }`}
                      ></div>
                    ))}
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-[9px] font-black text-slate-400">{t.activeRequests}/10</span>
                    <span className="text-[8px] text-slate-600 font-black uppercase tracking-widest">{t.successCount} OK</span>
                  </div>
                </div>
              ))}
              {tokens.length === 0 && <div className="col-span-full py-20 text-center text-slate-700 font-black uppercase tracking-widest text-xs">No Nodes Online</div>}
            </div>
          </div>

          {/* DISK EXPLORER VIEW */}
          <div className="bg-[#111827] border border-slate-800 rounded-[3rem] overflow-hidden shadow-2xl">
            <div className="px-10 py-7 border-b border-slate-800 bg-slate-900/50 flex justify-between items-center">
              <h3 className="font-black text-white text-xs uppercase tracking-widest">/home/api/users/ Provisioned Files</h3>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead className="bg-[#0a0f1e] text-slate-500 text-[10px] font-black uppercase tracking-widest">
                  <tr>
                    <th className="px-10 py-6">Physical Filename</th>
                    <th className="px-10 py-6 text-center">API Key Status</th>
                    <th className="px-10 py-6 text-center">Disk Quota</th>
                    <th className="px-10 py-6 text-right">FS Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/40">
                  {userKeys.filter(k => isAdmin || k.id === currentUser.id).map(key => (
                    <tr key={key.id} className="hover:bg-slate-800/20 transition-colors">
                      <td className="px-10 py-5">
                        <div className="flex items-center gap-3">
                          <i className="fa-regular fa-file-lines text-slate-700"></i>
                          <div>
                            {/* Fix: use displayName or username instead of name */}
                            <div className="font-black text-white text-sm">{(key.displayName || key.username)}.json</div>
                            <div className="text-[9px] text-slate-600 font-mono tracking-tighter uppercase">ID: {key.key.substring(0, 16)}...</div>
                          </div>
                        </div>
                      </td>
                      <td className="px-10 py-5 text-center font-black text-indigo-400 text-xs">{key.totalUsed} REQS</td>
                      <td className="px-10 py-5 text-center font-black text-emerald-500 text-xs">{key.role === 'admin' ? 'ROOT' : key.credits.toLocaleString() + ' CR'}</td>
                      <td className="px-10 py-5 text-right">
                        <span className={`text-[9px] font-black px-3 py-1.5 rounded-xl uppercase tracking-widest ${key.status === 'active' ? 'bg-emerald-500/10 text-emerald-400' : 'bg-red-500/10 text-red-400'}`}>
                          {key.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* LOG SIDEBAR */}
        <div className="lg:col-span-4 space-y-8">
          {/* PROXY TRAFFIC */}
          <div className="bg-[#111827] border border-slate-800 rounded-[3rem] overflow-hidden flex flex-col h-[500px] shadow-2xl">
            <div className="px-10 py-7 border-b border-slate-800 flex justify-between items-center bg-slate-900/50">
              <h3 className="font-black text-white text-[10px] uppercase tracking-[0.2em]">Real-Time Traffic</h3>
              <button onClick={clearLogs} className="text-[9px] font-black text-slate-600 hover:text-red-500 transition-colors">FLUSH</button>
            </div>
            <div className="flex-1 overflow-y-auto p-8 space-y-5 font-mono text-[11px]">
              {myLogs.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-slate-800">
                  <i className="fa-solid fa-wave-square text-5xl mb-6 opacity-20 animate-pulse"></i>
                  <span className="font-black uppercase tracking-widest text-[9px] opacity-40">Listening for client requests...</span>
                </div>
              ) : myLogs.map(log => (
                <div key={log.id} className={`p-5 rounded-[1.5rem] border ${log.status === 'error' ? 'bg-red-500/5 border-red-500/20' : 'bg-slate-900 border-slate-800/50'}`}>
                  <div className="flex justify-between items-start mb-3">
                    <span className={`font-black uppercase px-2.5 py-1 rounded-lg text-[8px] tracking-widest ${log.status === 'success' ? 'bg-emerald-500/10 text-emerald-500' : log.status === 'error' ? 'bg-red-500/10 text-red-400' : 'bg-indigo-500/10 text-indigo-400 animate-pulse'}`}>
                      {log.status}
                    </span>
                    <span className="text-[8px] text-slate-700">{new Date(log.timestamp).toLocaleTimeString()}</span>
                  </div>
                  <div className="text-slate-400 line-clamp-2 leading-relaxed text-[10px] mb-3 opacity-90">{log.prompt}</div>
                  <div className="flex justify-between text-[8px] text-slate-600 font-black border-t border-slate-800 pt-3 uppercase tracking-widest">
                    <span>{log.proxyKeyName}</span>
                    {log.duration && <span>{log.duration}ms</span>}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* DISK IO / VFS LOGS */}
          <div className="bg-[#0c1221] border border-slate-800/60 rounded-[3rem] overflow-hidden flex flex-col h-[300px] shadow-2xl">
             <div className="px-10 py-7 border-b border-slate-800/60 flex items-center gap-3">
              <i className="fa-solid fa-hard-drive text-indigo-500/50 text-xs"></i>
              <h3 className="font-black text-white text-[10px] uppercase tracking-[0.2em]">Disk I/O Events</h3>
            </div>
            <div className="flex-1 overflow-y-auto p-8 space-y-3 font-mono text-[10px]">
              {fsLogs.map((log, i) => (
                <div key={i} className="flex gap-4 items-start group">
                  <span className="text-slate-700 shrink-0 font-bold">{new Date(log.timestamp).toLocaleTimeString()}</span>
                  <span className={`font-bold transition-colors ${log.operation.includes('WRITE') ? 'text-indigo-400' : 'text-red-400'}`}>{log.operation}</span>
                </div>
              ))}
              {fsLogs.length === 0 && <span className="text-slate-800 italic uppercase font-black text-[9px] block text-center mt-10 tracking-widest">No recent disk events</span>}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
