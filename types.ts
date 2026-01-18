
export interface WeatherData {
  city: string;
  cityNepali: string;
  coordinates: {
    lat: number;
    lng: number;
  };
  current: {
    temp: number;
    condition: string;
    humidity: number;
    windSpeed: number;
    feelsLike: number;
    uvIndex: number | null;
    visibility: string;
    pressure: string;
    aqi: number | null;
    aqiStatus: string | null;
    lastUpdated: string;
  };
  airQualityDetails: {
    score: number | null;
    status: string | null;
    healthImplications: string | null;
    preventiveMeasures: string[];
    dominantPollutant: string | null;
  };
  forecast: Array<{
    date: string;
    day: string;
    high: number;
    low: number;
    condition: string;
  }>;
  localSpots: Array<{
    name: string;
    temp: number;
    condition: string;
    type: string;
    humidity: number;
    wind: number;
    note: string;
  }>;
  mountainGuide: {
    safetyLevel: 'Low' | 'Moderate' | 'High' | 'Extreme';
    trekkingStatus: string;
    visibilityScore: number; // 1-10
    advice: string;
    gearChecklist: string[];
    bestWindow: string;
  };
  aiInsight: string | null;
  sources: Array<{ title: string; uri: string; type: 'web' | 'maps' }>;
}

export interface CityInfo {
  name: string;
  nameNepali: string;
  province: string;
  elevation: string;
}
