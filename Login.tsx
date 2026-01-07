
import React, { useState, useEffect } from 'react';
import { UserApiKey } from '../types';
import { storageService } from '../services/storageService';

interface LoginProps {
  onLogin: (user: UserApiKey) => void;
}

const Login: React.FC<LoginProps> = ({ onLogin }) => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isChecking, setIsChecking] = useState(false);

  useEffect(() => {
    storageService.init();
  }, []);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsChecking(true);

    setTimeout(() => {
      // Tìm trong database thực tế
      const user = storageService.getUser(username);

      if (user && user.password === password) {
        if (user.status === 'suspended') {
          setError('Tài khoản đã bị đình chỉ.');
        } else {
          storageService.logEvent(`LOGIN: ${username}`);
          onLogin(user);
        }
      } else {
        setError('Sai thông tin đăng nhập hoặc mật khẩu.');
      }
      setIsChecking(false);
    }, 800);
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#07070b] px-4 font-sans">
      <div className="max-w-md w-full">
        <div className="text-center mb-10">
          <div className="w-24 h-24 bg-[#6342ff] rounded-[2rem] flex items-center justify-center shadow-2xl shadow-[#6342ff]/30 mx-auto mb-10 transform -rotate-6">
            <i className="fa-solid fa-shield-halved text-white text-5xl"></i>
          </div>
          <h2 className="text-5xl font-black text-white tracking-tighter mb-4 uppercase">Gate Access</h2>
          <p className="text-slate-500 text-[10px] font-black uppercase tracking-[0.4em]">Intermediate Media Gateway</p>
        </div>

        <div className="bg-[#12121c] border border-slate-800/60 rounded-[3rem] p-12 shadow-[0_20px_50px_rgba(0,0,0,0.5)] relative overflow-hidden">
          {isChecking && (
            <div className="absolute inset-0 bg-[#12121c]/80 backdrop-blur-md z-10 flex flex-col items-center justify-center">
              <div className="w-14 h-14 border-4 border-indigo-500/20 border-t-indigo-500 rounded-full animate-spin mb-4"></div>
              <span className="text-[10px] font-black text-indigo-400 uppercase tracking-widest">Verifying Identity...</span>
            </div>
          )}

          <form onSubmit={handleLogin} className="space-y-10">
            <div className="space-y-4">
              <label className="text-[10px] font-black text-slate-600 uppercase tracking-widest ml-1">Username / ID</label>
              <input
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="w-full bg-[#0d0d14] border border-slate-800/80 rounded-2xl px-6 py-5 text-white focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-500/50 outline-none transition-all placeholder:text-slate-800 text-lg font-medium"
                placeholder="Nhập username"
                required
              />
            </div>
            <div className="space-y-4">
              <label className="text-[10px] font-black text-slate-600 uppercase tracking-widest ml-1">Password</label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full bg-[#0d0d14] border border-slate-800/80 rounded-2xl px-6 py-5 text-white focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-500/50 outline-none transition-all placeholder:text-slate-800 text-lg"
                placeholder="••••••••"
                required
              />
            </div>

            {error && (
              <div className="text-red-400 text-xs font-bold bg-red-400/5 border border-red-400/20 p-5 rounded-2xl flex items-center gap-4">
                <i className="fa-solid fa-triangle-exclamation"></i>
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={isChecking}
              className="w-full bg-[#7a49ff] hover:bg-[#6b38ff] text-white font-black py-6 rounded-[1.5rem] transition-all shadow-[0_15px_30px_rgba(122,73,255,0.3)] active:scale-[0.97] uppercase tracking-widest text-sm"
            >
              Authorize Login
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default Login;
