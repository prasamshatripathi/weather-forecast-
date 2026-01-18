
import React from 'react';
import { WeatherData } from '../types';

interface MountainGuideProps {
  guide: WeatherData['mountainGuide'];
}

const MountainGuide: React.FC<MountainGuideProps> = ({ guide }) => {
  const getSafetyColor = (level: string) => {
    switch (level) {
      case 'Low': return 'bg-emerald-500';
      case 'Moderate': return 'bg-amber-500';
      case 'High': return 'bg-orange-600';
      case 'Extreme': return 'bg-red-600';
      default: return 'bg-blue-500';
    }
  };

  return (
    <section id="mountain-guide" className="mt-12 bg-slate-900 rounded-[3rem] overflow-hidden shadow-2xl animate-in fade-in slide-in-from-bottom-8 duration-1000">
      <div className="p-8 md:p-12">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-12">
          <div>
            <div className="flex items-center gap-2 mb-3">
              <span className="px-3 py-1 bg-white/10 text-white/60 rounded-full text-[10px] font-black uppercase tracking-widest border border-white/5">
                Expedition Protocol
              </span>
              <span className={`w-2 h-2 rounded-full ${getSafetyColor(guide.safetyLevel)} animate-pulse`}></span>
            </div>
            <h2 className="text-4xl font-black text-white tracking-tighter">Mausam <span className="text-blue-400">Mountain Guide</span></h2>
          </div>
          
          <div className="flex items-center gap-6">
            <div className="text-center">
              <p className="text-white/40 text-[10px] font-black uppercase tracking-widest mb-1">Visibility</p>
              <div className="flex gap-1">
                {[...Array(10)].map((_, i) => (
                  <div key={i} className={`w-1.5 h-4 rounded-full ${i < guide.visibilityScore ? 'bg-blue-400' : 'bg-white/10'}`}></div>
                ))}
              </div>
            </div>
            <div className="h-12 w-px bg-white/10 hidden md:block"></div>
            <div className="text-right">
              <p className="text-white/40 text-[10px] font-black uppercase tracking-widest mb-1">Status</p>
              <p className="text-xl font-black text-white">{guide.trekkingStatus}</p>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
          {/* Main Advice */}
          <div className="space-y-8">
            <div className="bg-white/5 p-8 rounded-[2rem] border border-white/10">
              <div className="flex items-center gap-3 mb-4">
                <span className="text-2xl">⚠️</span>
                <h3 className="text-lg font-black text-white">Weather Guidelines</h3>
              </div>
              <p className="text-white/70 text-lg leading-relaxed font-medium italic">
                "{guide.advice}"
              </p>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="bg-white/5 p-6 rounded-[2rem] border border-white/10">
                <p className="text-white/40 text-[10px] font-black uppercase tracking-widest mb-2">Safety Risk</p>
                <p className={`text-2xl font-black ${guide.safetyLevel === 'Low' ? 'text-emerald-400' : 'text-orange-400'}`}>
                  {guide.safetyLevel}
                </p>
              </div>
              <div className="bg-white/5 p-6 rounded-[2rem] border border-white/10">
                <p className="text-white/40 text-[10px] font-black uppercase tracking-widest mb-2">Window</p>
                <p className="text-2xl font-black text-blue-400">
                  {guide.bestWindow}
                </p>
              </div>
            </div>
          </div>

          {/* Gear Checklist */}
          <div className="bg-blue-600 p-8 md:p-10 rounded-[2.5rem] shadow-xl relative overflow-hidden group">
            <div className="absolute -right-10 -bottom-10 text-[12rem] opacity-10 transform -rotate-12 select-none pointer-events-none group-hover:scale-110 transition-transform duration-700">
              🎒
            </div>
            <h3 className="text-xl font-black text-white mb-8 flex items-center gap-3">
              Essential Gear Checklist
              <span className="text-sm bg-white/20 px-3 py-1 rounded-full font-bold">Today</span>
            </h3>
            <div className="grid grid-cols-1 gap-4 relative z-10">
              {guide.gearChecklist.map((item, i) => (
                <div key={i} className="flex items-center gap-4 bg-white/10 p-4 rounded-2xl border border-white/10 hover:bg-white/20 transition-all cursor-default">
                  <div className="w-6 h-6 rounded-full bg-white flex items-center justify-center text-blue-600 text-[10px] font-black">
                    {i + 1}
                  </div>
                  <p className="text-white font-black text-sm">{item}</p>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="mt-12 pt-8 border-t border-white/5 text-center">
          <p className="text-white/30 text-[10px] font-bold uppercase tracking-[0.4em]">
            Data synthesized from high-altitude stations & satellite grounding
          </p>
        </div>
      </div>
    </section>
  );
};

export default MountainGuide;