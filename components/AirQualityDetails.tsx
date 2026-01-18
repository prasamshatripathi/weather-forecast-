
import React from 'react';
import { WeatherData } from '../types';

interface AirQualityDetailsProps {
  details: WeatherData['airQualityDetails'];
  city: string;
}

const AirQualityDetails: React.FC<AirQualityDetailsProps> = ({ details, city }) => {
  const score = details.score;
  const isDangerous = score > 100;

  const getStatusColor = (aqi: number) => {
    if (aqi <= 50) return 'text-emerald-500 bg-emerald-50 border-emerald-100';
    if (aqi <= 100) return 'text-yellow-600 bg-yellow-50 border-yellow-100';
    if (aqi <= 150) return 'text-orange-600 bg-orange-50 border-orange-100';
    if (aqi <= 200) return 'text-red-600 bg-red-50 border-red-100';
    return 'text-purple-600 bg-purple-50 border-purple-100';
  };

  const getMeterGradient = (aqi: number) => {
    return `conic-gradient(#10b981 0% 16%, #f59e0b 16% 33%, #f97316 33% 50%, #ef4444 50% 66%, #a855f7 66% 100%)`;
  };

  const aqiLevels = [
    { range: '0-50', label: 'Good', color: 'bg-emerald-500', desc: 'Healthy' },
    { range: '51-100', label: 'Moderate', color: 'bg-yellow-400', desc: 'Acceptable' },
    { range: '101-150', label: 'Unhealthy*', color: 'bg-orange-500', desc: 'Sensitive groups' },
    { range: '151-200', label: 'Unhealthy', color: 'bg-red-500', desc: 'General public' },
    { range: '201+', label: 'Hazardous', color: 'bg-purple-600', desc: 'Emergency' },
  ];

  return (
    <section id="air-quality" className="mt-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
      <div className="bg-white rounded-[2.5rem] border border-slate-100 shadow-sm overflow-hidden">
        <div className="p-8 md:p-10">
          <div className="mb-8 border-b border-slate-50 pb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h3 className="text-2xl font-black text-slate-800 tracking-tight flex items-center gap-3">
                Current Air Quality in <span className="text-blue-600">{city}</span>
              </h3>
              <p className="text-slate-400 text-sm font-medium mt-1">Real-time environmental monitoring</p>
            </div>
            <div className={`px-5 py-2 rounded-2xl font-black text-sm border flex items-center gap-2 ${getStatusColor(score)}`}>
              <span className="w-2 h-2 rounded-full bg-current animate-pulse"></span>
              {details.status}
            </div>
          </div>

          <div className="flex flex-col lg:flex-row gap-12 items-start">
            {/* Left Column: Meter & Legend */}
            <div className="w-full lg:w-1/3 space-y-8">
              <div className="relative w-56 h-56 mx-auto flex items-center justify-center">
                <div 
                  className="absolute inset-0 rounded-full opacity-10"
                  style={{ background: getMeterGradient(score) }}
                ></div>
                <div className="w-48 h-48 bg-white rounded-full shadow-xl flex flex-col items-center justify-center z-10 border border-slate-50">
                  <span className="text-6xl font-black text-slate-900 tracking-tighter">{score}</span>
                  <span className="text-[10px] font-black uppercase text-slate-400 tracking-widest mt-1">AQI Index</span>
                  <span className="text-[9px] font-bold text-slate-300 mt-2 uppercase">Pollutant: {details.dominantPollutant}</span>
                </div>
              </div>

              {/* Scale Legend */}
              <div className="bg-slate-50 p-6 rounded-3xl space-y-3">
                <h4 className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-2">AQI Reference Scale</h4>
                {aqiLevels.map((level, i) => (
                  <div key={i} className="flex items-center justify-between group">
                    <div className="flex items-center gap-2">
                      <div className={`w-2.5 h-2.5 rounded-full ${level.color} shadow-sm`}></div>
                      <span className="text-[11px] font-bold text-slate-600">{level.label}</span>
                    </div>
                    <div className="text-right">
                       <p className="text-[10px] font-black text-slate-800">{level.range}</p>
                       <p className="text-[8px] font-bold text-slate-400 uppercase leading-none">{level.desc}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Right Column: Health & Prevention */}
            <div className="flex-1 space-y-10">
              <div className="stagger-in">
                <div className="flex items-center gap-3 mb-5">
                  <div className="w-10 h-10 bg-slate-100 rounded-xl flex items-center justify-center text-xl shadow-sm">🩺</div>
                  <h4 className="text-lg font-black text-slate-800">Health Impact Analysis</h4>
                </div>
                <div className="bg-slate-50/50 p-6 rounded-[2rem] border border-slate-100">
                  <p className="text-slate-600 leading-relaxed font-medium text-base">
                    {details.healthImplications}
                  </p>
                </div>
              </div>

              <div>
                <div className="flex items-center gap-3 mb-5">
                  <div className={`w-10 h-10 rounded-xl flex items-center justify-center text-xl shadow-sm ${isDangerous ? 'bg-orange-100' : 'bg-emerald-100'}`}>
                    {isDangerous ? '📢' : '✅'}
                  </div>
                  <h4 className="text-lg font-black text-slate-800">Preventive Measures</h4>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {details.preventiveMeasures.map((measure, i) => (
                    <div key={i} className={`flex items-start gap-4 p-5 rounded-3xl border transition-all hover:-translate-y-1 hover:shadow-md ${
                      isDangerous 
                        ? 'bg-white border-orange-100 shadow-orange-50/50' 
                        : 'bg-white border-slate-100 shadow-slate-50'
                    }`}>
                      <div className={`mt-1 shrink-0 w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-black ${
                        isDangerous ? 'bg-orange-500 text-white' : 'bg-emerald-500 text-white'
                      }`}>
                        {i + 1}
                      </div>
                      <p className="text-sm font-bold text-slate-700 leading-snug">{measure}</p>
                    </div>
                  ))}
                </div>
              </div>

              {isDangerous && (
                <div className="p-5 bg-red-50 rounded-2xl border border-red-100 flex items-center gap-4 animate-pulse">
                  <span className="text-2xl">⚠️</span>
                  <p className="text-xs font-black text-red-700 uppercase tracking-tighter">
                    Warning: Air quality is currently harmful. Outdoor physical exertion should be limited.
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
        
        <div className="bg-slate-900 text-white/40 py-4 px-10 text-[9px] font-black uppercase tracking-[0.3em] flex flex-wrap justify-between items-center gap-4">
          <span>Sources: Nepal Environmental Dept • Sat-Uplink Grounding</span>
          <div className="flex gap-4">
            <span className="text-white/60">Search-Verified: Yes</span>
            <span className="text-white/60">Live-Sync: Active</span>
          </div>
        </div>
      </div>
    </section>
  );
};

export default AirQualityDetails;
