
import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { WeatherData } from './types';
import { MAJOR_CITIES } from './constants';
import { fetchWeatherForCity } from './services/geminiService';
import Header from './components/Header';
import CurrentWeather from './components/CurrentWeather';
import Forecast from './components/Forecast';
import WeatherChart from './components/WeatherChart';
import MapView from './components/MapView';
import LocalSpots from './components/LocalSpots';
import MountainGuide from './components/MountainGuide';
import AirQualityDetails from './components/AirQualityDetails';
import AIChat from './components/AIChat';

// Cast motion components to any to resolve environment-specific TypeScript errors with motion props
const MDiv = motion.div as any;
const MButton = motion.button as any;
const MA = motion.a as any;

const App: React.FC = () => {
  const [selectedCity, setSelectedCity] = useState('Kathmandu');
  const [weatherData, setWeatherData] = useState<WeatherData | null>(null);
  const [loading, setLoading] = useState(false);
  const [loadingStage, setLoadingStage] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [userCoords, setUserCoords] = useState<{ latitude: number; longitude: number } | undefined>();

  const stages = [
    "Verifying Geographic Borders...",
    "Connecting to Nepal Stations...",
    "Querying Grounding Sources...",
    "Synthesizing Forecast..."
  ];

  useEffect(() => {
    let interval: any;
    if (loading) {
      setLoadingStage(0);
      interval = setInterval(() => {
        setLoadingStage(prev => (prev + 1) % stages.length);
      }, 1800);
    }
    return () => clearInterval(interval);
  }, [loading]);

  useEffect(() => {
    if ("geolocation" in navigator) {
      navigator.geolocation.getCurrentPosition(
        (pos) => setUserCoords({ latitude: pos.coords.latitude, longitude: pos.coords.longitude }),
        () => console.log("Geolocation unavailable")
      );
    }
  }, []);

  const loadWeather = useCallback(async (city: string) => {
    if (loading) return;
    setLoading(true);
    setError(null);
    try {
      const data = await fetchWeatherForCity(city, userCoords);
      setWeatherData(data);
      setSelectedCity(city);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err: any) {
      setError(err.message || "Uplink lost. Please ensure the location is within Nepal.");
    } finally {
      setLoading(false);
    }
  }, [userCoords, loading]);

  useEffect(() => {
    loadWeather('Kathmandu');
  }, []);

  const memoizedChart = useMemo(() => {
    return weatherData ? <WeatherChart data={weatherData.forecast} /> : null;
  }, [weatherData?.forecast]);

  const getAtmosphereClass = (condition: string) => {
    const c = condition.toLowerCase();
    if (c.includes('sun') || c.includes('clear')) return 'bg-pattern-sunny';
    if (c.includes('rain')) return 'bg-pattern-rain';
    return '';
  };

  return (
    <div className={`min-h-screen transition-colors duration-1000 bg-[#fafbff] text-slate-900 pb-32 relative ${weatherData ? getAtmosphereClass(weatherData.current.condition) : ''}`}>
      
      {/* Dynamic Background Elements */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden z-0">
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-blue-400/5 blur-[120px] rounded-full animate-bg-pulse"></div>
        <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] bg-indigo-500/5 blur-[150px] rounded-full animate-bg-pulse" style={{ animationDelay: '-5s' }}></div>
      </div>

      <Header onSearch={loadWeather} />
      
      <main className="max-w-6xl mx-auto px-4 sm:px-8 mt-10 relative z-10">
        <MDiv 
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex items-center gap-2 mb-10 overflow-x-auto pb-4 no-scrollbar"
        >
          <span className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 mr-4 flex-shrink-0">Major Hubs</span>
          {MAJOR_CITIES.map((city) => (
            <MButton
              key={city.name}
              whileHover={{ y: -2 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => loadWeather(city.name)}
              className={`flex-shrink-0 px-6 py-2 rounded-2xl text-xs font-bold transition-all duration-300 border ${
                selectedCity === city.name
                  ? 'bg-slate-900 text-white border-slate-900 shadow-xl shadow-slate-200'
                  : 'bg-white text-slate-500 border-slate-100 hover:border-slate-300'
              }`}
            >
              {city.name}
            </MButton>
          ))}
        </MDiv>

        <AnimatePresence mode="wait">
          {loading ? (
            <MDiv 
              key="loader"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 1.1 }}
              className="flex flex-col items-center justify-center min-h-[60vh]"
            >
              <div className="relative">
                <MDiv 
                  animate={{ y: [0, -20, 0], rotate: [0, 5, -5, 0] }}
                  transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
                  className="w-24 h-24 bg-blue-600 rounded-[2.5rem] flex items-center justify-center text-4xl shadow-2xl shadow-blue-200"
                >
                  🇳🇵
                </MDiv>
                <div className="absolute -inset-4 border-2 border-blue-100 rounded-[3rem] animate-ping opacity-20"></div>
              </div>
              <div className="mt-12 text-center">
                <h3 className="text-2xl font-black text-slate-800 tracking-tight">
                  {stages[loadingStage]}
                </h3>
                <p className="text-slate-400 font-medium mt-2">Checking sovereignty of {selectedCity}</p>
              </div>
            </MDiv>
          ) : error ? (
            <MDiv 
              key="error"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-white p-12 rounded-[3rem] text-center border border-slate-100 shadow-xl max-w-lg mx-auto"
            >
              <div className="text-6xl mb-6">🚫</div>
              <h3 className="text-2xl font-black text-slate-900">Result Not Found</h3>
              <p className="text-slate-500 mt-2 mb-8">{error}</p>
              <div className="flex flex-col gap-3">
                <MButton 
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => loadWeather("Kathmandu")} 
                  className="w-full px-10 py-4 bg-blue-600 text-white rounded-2xl font-black shadow-lg shadow-blue-100 transition-all"
                >
                  Return to Kathmandu
                </MButton>
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-2">
                  Only Nepal cities are supported.
                </p>
              </div>
            </MDiv>
          ) : weatherData && (
            <MDiv 
              key="content"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ staggerChildren: 0.1 }}
              className="flex flex-col gap-8"
            >
              <MDiv initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
                <CurrentWeather data={weatherData} />
              </MDiv>
              
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                 <MDiv 
                    initial={{ opacity: 0, x: -20 }} 
                    animate={{ opacity: 1, x: 0 }} 
                    transition={{ delay: 0.2 }}
                    className="lg:col-span-8 space-y-8"
                 >
                   {memoizedChart}
                   <MapView 
                      lat={weatherData.coordinates.lat} 
                      lng={weatherData.coordinates.lng} 
                      city={weatherData.city} 
                    />
                 </MDiv>
                 
                 <MDiv 
                    initial={{ opacity: 0, x: 20 }} 
                    animate={{ opacity: 1, x: 0 }} 
                    transition={{ delay: 0.3 }}
                    className="lg:col-span-4 space-y-8"
                 >
                   <div className="bg-white p-8 rounded-[2.5rem] border border-slate-100 shadow-sm h-fit">
                      <h4 className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 mb-6 flex items-center gap-2">
                        <span className="w-2 h-2 rounded-full bg-blue-500"></span>
                        Verified Sources
                      </h4>
                      <div className="space-y-4">
                        {weatherData.sources && weatherData.sources.length > 0 ? weatherData.sources.map((source, i) => (
                          <MA 
                            whileHover={{ x: 4 }}
                            key={i} 
                            href={source.uri} 
                            target="_blank" 
                            rel="noopener noreferrer" 
                            className="group block p-3 hover:bg-slate-50 rounded-2xl transition-all border border-transparent hover:border-slate-100"
                          >
                            <p className={`text-[8px] font-black uppercase px-2 py-0.5 rounded-md w-fit mb-2 ${
                              source.type === 'maps' ? 'bg-emerald-50 text-emerald-600' : 'bg-blue-50 text-blue-600'
                            }`}>
                              {source.type === 'maps' ? 'Location' : 'Search Chunk'}
                            </p>
                            <p className="text-xs text-slate-700 font-bold group-hover:text-blue-600 transition-colors truncate">{source.title}</p>
                          </MA>
                        )) : (
                          <p className="text-xs text-slate-400 italic">Satellite telemetry active.</p>
                        )}
                      </div>
                   </div>

                   <LocalSpots spots={weatherData.localSpots} />

                   {weatherData.aiInsight && (
                    <MDiv 
                      whileHover={{ scale: 1.02 }}
                      className="bg-slate-900 text-white p-8 rounded-[2.5rem] shadow-2xl relative overflow-hidden group"
                    >
                      <div className="absolute top-0 right-0 w-32 h-32 bg-blue-500/20 rounded-full -mr-10 -mt-10 blur-3xl group-hover:scale-150 transition-transform duration-1000"></div>
                      <h4 className="text-[10px] font-black uppercase tracking-[0.2em] text-white/40 mb-4">AI Analysis</h4>
                      <p className="text-lg font-medium leading-relaxed italic text-white/90">
                        "{weatherData.aiInsight}"
                      </p>
                    </MDiv>
                   )}
                 </MDiv>
              </div>

              {weatherData.airQualityDetails?.score !== null && (
                <MDiv initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }}>
                  <AirQualityDetails details={weatherData.airQualityDetails} city={weatherData.city} />
                </MDiv>
              )}

              <MDiv initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 }}>
                <Forecast forecast={weatherData.forecast} />
              </MDiv>

              <MDiv initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.6 }}>
                <MountainGuide guide={weatherData.mountainGuide} />
              </MDiv>
            </MDiv>
          )}
        </AnimatePresence>
      </main>

      {/* Persistent AI Chat */}
      <AIChat currentCity={selectedCity} />

      <footer className="mt-32 pb-10 text-center opacity-40">
        <p className="text-[10px] font-bold uppercase tracking-[0.3em]">Mausam Live Grounding • {new Date().getFullYear()}</p>
      </footer>
    </div>
  );
};

export default App;
