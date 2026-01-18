
import React from 'react';
import { WeatherData } from '../types';
import { WEATHER_ICONS } from '../constants';

interface LocalSpotsProps {
  spots: WeatherData['localSpots'];
}

const LocalSpots: React.FC<LocalSpotsProps> = ({ spots }) => {
  if (!spots || spots.length === 0) return null;

  return (
    <div className="mt-8">
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-orange-500 animate-pulse"></span>
          Neighborhood Patterns
        </h3>
      </div>
      
      <div className="grid grid-cols-1 gap-6">
        {spots.map((spot, i) => (
          <div 
            key={i} 
            className="group bg-white p-0 rounded-[2.5rem] border border-slate-100 shadow-sm hover:shadow-xl hover:border-blue-100 transition-all duration-500 overflow-hidden"
          >
            {/* Header Pattern */}
            <div className="bg-slate-50 px-6 py-4 flex justify-between items-center border-b border-slate-100">
              <div>
                <span className="text-[8px] font-black uppercase tracking-widest px-2 py-0.5 bg-white text-slate-500 rounded-md border border-slate-200 mb-1 inline-block">
                  {spot.type || 'Sub-Region'}
                </span>
                <h4 className="text-base font-black text-slate-800 tracking-tight">
                  {spot.name}
                </h4>
              </div>
              <div className="text-3xl drop-shadow-sm group-hover:scale-110 transition-transform duration-500">
                {WEATHER_ICONS[spot.condition] || '☁️'}
              </div>
            </div>

            {/* Metrics Pattern */}
            <div className="p-6">
              <div className="grid grid-cols-3 gap-0 border border-slate-100 rounded-2xl overflow-hidden divide-x divide-slate-100">
                <div className="p-3 text-center bg-white group-hover:bg-blue-50/30 transition-colors">
                  <p className="text-[8px] font-black text-slate-400 uppercase tracking-tighter mb-1">Temperature</p>
                  <p className="text-lg font-black text-slate-900">
                    {isNaN(spot.temp) ? '—' : `${Math.round(spot.temp)}°`}
                  </p>
                </div>
                <div className="p-3 text-center bg-white group-hover:bg-blue-50/30 transition-colors">
                  <p className="text-[8px] font-black text-slate-400 uppercase tracking-tighter mb-1">Humidity</p>
                  <p className="text-lg font-black text-slate-900">{spot.humidity}%</p>
                </div>
                <div className="p-3 text-center bg-white group-hover:bg-blue-50/30 transition-colors">
                  <p className="text-[8px] font-black text-slate-400 uppercase tracking-tighter mb-1">Wind</p>
                  <p className="text-lg font-black text-slate-900">{spot.wind} <span className="text-[9px] text-slate-400">kph</span></p>
                </div>
              </div>

              {/* Note Pattern */}
              {spot.note && (
                <div className="mt-4 flex items-start gap-3 bg-blue-50/20 p-4 rounded-2xl border border-blue-50/50">
                  <div className="w-5 h-5 bg-white rounded-full flex items-center justify-center text-[10px] shadow-sm shrink-0">📍</div>
                  <p className="text-[11px] font-bold text-slate-500 italic leading-relaxed">
                    {spot.note}
                  </p>
                </div>
              )}
            </div>
          </div>
        ))}
      </div>
      
      <div className="mt-6 flex items-center justify-center gap-3">
        <div className="h-px flex-1 bg-slate-100"></div>
        <p className="text-[9px] text-slate-300 font-black uppercase tracking-[0.3em]">Telemetry Ends</p>
        <div className="h-px flex-1 bg-slate-100"></div>
      </div>
    </div>
  );
};

export default LocalSpots;
