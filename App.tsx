
import React, { useState, useEffect } from 'react';
import { TokenStatus, RequestLog, ImageTask, MediaItemData, UserApiKey, BackendServer } from './types';
import Dashboard from './components/Dashboard';
import TokenManager from './components/TokenManager';
import KeyManager from './components/KeyManager';
import ServerManager from './components/ServerManager';
import ApiDocs from './components/ApiDocs';
import Playground from './components/Playground';
import Sidebar from './components/Sidebar';
import Login from './components/Login';
import AccountPage from './components/AccountPage';
import { processImageTask } from './services/proxyService';
import { storageService } from './services/storageService';

const App: React.FC = () => {
  const [currentUser, setCurrentUser] = useState<UserApiKey | null>(null);
  const [activeTab, setActiveTab] = useState<string>('dashboard');
  
  const [tokens, setTokens] = useState<TokenStatus[]>([]);
  const [userKeys, setUserKeys] = useState<UserApiKey[]>([]);
  const [pricePerRequest, setPricePerRequest] = useState<number>(1);
  const [servers, setServers] = useState<BackendServer[]>([]);
  const [logs, setLogs] = useState<RequestLog[]>([]);
  const [isSaving, setIsSaving] = useState(false);
  const [fsLogs, setFsLogs] = useState<any[]>([]);

  useEffect(() => {
    storageService.init();
    refreshData();

    const sSession = localStorage.getItem('p_session');
    if (sSession) {
      const sessionData = JSON.parse(sSession) as UserApiKey;
      const latestUser = storageService.getUser(sessionData.username);
      if (latestUser) setCurrentUser(latestUser);
    }

    const interval = setInterval(() => {
      setFsLogs(storageService.getFSLogs());
    }, 3000);
    return () => clearInterval(interval);
  }, []);

  const refreshData = () => {
    setTokens(storageService.getTokens());
    setUserKeys(storageService.getAllUsers());
    const config = storageService.getConfig();
    setServers(config.servers || []);
    setPricePerRequest(config.settings?.pricePerRequest || 1);
    setFsLogs(storageService.getFSLogs());
  };

  useEffect(() => {
    if (userKeys.length > 0) {
      setIsSaving(true);
      storageService.saveTokens(tokens);
      storageService.saveConfig({ 
        servers, 
        settings: { pricePerRequest } 
      });
      setTimeout(() => setIsSaving(false), 500);
    }
  }, [servers, tokens, pricePerRequest, userKeys]);

  const handleLogin = (user: UserApiKey) => {
    setCurrentUser(user);
    localStorage.setItem('p_session', JSON.stringify(user));
  };

  const handleLogout = () => {
    setCurrentUser(null);
    localStorage.removeItem('p_session');
  };

  const executeProxyRequest = async (task: ImageTask, clientApiKey: string): Promise<MediaItemData> => {
    const startTime = Date.now();
    const logId = Math.random().toString(36).substr(2, 9);
    
    // Đọc trực tiếp từ database file
    const allUsers = storageService.getAllUsers();
    const user = allUsers.find(k => k.key === clientApiKey);
    
    if (!user) throw new Error("401: Unauthorized - API Key không tồn tại.");
    if (user.status !== 'active') throw new Error("403: Forbidden - Tài khoản đang bị khóa.");
    
    // Kiểm tra thời hạn sử dụng
    if (user.expirationDate > 0 && Date.now() > user.expirationDate) {
      throw new Error("402: Subscription Expired - Gói dịch vụ đã hết hạn.");
    }

    // Kiểm tra Credit
    const cost = user.role === 'admin' ? 0 : pricePerRequest;
    if (user.role !== 'admin' && user.credits < cost) {
      throw new Error(`402: Insufficient Credits - Cần ${cost} CR, bạn hiện có ${user.credits} CR.`);
    }

    const activeBackend = servers.find(s => s.isActive);
    if (!activeBackend) throw new Error("503: Service Unavailable - Backend cluster offline.");

    // Load Balancing Logic (Max 10 per token)
    const availableToken = tokens.find(t => t.activeRequests < 10 && t.status === 'online');
    if (!availableToken) throw new Error("429: Too Many Requests - Hệ thống đang quá tải, vui lòng thử lại sau.");

    // Lock Token
    setTokens(prev => prev.map(t => 
      t.id === availableToken.id ? { 
        ...t, 
        activeRequests: t.activeRequests + 1, 
        totalRequests: t.totalRequests + 1, 
        lastUsedAt: new Date().toISOString() 
      } : t
    ));

    const initialLog: RequestLog = {
      id: logId,
      timestamp: new Date().toISOString(),
      prompt: task.prompt,
      tokenId: availableToken.id,
      proxyKeyName: user.displayName,
      proxyKeyId: user.id,
      status: 'pending'
    };
    setLogs(prev => [initialLog, ...prev.slice(0, 499)]);

    try {
      const result = await processImageTask(task, availableToken.value, activeBackend.url);
      
      // Update User File
      const updatedUser: UserApiKey = { 
        ...user, 
        credits: user.role === 'admin' ? user.credits : user.credits - cost, 
        totalUsed: user.totalUsed + 1 
      };
      // Fix: storageService.saveUser expects exactly 1 argument (the user object)
      storageService.saveUser(updatedUser);
      
      setUserKeys(storageService.getAllUsers());
      if (currentUser?.id === user.id) setCurrentUser(updatedUser);

      setTokens(prev => prev.map(t => 
        t.id === availableToken.id ? { 
          ...t, 
          activeRequests: Math.max(0, t.activeRequests - 1), 
          successCount: t.successCount + 1 
        } : t
      ));

      setLogs(prev => prev.map(l => 
        l.id === logId ? { ...l, status: 'success', duration: Date.now() - startTime } : l
      ));

      return result;
    } catch (err: any) {
      const failedUser: UserApiKey = { ...user, totalFailed: (user.totalFailed || 0) + 1 };
      // Fix: storageService.saveUser expects exactly 1 argument (the user object)
      storageService.saveUser(failedUser);
      setUserKeys(storageService.getAllUsers());
      
      setTokens(prev => prev.map(t => 
        t.id === availableToken.id ? { 
          ...t, 
          activeRequests: Math.max(0, t.activeRequests - 1), 
          errorCount: t.errorCount + 1,
          status: t.errorCount > 20 ? 'error' : 'online' 
        } : t
      ));

      setLogs(prev => prev.map(l => 
        l.id === logId ? { ...l, status: 'error', error: err.message, duration: Date.now() - startTime } : l
      ));

      throw err;
    }
  };

  if (!currentUser) return <Login onLogin={handleLogin} />;

  return (
    <div className="flex min-h-screen bg-[#07070b] text-slate-100 font-sans tracking-tight">
      <Sidebar 
        activeTab={activeTab} 
        onTabChange={setActiveTab} 
        role={currentUser.role} 
        onLogout={handleLogout} 
      />
      
      <main className="flex-1 overflow-y-auto p-10 relative">
        {isSaving && (
          <div className="fixed top-6 right-6 bg-indigo-500 text-white text-[9px] px-4 py-1.5 rounded-full font-black flex items-center gap-2 animate-pulse z-50 uppercase tracking-widest shadow-xl shadow-indigo-500/40">
            <i className="fa-solid fa-hard-drive"></i> DISK WRITE: {fsLogs[0]?.operation || 'SYNCING'}
          </div>
        )}

        <header className="mb-14 flex items-center justify-between">
          <div>
            <h1 className="text-4xl font-black text-white tracking-tighter flex items-center gap-4">
              API ULTRA <span className="text-[10px] bg-gradient-to-r from-indigo-600 to-violet-600 px-4 py-1.5 rounded-full font-black uppercase tracking-widest shadow-lg shadow-indigo-600/30">GATEWAY V3</span>
            </h1>
            <p className="text-slate-500 mt-2 font-bold text-xs uppercase tracking-widest flex items-center gap-2">
               <i className="fa-solid fa-server text-indigo-500"></i> cluster_id: node_01_vps_root
            </p>
          </div>
          <div className="flex items-center gap-4">
            <div className="bg-[#111] border border-slate-800 px-6 py-3 rounded-2xl flex flex-col items-end shadow-xl">
              <span className="text-[9px] font-black text-slate-500 uppercase tracking-widest">Gói dịch vụ</span>
              <span className="text-indigo-400 font-black text-lg leading-none">
                {currentUser.role === 'admin' ? 'PREMIUM' : currentUser.expirationDate === 0 ? 'TRỌN ĐỜI' : 'TRẢ TRƯỚC'}
              </span>
            </div>
          </div>
        </header>

        {activeTab === 'dashboard' && (
          <Dashboard 
            tokens={tokens} 
            logs={logs} 
            userKeys={userKeys} 
            clearLogs={() => setLogs([])} 
            pricePerRequest={pricePerRequest}
            onUpdatePrice={setPricePerRequest}
            currentUser={currentUser}
            fsLogs={fsLogs}
          />
        )}
        {activeTab === 'tokens' && currentUser.role === 'admin' && (
          <TokenManager tokens={tokens} onAddTokens={(vals) => setTokens(prev => [...prev, ...vals.map(v => ({ id: 'tok_'+Math.random().toString(36).substr(2,6), value: v, activeRequests: 0, totalRequests: 0, successCount: 0, errorCount: 0, lastUsedAt: null, status: 'online' }))])} onRemoveToken={(id) => setTokens(prev => prev.filter(t => t.id !== id))} />
        )}
        {activeTab === 'servers' && currentUser.role === 'admin' && (
          <ServerManager servers={servers} onUpdateServers={setServers} />
        )}
        {activeTab === 'keys' && currentUser.role === 'admin' && (
          <KeyManager keys={userKeys} onUpdateKeys={refreshData} />
        )}
        {activeTab === 'account' && (
          <AccountPage 
            user={currentUser} 
            onUpdateUser={(updated) => {
              // Fix: storageService.saveUser expects exactly 1 argument (the user object)
              storageService.saveUser(updated);
              setCurrentUser(updated);
              refreshData();
            }} 
          />
        )}
        {activeTab === 'docs' && <ApiDocs />}
        {activeTab === 'playground' && (
          <Playground 
            tokensCount={tokens.length} 
            onExecuteRequest={executeProxyRequest} 
            userKeys={userKeys}
            pricePerRequest={pricePerRequest}
            currentUser={currentUser}
          />
        )}
      </main>
    </div>
  );
};

export default App;
