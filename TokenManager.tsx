
import React, { useState, useRef } from 'react';
import { TokenStatus } from '../types';

interface TokenManagerProps {
  tokens: TokenStatus[];
  onAddTokens: (values: string[]) => void;
  onRemoveToken: (id: string) => void;
}

const TokenManager: React.FC<TokenManagerProps> = ({ tokens, onAddTokens, onRemoveToken }) => {
  const [bulkInput, setBulkInput] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleImportText = () => {
    const lines = bulkInput.split('\n').map(l => l.trim()).filter(l => l.length > 0);
    if (lines.length > 0) {
      onAddTokens(lines);
      setBulkInput('');
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      const content = event.target?.result as string;
      const lines = content.split('\n').map(l => l.trim()).filter(l => l.length > 0);
      if (lines.length > 0) onAddTokens(lines);
      if (fileInputRef.current) fileInputRef.current.value = '';
    };
    reader.readAsText(file);
  };

  return (
    <div className="max-w-5xl mx-auto space-y-8">
      <div className="bg-[#111827] border border-slate-800 rounded-[2.5rem] p-10 shadow-2xl">
        <div className="flex justify-between items-center mb-8">
          <div>
            <h3 className="text-2xl font-black text-white uppercase tracking-tighter">Bulk Token Injection</h3>
            <p className="text-slate-500 text-sm mt-1">Import hundreds of Bearer Tokens for high-concurrency balancing.</p>
          </div>
          <button
            onClick={() => fileInputRef.current?.click()}
            className="px-6 py-3 bg-slate-900 hover:bg-slate-800 border border-slate-700 text-white rounded-2xl text-xs font-black uppercase tracking-widest transition-all flex items-center gap-3"
          >
            <i className="fa-solid fa-file-arrow-up"></i> Upload .TXT
          </button>
          <input type="file" ref={fileInputRef} onChange={handleFileUpload} accept=".txt" className="hidden" />
        </div>

        <textarea
          value={bulkInput}
          onChange={(e) => setBulkInput(e.target.value)}
          placeholder="Dán danh sách token tại đây (Mỗi dòng một token)..."
          className="w-full h-64 bg-[#0a0f1e] border border-slate-800 rounded-[2rem] p-8 text-indigo-400 font-mono text-xs focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500/50 outline-none transition-all resize-none shadow-inner"
        ></textarea>

        <div className="mt-8 flex justify-end">
          <button
            onClick={handleImportText}
            disabled={!bulkInput.trim()}
            className="px-12 py-5 bg-gradient-to-r from-indigo-600 to-violet-600 text-white rounded-2xl font-black uppercase tracking-widest text-xs hover:shadow-2xl hover:shadow-indigo-600/30 disabled:opacity-50 transition-all active:scale-[0.98]"
          >
            Inject {bulkInput.split('\n').filter(l => l.trim()).length || ''} Tokens to Cluster
          </button>
        </div>
      </div>

      <div className="bg-[#111827] border border-slate-800 rounded-[2.5rem] overflow-hidden shadow-2xl">
        <div className="px-10 py-6 border-b border-slate-800 flex justify-between items-center bg-slate-900/50">
          <h3 className="font-black text-white text-xs uppercase tracking-widest">Active Pool Inventory</h3>
          <span className="text-[10px] font-black text-slate-500 bg-slate-950 px-3 py-1 rounded-full">{tokens.length} INSTANCES</span>
        </div>
        <div className="overflow-x-auto max-h-[600px]">
          <table className="w-full text-left">
            <thead className="sticky top-0 bg-[#0a0f1e] z-10 text-slate-500 text-[10px] font-black uppercase tracking-widest">
              <tr>
                <th className="px-10 py-5">Instance ID</th>
                <th className="px-10 py-5">Token Hash</th>
                <th className="px-10 py-5 text-center">Status</th>
                <th className="px-10 py-5 text-right">Control</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800">
              {tokens.length === 0 ? (
                <tr>
                  <td colSpan={4} className="px-10 py-20 text-center text-slate-700 italic font-bold uppercase tracking-widest text-xs">
                    No active tokens in intermediate pool.
                  </td>
                </tr>
              ) : tokens.map(token => (
                <tr key={token.id} className="hover:bg-slate-800/30 transition-colors">
                  <td className="px-10 py-4 font-mono text-xs text-indigo-400 font-bold">{token.id}</td>
                  <td className="px-10 py-4 font-mono text-[10px] text-slate-600 max-w-[400px] truncate">{token.value}</td>
                  <td className="px-10 py-4 text-center">
                    <span className={`px-3 py-1 rounded-full text-[9px] font-black uppercase tracking-widest ${token.status === 'online' ? 'bg-emerald-500/10 text-emerald-500 border border-emerald-500/20' : 'bg-red-500/10 text-red-500 border border-red-500/20'}`}>
                      {token.status}
                    </span>
                  </td>
                  <td className="px-10 py-4 text-right">
                    <button onClick={() => onRemoveToken(token.id)} className="text-slate-600 hover:text-red-500 transition-colors">
                      <i className="fa-solid fa-trash-can"></i>
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default TokenManager;
