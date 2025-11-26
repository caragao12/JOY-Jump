
import React, { useEffect, useState } from 'react';

export const AdBanner: React.FC = () => {
  const [isAdLoaded, setIsAdLoaded] = useState(false);

  useEffect(() => {
    // 模拟广告加载延迟
    const timer = setTimeout(() => {
      setIsAdLoaded(true);
    }, 1000);
    return () => clearTimeout(timer);
  }, []);

  return (
    <div className="w-full max-w-[800px] h-[60px] mx-auto mb-4 bg-slate-800 border-2 border-slate-700 border-dashed rounded-lg flex items-center justify-center relative overflow-hidden transition-all">
      {/* 这里的 div 是广告容器 */}
      {isAdLoaded ? (
        <div className="w-full h-full flex items-center justify-center bg-slate-700 text-slate-400 text-xs animate-pulse">
           {/* 真实项目中，这里会由 Google AdSense/AdMob 的脚本自动填充 iframe */}
           <div className="text-center">
             <p className="font-bold text-slate-300">ADVERTISEMENT</p>
             <p>Google Ads / Unity Ads Banner</p>
           </div>
           
           {/* 模拟广告背景效果 */}
           <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/5 to-transparent skew-x-12 translate-x-[-100%] animate-[shimmer_2s_infinite]"></div>
        </div>
      ) : (
        <span className="text-slate-600 text-xs font-mono">LOADING AD...</span>
      )}
    </div>
  );
};
