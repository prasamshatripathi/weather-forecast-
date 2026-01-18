
import React from 'react';
import { motion } from 'framer-motion';
import { WeatherData } from '../types';
import { WEATHER_ICONS } from '../constants';

// Cast motion.div to any to resolve issues where motion-specific props are not correctly identified by TypeScript
const MDiv = motion.div as any;

interface ForecastProps {
  forecast: WeatherData['forecast'];
}

const Forecast: React.FC<ForecastProps> = ({ forecast }) => {
  if (!forecast || !Array.isArray(forecast)) return null;

  return (
    <div className="mt-12 mb-8">
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-xl font-black text-slate-800 tracking-tight flex items-center">
          <span className="mr-3 p-2 bg-blue-50 text-blue-600 rounded-xl text-lg">📅</span> 
          7-Day Himalayan Outlook
        </h3>
        <span className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400">
          Scroll for more
        </span>
      </div>
      
      <div className="flex overflow-x-auto pb-6 gap-4 no-scrollbar -mx-4 px-4 sm:mx-0 sm:px-0">
        {forecast.map((day, idx) => {
          if (!day) return null;
          const isToday = idx === 0;
          
          return (
            <MDiv 
              key={idx} 
              initial={{ opacity: 0, scale: 0.9, x: 20 }}
              animate={{ opacity: 1, scale: 1, x: 0 }}
              transition={{ delay: idx * 0.05, type: "spring", stiffness: 100 }}
              whileHover={{ y: -8, scale: 1.02 }}
              className={`flex-shrink-0 w-36 p-5 rounded-[2rem] border transition-all duration-300 group cursor-default ${
                isToday 
                ? 'bg-slate-900 border-slate-900 shadow-xl shadow-slate-200' 
                : 'bg-white border-slate-100 hover:border-blue-200 hover:shadow-lg hover:shadow-blue-50'
              }`}
            >
              <p className={`text-[10px] font-black uppercase tracking-widest mb-4 ${
                isToday ? 'text-blue-400' : 'text-slate-400'
              }`}>
                {isToday ? 'Today' : day.day}
              </p>
              
              <div className={`text-4xl mb-4 transition-transform duration-500 group-hover:scale-110 group-hover:rotate-6 drop-shadow-sm`}>
                {WEATHER_ICONS[day.condition] || '☁️'}
              </div>
              
              <div className="flex items-end gap-2 mb-1">
                <p className={`text-2xl font-black ${isToday ? 'text-white' : 'text-slate-800'}`}>
                  {Math.round(day.high ?? 0)}°
                </p>
                <p className={`text-sm font-bold pb-0.5 ${isToday ? 'text-white/40' : 'text-slate-300'}`}>
                  {Math.round(day.low ?? 0)}°
                </p>
              </div>
              
              <p className={`text-[10px] font-bold truncate leading-tight mt-2 ${
                isToday ? 'text-white/60' : 'text-slate-400'
              }`}>
                {day.condition || 'Cloudy'}
              </p>

              <div className="mt-4 h-1.5 w-full bg-slate-100/10 rounded-full overflow-hidden flex">
                <MDiv 
                  initial={{ width: 0 }}
                  animate={{ width: `${(day.high / 40) * 100}%` }}
                  transition={{ duration: 1.5, delay: idx * 0.1 }}
                  className="h-full bg-blue-500 rounded-full"
                ></MDiv>
              </div>
            </MDiv>
          );
        })}
      </div>
    </div>
  );
};

export default Forecast;
