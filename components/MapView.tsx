
import React, { useState } from 'react';

interface MapViewProps {
  lat: number;
  lng: number;
  city: string;
}

const MapView: React.FC<MapViewProps> = ({ lat, lng, city }) => {
  const [isLoaded, setIsLoaded] = useState(false);
  
  // Clean URL construction for Google Maps Embed
  const mapUrl = `https://maps.google.com/maps?q=${lat},${lng}&hl=en&z=13&t=p&output=embed`;

  return (
    <div className="w-full bg-white p-3 rounded-[2.5rem] shadow-sm border border-slate-100 overflow-hidden h-[450px] relative">
      <div className="w-full h-full rounded-[2rem] overflow-hidden relative bg-slate-50">
        
        {/* Top Info Badge */}
        <div className="absolute top-4 left-4 z-20 bg-white/95 backdrop-blur-md shadow-lg px-5 py-3 rounded-2xl border border-slate-100 flex flex-col gap-1">
           <div className="flex items-center gap-2">
             <span className="w-2 h-2 rounded-full bg-red-500 animate-pulse"></span>
             <p className="text-[10px] font-black uppercase tracking-widest text-slate-800">
               Live Geographic Context
             </p>
           </div>
           <p className="text-xs font-bold text-slate-500">{city} • {lat.toFixed(4)}, {lng.toFixed(4)}</p>
        </div>

        {/* Loading Overlay */}
        {!isLoaded && (
          <div className="absolute inset-0 z-10 flex flex-col items-center justify-center bg-slate-50 text-slate-400">
             <div className="w-10 h-10 border-4 border-slate-200 border-t-blue-500 rounded-full animate-spin mb-4"></div>
             <p className="text-[10px] font-black uppercase tracking-widest">Scanning Terrain...</p>
          </div>
        )}

        <iframe
          title={`Map of ${city}`}
          width="100%"
          height="100%"
          frameBorder="0"
          scrolling="no"
          marginHeight={0}
          marginWidth={0}
          onLoad={() => setIsLoaded(true)}
          src={mapUrl}
          className={`grayscale-[0.1] contrast-[1.05] transition-opacity duration-1000 ${isLoaded ? 'opacity-100' : 'opacity-0'}`}
        />

        {/* Bottom Coordinates Display */}
        <div className="absolute bottom-4 right-4 z-20 bg-slate-900/90 backdrop-blur text-white px-4 py-2 rounded-xl text-[10px] font-mono tracking-tighter">
          LOC: {lat.toFixed(6)}N / {lng.toFixed(6)}E
        </div>
      </div>
    </div>
  );
};

export default MapView;
