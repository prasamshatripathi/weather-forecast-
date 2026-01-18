
import React from 'react';
import { motion, useMotionValue, useTransform, useSpring } from 'framer-motion';
import { WeatherData } from '../types';
import { WEATHER_ICONS, getAQIColor } from '../constants';

// Cast motion components to any to resolve issues where motion props (initial, animate, etc.) are not recognized in this environment
const MDiv = motion.div as any;
const MSpan = motion.span as any;

interface CurrentWeatherProps {
  data: WeatherData;
}

const CurrentWeather: React.FC<CurrentWeatherProps> = ({ data }) => {
  if (!data || !data.current) return null;

  // 3D Tilt Effect logic
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const mouseXSpring = useSpring(x);
  const mouseYSpring = useSpring(y);
  const rotateX = useTransform(mouseYSpring, [-0.5, 0.5], ["7deg", "-7deg"]);
  const rotateY = useTransform(mouseXSpring, [-0.5, 0.5], ["-7deg", "7deg"]);

  const handleMouseMove = (e: React.MouseEvent) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const width = rect.width;
    const height = rect.height;
    const mouseX = e.clientX - rect.left;
    const mouseY = e.clientY - rect.top;
    x.set(mouseX / width - 0.5);
    y.set(mouseY / height - 0.5);
  };

  const handleMouseLeave = () => {
    x.set(0);
    y.set(0);
  };

  const getTheme = (condition: string) => {
    const c = condition.toLowerCase();
    if (c.includes('sun') || c.includes('clear')) return 'from-orange-400 to-amber-500';
    if (c.includes('rain') || c.includes('drizzle')) return 'from-blue-600 to-indigo-700';
    if (c.includes('cloud')) return 'from-slate-400 to-slate-600';
    if (c.includes('storm')) return 'from-purple-700 to-indigo-900';
    if (c.includes('mist') || c.includes('haze')) return 'from-zinc-400 to-slate-500';
    return 'from-blue-500 to-blue-600';
  };

  const getIcon = (condition: string) => WEATHER_ICONS[condition] || '☁️';

  return (
    <div className="space-y-6 perspective-1000">
      <MDiv 
        style={{ rotateX, rotateY, transformStyle: "preserve-3d" }}
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        className={`bg-gradient-to-br ${getTheme(data.current.condition)} text-white p-8 rounded-[2rem] shadow-2xl relative overflow-hidden transition-all duration-700 cursor-default`}
      >
        {/* Animated Background Icon */}
        <MDiv 
          animate={{ scale: [1, 1.1, 1], rotate: [-12, -8, -12] }}
          transition={{ duration: 10, repeat: Infinity, ease: "easeInOut" }}
          className="absolute -right-8 -top-8 text-[12rem] opacity-10 transform select-none pointer-events-none"
          style={{ z: 20 }}
        >
          {getIcon(data.current.condition)}
        </MDiv>
        
        {/* Use standard transform for translateZ on standard div */}
        <div className="relative z-10" style={{ transform: "translateZ(50px)" }}>
          <div className="flex justify-between items-start">
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-3xl font-black tracking-tight">{data.city}</h2>
                <span className="text-lg opacity-70 font-medium">/ {data.cityNepali}</span>
              </div>
              <p className="text-white/80 text-sm mt-1">
                {new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}
              </p>
            </div>
            <MDiv 
              whileHover={{ scale: 1.05 }}
              className="bg-white/20 backdrop-blur-md px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider"
            >
              Live Telemetry
            </MDiv>
          </div>
          
          <div className="flex items-center my-8">
            <MSpan 
              key={data.current.temp}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              className="text-8xl font-black tracking-tighter drop-shadow-md"
            >
              {Math.round(data.current.temp)}°
            </MSpan>
            <div className="ml-6">
              <p className="text-2xl font-bold">{data.current.condition}</p>
              <p className="text-white/70 font-medium">Feels like {Math.round(data.current.feelsLike)}°</p>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-6 pt-6 border-t border-white/20">
            {[
              { label: 'Humidity', value: `${data.current.humidity}%` },
              { label: 'Wind', value: `${data.current.windSpeed} km/h` },
              { label: 'Pressure', value: data.current.pressure },
              { label: 'Visibility', value: data.current.visibility },
            ].map((stat, i) => (
              <div key={stat.label}>
                <p className="text-white/60 text-[10px] uppercase font-bold tracking-widest mb-1">{stat.label}</p>
                <p className="text-lg font-bold">{stat.value}</p>
              </div>
            ))}
          </div>
        </div>
      </MDiv>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <MDiv 
          whileHover={{ y: -5 }}
          className="bg-white p-6 rounded-[2.5rem] shadow-sm border border-slate-100 flex flex-col items-center text-center"
        >
          <MDiv 
            animate={{ scale: [1, 1.05, 1] }}
            transition={{ duration: 3, repeat: Infinity }}
            className={`w-14 h-14 ${getAQIColor(data.current.aqi)} rounded-2xl flex items-center justify-center mb-4 transition-colors`}
          >
             <span className="text-2xl font-black">{data.current.aqi}</span>
          </MDiv>
          <h4 className="text-slate-400 text-[10px] font-bold uppercase tracking-widest mb-1">Air Quality (AQI)</h4>
          <p className="text-lg font-bold text-slate-800">{data.current.aqiStatus}</p>
        </MDiv>

        <MDiv 
          whileHover={{ y: -5 }}
          className="bg-white p-6 rounded-[2.5rem] shadow-sm border border-slate-100 flex flex-col items-center text-center"
        >
          <div className="w-14 h-14 bg-amber-50 text-amber-500 rounded-2xl flex items-center justify-center mb-4">
             <span className="text-2xl">☀️</span>
          </div>
          <h4 className="text-slate-400 text-[10px] font-bold uppercase tracking-widest mb-1">UV Index</h4>
          <p className="text-lg font-bold text-slate-800">{data.current.uvIndex}</p>
        </MDiv>

        <MDiv 
          whileHover={{ y: -5 }}
          className="bg-indigo-50/50 p-6 rounded-[2rem] border border-indigo-100 flex flex-col"
        >
          <div className="flex items-center mb-3">
            <span className="bg-indigo-600 text-white p-1 rounded-lg mr-2 text-xs">✨</span>
            <h3 className="text-indigo-900 font-black text-[10px] uppercase tracking-widest">AI Mausam Insight</h3>
          </div>
          <p className="text-indigo-800/80 text-sm leading-relaxed font-medium italic">
            "{data.aiInsight}"
          </p>
        </MDiv>
      </div>
    </div>
  );
};

export default CurrentWeather;
