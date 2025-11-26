
import React from 'react';
import { Game } from './components/Game';
import { AdBanner } from './components/AdBanner';

const App: React.FC = () => {
  return (
    <div className="min-h-screen bg-slate-900 flex flex-col items-center justify-center p-4">
      
      {/* 顶部 Banner 广告位 - 黄金展示位 */}
      <AdBanner />

      <div className="w-full flex justify-center">
        <Game />
      </div>

      <div className="mt-8 text-slate-500 text-sm text-center max-w-md">
        <p className="mb-2 font-game">Click or Tap to Jump. Avoid the orange blocks!</p>
        <p className="text-xs opacity-50">v1.1.0 • Monetization Ready</p>
      </div>

    </div>
  );
};

export default App;
