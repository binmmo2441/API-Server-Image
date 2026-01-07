
import React, { useState, useEffect } from 'react';
import { AspectRatio, ImageTask, MediaItemData, UserApiKey } from '../types';

interface PlaygroundProps {
  tokensCount: number;
  userKeys: UserApiKey[];
  pricePerRequest: number;
  onExecuteRequest: (task: ImageTask, apiKey: string) => Promise<MediaItemData>;
  currentUser: UserApiKey;
}

const Playground: React.FC<PlaygroundProps> = ({ tokensCount, userKeys, pricePerRequest, onExecuteRequest, currentUser }) => {
  const [prompt, setPrompt] = useState('');
  const [aspectRatio, setAspectRatio] = useState<AspectRatio>(AspectRatio.R_1_1);
  const [selectedKey, setSelectedKey] = useState(currentUser.key);
  const [isRequesting, setIsRequesting] = useState(false);
  const [result, setResult] = useState<MediaItemData | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setSelectedKey(currentUser.key);
  }, [currentUser]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!prompt || !selectedKey) return;
    
    setIsRequesting(true);
    setResult(null);
    setError(null);

    try {
      const data = await onExecuteRequest({ prompt, aspectRatio }, selectedKey);
      setResult(data);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setIsRequesting(false);
    }
  };

  if (tokensCount === 0 || userKeys.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-96 text-center space-y-4">
        <div className="w-16 h-16 bg-slate-800 rounded-full flex items-center justify-center text-slate-500">
          <i className="fa-solid fa-circle-info text-2xl"></i>
        </div>
        <div>
          <h3 className="text-xl font-bold text-white">Chưa Sẵn Sàng</h3>
          <p className="text-slate-400">Hệ thống chưa cấu hình Token Bearer hoặc API Key.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 max-w-6xl mx-auto">
      <div className="bg-slate-800 border border-slate-700 rounded-xl p-6 shadow-xl">
        <h3 className="text-lg font-semibold text-white mb-6 flex items-center gap-2">
          <i className="fa-solid fa-terminal text-indigo-400"></i> Trình Giả Lập Tạo Ảnh
        </h3>
        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label className="block text-xs font-bold text-slate-500 uppercase tracking-widest mb-2 ml-1">Key sử dụng</label>
            {currentUser.role === 'admin' ? (
              <select 
                value={selectedKey}
                onChange={e => setSelectedKey(e.target.value)}
                className="w-full bg-slate-900 border border-slate-700 rounded-lg px-4 py-2.5 text-slate-200 text-sm focus:ring-2 focus:ring-indigo-500/50"
              >
                {userKeys.map(k => (
                  /* Fix: UserApiKey has displayName, not name */
                  <option key={k.id} value={k.key}>{k.displayName} ({k.role === 'admin' ? '∞' : k.credits} credits)</option>
                ))}
              </select>
            ) : (
              <div className="w-full bg-slate-900 border border-slate-700 rounded-lg px-4 py-2.5 text-slate-300 text-sm font-mono">
                {selectedKey}
              </div>
            )}
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-500 uppercase tracking-widest mb-2 ml-1">Mô tả nội dung (Prompt)</label>
            <textarea
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              className="w-full bg-slate-900 border border-slate-700 rounded-xl p-4 text-slate-300 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 min-h-[120px] transition-all"
              placeholder="Nhập prompt tiếng Anh để mô tả ảnh..."
            ></textarea>
          </div>

          <div className="grid grid-cols-3 gap-3">
            {[AspectRatio.R_1_1, AspectRatio.R_16_9, AspectRatio.R_9_16].map((ratio) => (
              <button
                key={ratio}
                type="button"
                onClick={() => setAspectRatio(ratio)}
                className={`py-2 rounded-lg border text-xs font-bold transition-all ${
                  aspectRatio === ratio 
                    ? 'bg-indigo-600 border-indigo-500 text-white shadow-lg shadow-indigo-600/20' 
                    : 'bg-slate-900 border-slate-700 text-slate-400 hover:border-slate-600'
                }`}
              >
                {ratio}
              </button>
            ))}
          </div>

          <button
            type="submit"
            disabled={isRequesting || !prompt || !selectedKey}
            className="w-full bg-indigo-600 hover:bg-indigo-500 text-white font-bold py-3.5 rounded-xl disabled:opacity-50 transition-all flex items-center justify-center gap-2 shadow-xl shadow-indigo-600/20 active:scale-[0.98]"
          >
            {isRequesting ? <i className="fa-solid fa-spinner animate-spin"></i> : <i className="fa-solid fa-wand-magic-sparkles"></i>}
            {currentUser.role === 'admin' ? 'Tạo Ảnh (Miễn phí Admin)' : `Tạo Ảnh (Trừ ${pricePerRequest} Credit)`}
          </button>
        </form>
      </div>

      <div className="bg-slate-800 border border-slate-700 rounded-xl overflow-hidden flex flex-col shadow-xl">
        <div className="px-6 py-4 border-b border-slate-700 bg-slate-800/50">
          <h3 className="font-semibold text-white text-sm">Kết quả xử lý</h3>
        </div>
        <div className="flex-1 flex items-center justify-center p-6 bg-slate-900/50 min-h-[400px]">
          {error ? (
            <div className="text-center p-8 bg-red-500/10 border border-red-500/20 rounded-2xl max-w-sm">
              <i className="fa-solid fa-circle-exclamation text-red-500 text-4xl mb-4"></i>
              <p className="text-red-400 text-sm font-bold">Lỗi Xử Lý</p>
              <p className="text-red-500/70 text-xs mt-2 leading-relaxed">{error}</p>
            </div>
          ) : result ? (
            <div className="w-full space-y-4">
              <div className="relative group">
                <img src={result.url} alt="Generated" className="w-full rounded-xl border border-slate-700 shadow-2xl" />
                <a 
                  href={result.url} 
                  download={`api-ultra-${Date.now()}.jpg`}
                  className="absolute bottom-4 right-4 bg-black/60 backdrop-blur-md text-white p-3 rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
                >
                  <i className="fa-solid fa-download"></i>
                </a>
              </div>
              <div className="p-4 bg-slate-950/50 rounded-xl border border-slate-700/50">
                <p className="text-[10px] uppercase font-bold text-slate-500 mb-1">Cấu hình</p>
                <div className="flex justify-between text-xs font-mono text-slate-400">
                  <span>Tỉ lệ: {result.aspectRatio}</span>
                  <span>{new Date(result.createdAt).toLocaleTimeString()}</span>
                </div>
              </div>
            </div>
          ) : (
            <div className="text-center space-y-3">
              <div className="w-16 h-16 bg-slate-800 rounded-full flex items-center justify-center mx-auto text-slate-600">
                <i className="fa-solid fa-image text-2xl"></i>
              </div>
              <p className="text-slate-600 italic text-sm">Ảnh của bạn sẽ xuất hiện tại đây</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Playground;
