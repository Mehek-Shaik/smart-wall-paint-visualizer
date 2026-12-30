import React from 'react';

interface FooterProps {
  navigate: (route: string) => void;
}

export const Footer: React.FC<FooterProps> = ({ navigate }) => {
  return (
    <footer className="bg-white border-t border-slate-200 py-8 px-4 sm:px-6 lg:px-8 mt-auto">
      <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
        <div>
          <div className="font-bold text-slate-900 text-sm tracking-tight">
            Smart Wall Paint Visualizer
          </div>
          <div className="text-xs text-slate-500 italic mt-0.5">
            "Visualize Your Walls Before You Paint"
          </div>
          <div className="text-xs text-slate-400 mt-1">
            Built with React &bull; TypeScript &bull; Node.js &bull; Express.js &bull; MongoDB &bull; HTML5 Canvas
          </div>
        </div>

        <div className="flex items-center gap-6 text-xs text-slate-500">
          <button onClick={() => navigate('landing')} className="hover:text-blue-600 cursor-pointer">
            Home
          </button>
          <button onClick={() => navigate('visualizer')} className="hover:text-blue-600 cursor-pointer">
            Visualizer
          </button>
          <button onClick={() => navigate('dashboard')} className="hover:text-blue-600 cursor-pointer">
            Dashboard
          </button>
          <button onClick={() => navigate('admin/login')} className="hover:text-slate-900 cursor-pointer">
            Admin Console
          </button>
        </div>
      </div>
    </footer>
  );
};
