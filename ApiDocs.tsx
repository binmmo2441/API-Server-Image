
import React from 'react';

const ApiDocs: React.FC = () => {
  const PROXY_URL = 'http://vps-server-ip:3000';

  return (
    <div className="max-w-5xl mx-auto space-y-10 pb-20">
      <div className="bg-[#111827] border border-slate-800 rounded-[3rem] p-12 shadow-2xl">
        <div className="mb-16 text-center">
          <span className="text-indigo-500 font-black text-[10px] uppercase tracking-[0.4em] mb-4 block">Integrate Your Application</span>
          <h2 className="text-4xl font-black text-white mb-6 uppercase tracking-tighter">API Intermediate Interface</h2>
          <p className="text-slate-400 max-w-2xl mx-auto leading-relaxed font-medium">
            Tài liệu hướng dẫn kết nối ứng dụng Client của bạn với Server trung gian. Hệ thống hỗ trợ xử lý luồng tạo ảnh đồng thời lớn với tính năng tự động luân chuyển Token thông minh.
          </p>
        </div>

        <div className="space-y-20">
          {/* ENDPOINT SECTION */}
          <section className="relative">
            <div className="flex items-center gap-6 mb-8">
              <span className="bg-emerald-600 text-white text-xs font-black px-4 py-1.5 rounded-full shadow-lg shadow-emerald-600/30">POST</span>
              <code className="text-2xl font-mono text-indigo-400 font-black tracking-tight">{PROXY_URL}/v1/image/generate</code>
            </div>
            
            <div className="bg-slate-900/50 p-8 rounded-[2rem] border border-slate-800 mb-8">
              <h4 className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-6 border-b border-slate-800 pb-4">Request Authentication</h4>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className="space-y-4">
                  <p className="text-sm font-bold text-slate-300">Headers Required</p>
                  <div className="bg-[#0a0f1e] p-6 rounded-2xl font-mono text-xs text-indigo-300 border border-slate-800 space-y-3 shadow-inner">
                    <div className="flex justify-between"><span>X-Proxy-Key:</span> <span className="text-emerald-400">"pk_your_api_key"</span></div>
                    <div className="flex justify-between"><span>Content-Type:</span> <span className="text-slate-500">"application/json"</span></div>
                  </div>
                </div>
                <div className="space-y-4">
                  <p className="text-sm font-bold text-slate-300">Request Body (JSON)</p>
                  <div className="bg-[#0a0f1e] p-6 rounded-2xl font-mono text-xs text-slate-400 border border-slate-800 shadow-inner leading-relaxed">
                    <div className="text-slate-500">{"{"}</div>
                    <div className="pl-6">"prompt": <span className="text-amber-400">"a futuristic city..."</span>,</div>
                    <div className="pl-6">"aspectRatio": <span className="text-indigo-400">"16:9"</span></div>
                    <div className="text-slate-500">{"}"}</div>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* LOAD BALANCER SECTION */}
          <section className="bg-indigo-600/5 rounded-[2.5rem] p-10 border border-indigo-500/10">
            <h3 className="text-xl font-black text-white mb-6 flex items-center gap-4">
              <i className="fa-solid fa-gears text-indigo-500"></i> Intermediate Balancing Engine
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              <div className="space-y-3">
                <div className="w-10 h-10 bg-slate-900 rounded-xl flex items-center justify-center text-indigo-400 border border-slate-800 shadow-lg">1</div>
                <h5 className="font-black text-slate-300 text-xs uppercase">Concurrency Cap</h5>
                <p className="text-[11px] text-slate-500 leading-relaxed font-medium">Hệ thống giới hạn 10 yêu cầu song song trên mỗi token để tránh lỗi Rate Limit từ Google.</p>
              </div>
              <div className="space-y-3">
                <div className="w-10 h-10 bg-slate-900 rounded-xl flex items-center justify-center text-emerald-400 border border-slate-800 shadow-lg">2</div>
                <h5 className="font-black text-slate-300 text-xs uppercase">Auto Rotation</h5>
                <p className="text-[11px] text-slate-500 leading-relaxed font-medium">Khi Token A bận (10/10), Proxy tự động định tuyến yêu cầu sang Token B tiếp theo còn trống.</p>
              </div>
              <div className="space-y-3">
                <div className="w-10 h-10 bg-slate-900 rounded-xl flex items-center justify-center text-amber-400 border border-slate-800 shadow-lg">3</div>
                <h5 className="font-black text-slate-300 text-xs uppercase">Failover Guard</h5>
                <p className="text-[11px] text-slate-500 leading-relaxed font-medium">Nếu một token gặp lỗi xác thực 15 lần liên tiếp, hệ thống tự động loại bỏ nó khỏi cụm (Cluster).</p>
              </div>
            </div>
          </section>

          {/* CODE EXAMPLE */}
          <section>
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-xl font-black text-white uppercase tracking-tighter">Client Implementation (Node.js)</h3>
              <span className="text-[9px] font-black text-slate-600 bg-slate-900 px-3 py-1 rounded-full uppercase tracking-widest">Standard Axios Integration</span>
            </div>
            <div className="bg-[#0a0f1e] rounded-[2rem] p-10 border border-slate-800 shadow-2xl overflow-hidden relative group">
              <pre className="text-xs font-mono text-slate-500 leading-relaxed overflow-x-auto">
{`const axios = require('axios');

async function callIntermediateAPI(prompt) {
  try {
    const response = await axios.post('${PROXY_URL}/v1/image/generate', {
      prompt: prompt,
      aspectRatio: '1:1'
    }, {
      headers: { 
        'X-Proxy-Key': 'YOUR_ASSIGNED_PROXY_KEY',
        'Content-Type': 'application/json'
      },
      timeout: 60000 // 60s timeout recommended
    });
    
    // Server trả về base64 của ảnh được tạo bởi Imagen 3.5
    console.log('Image Data:', response.data.url);
    return response.data;
  } catch (error) {
    console.error('Proxy Error:', error.response?.data?.message || error.message);
  }
}`}
              </pre>
              <button className="absolute top-6 right-6 p-3 bg-slate-900 rounded-xl text-slate-500 opacity-0 group-hover:opacity-100 transition-all hover:text-white border border-slate-800">
                <i className="fa-solid fa-copy"></i>
              </button>
            </div>
          </section>
        </div>

        <div className="mt-20 pt-10 border-t border-slate-800 text-center opacity-40">
          <p className="text-[10px] font-black text-slate-500 uppercase tracking-[0.5em]">API Intermediate Hub v3.0 - VPS Production Ready</p>
        </div>
      </div>
    </div>
  );
};

export default ApiDocs;
