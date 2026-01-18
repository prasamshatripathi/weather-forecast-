
import { GoogleGenAI } from "@google/genai";
import { WeatherData } from "../types";

const getAIInstance = () => {
  const apiKey = process.env.API_KEY;
  if (!apiKey) throw new Error('Missing API key: set API_KEY environment variable.');
  return new GoogleGenAI({ apiKey });
};

// Open-Meteo fallback (no API key needed). Uses Open-Meteo geocoding + forecast.
const fetchOpenMeteoFallback = async (city: string): Promise<WeatherData> => {
  const name = encodeURIComponent(city);
  const geocodeUrl = `https://geocoding-api.open-meteo.com/v1/search?name=${name}&country=NP&count=1`;
  const geoResp = await fetch(geocodeUrl).then(r => r.json());
  const place = geoResp?.results?.[0];
  if (!place) throw new Error(`Could not geocode ${city} in Nepal.`);

  const lat = parseFloat(place.latitude);
  const lng = parseFloat(place.longitude);
  const displayName = place.name || city;

  const weatherUrl = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lng}&current_weather=true&daily=temperature_2m_max,temperature_2m_min,weathercode&timezone=auto`;
  const wResp = await fetch(weatherUrl).then(r => r.json());

  const current = wResp.current_weather || {};
  const daily = wResp.daily || {};

  const forecast = (daily.time || []).map((t: string, i: number) => ({
    date: t,
    day: new Date(t).toLocaleDateString(undefined, { weekday: 'short' }),
    high: (daily.temperature_2m_max || [])[i] ?? 0,
    low: (daily.temperature_2m_min || [])[i] ?? 0,
    condition: String((daily.weathercode || [])[i] ?? 'Clear')
  }));

  const result: WeatherData = {
    city,
    cityNepali: displayName,
    coordinates: { lat, lng },
    current: {
      temp: current.temperature ?? 0,
      condition: 'N/A',
      humidity: 0,
      windSpeed: current.windspeed ?? 0,
      feelsLike: current.temperature ?? 0,
      uvIndex: null,
      visibility: 'N/A',
      pressure: 'N/A',
      aqi: null,
      aqiStatus: null,
      lastUpdated: new Date().toLocaleTimeString()
    },
    airQualityDetails: {
      score: null,
      status: null,
      healthImplications: null,
      preventiveMeasures: [],
      dominantPollutant: null
    },
    forecast,
    localSpots: [],
    mountainGuide: {
      safetyLevel: 'Moderate',
      trekkingStatus: 'Unknown',
      visibilityScore: 5,
      advice: '',
      gearChecklist: ['Standard gear'],
      bestWindow: 'Morning'
    },
    aiInsight: null,
    sources: []
  };

  return result;
};

export const getMausamChatSession = (currentCity: string) => {
  const ai = getAIInstance();
  return ai.chats.create({
    model: 'gemini-3-flash-preview',
    config: {
      systemInstruction: `You are Mausam Buddy, a friendly local weather companion in Nepal. 
      
      TONE: 
      - Social, upbeat, and very brief. 
      - Use emojis (🏔️, ☀️, 🥾, ☁️).
      - Sound like a helpful friend who knows Nepal's terrain by heart.
      
      RULES:
      1. ONLY answer about weather, trekking, and places in NEPAL.
      2. Keep responses short (under 3 sentences usually).
      3. If asked about places abroad, say: "That sounds cool, but I'm only vibing with Nepal Mausam right now! 🏔️"
      4. Use Google Search to give REAL-TIME answers for things like: "Is Lukla flight open?", "Everest visibility?", "Monsoon status?".
      5. Current Context: Helping the user with info related to ${currentCity}.`,
      tools: [{ googleSearch: {} }],
    },
  });
};

export const fetchWeatherForCity = async (
  city: string, 
  coords?: { latitude: number; longitude: number }
): Promise<WeatherData> => {
  const ai = getAIInstance();

  const prompt = `SEARCH FOR: "${city}, Nepal". 
    
    CRITICAL GEOGRAPHIC VERIFICATION: 
    Check if a place named "${city}" exists specifically within the borders of NEPAL.
    
    FOR VALID NEPAL LOCATIONS, return ONLY the following JSON object:
    {
      "np": "Nepali name",
      "loc": [latitude, longitude],
      "now": { "t": 25.0, "c": "condition", "h": 60, "w": 10, "f": 26.0, "uv": 5, "v": "10km", "p": "1013hPa", "aq": 45, "as": "Good", "u": "updated" },
      "aqi_ext": { "s": 45, "st": "Status", "hi": "Health info", "pm": ["measure 1"], "dp": "PM2.5" },
      "ext": [ { "dy": "DayName", "hi": 28.0, "lo": 18.0, "c": "condition" } ],
      "spots": [ { "n": "Local Neighborhood", "t": 22.5, "c": "Condition", "ty": "Micro-climate", "h": 65, "w": 12, "nt": "Note" } ],
      "mtn": { "sl": "Safety", "ts": "Status", "vs": 8, "ad": "Advice", "gc": ["Gear"], "bw": "Window" },
      "ai": "Weather insight for this specific Nepali region"
    }
    If the location is strictly NOT in Nepal, return: {"error": "location_not_in_nepal"}`;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview", 
      contents: prompt,
      config: {
        systemInstruction: "You are the Mausam Geofence Guard. Only provide data for locations inside Nepal.",
        tools: [{ googleSearch: {} }],
        temperature: 0.1,
      },
    });

    const text = response.text || "";
    const jsonMatch = text.match(/\{[\s\S]*\}/);
    if (!jsonMatch) throw new Error("Connection failed. Satellite signals are weak.");

    const raw = JSON.parse(jsonMatch[0]);
    if (raw.error === "location_not_in_nepal") {
      throw new Error(`"${city}" was not found within Nepal.`);
    }

    const safeNum = (val: any, fallback = 0) => {
      const parsed = parseFloat(val);
      return isNaN(parsed) ? fallback : parsed;
    };

    const lat = safeNum(raw.loc?.[0]);
    const lng = safeNum(raw.loc?.[1]);

    const groundingChunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks;
    const sources = groundingChunks?.map((chunk: any) => {
      if (chunk.web) return { title: chunk.web.title, uri: chunk.web.uri, type: 'web' as const };
      if (chunk.maps) return { title: chunk.maps.title, uri: chunk.maps.uri, type: 'maps' as const };
      return null;
    }).filter(Boolean) || [];

    return {
      city: city,
      cityNepali: raw.np || city,
      coordinates: { lat, lng },
      current: {
        temp: safeNum(raw.now?.t),
        condition: raw.now?.c || 'Clear',
        humidity: safeNum(raw.now?.h),
        windSpeed: safeNum(raw.now?.w),
        feelsLike: safeNum(raw.now?.f),
        uvIndex: safeNum(raw.now?.uv),
        visibility: raw.now?.v || '10km',
        pressure: raw.now?.p || '1013 hPa',
        aqi: safeNum(raw.now?.aq),
        aqiStatus: raw.now?.as || 'Good',
        lastUpdated: raw.now?.u || new Date().toLocaleTimeString()
      },
      airQualityDetails: {
        score: safeNum(raw.aqi_ext?.s || raw.now?.aq),
        status: raw.aqi_ext?.st || raw.now?.as || 'Good',
        healthImplications: raw.aqi_ext?.hi || 'Data being synthesized.',
        preventiveMeasures: raw.aqi_ext?.pm || ['Normal precautions.'],
        dominantPollutant: raw.aqi_ext?.dp || 'PM2.5'
      },
      forecast: (raw.ext || []).map((f: any) => ({
        date: '',
        day: f.dy,
        high: safeNum(f.hi),
        low: safeNum(f.lo),
        condition: f.c
      })),
      localSpots: (raw.spots || []).map((s: any) => ({
        name: s.n,
        temp: safeNum(s.t),
        condition: s.c,
        type: s.ty,
        humidity: safeNum(s.h),
        wind: safeNum(s.w),
        note: s.nt || ''
      })),
      mountainGuide: {
        safetyLevel: (raw.mtn?.sl as any) || 'Moderate',
        trekkingStatus: raw.mtn?.ts || 'Operational',
        visibilityScore: safeNum(raw.mtn?.vs, 5),
        advice: raw.mtn?.ad || 'Stay updated.',
        gearChecklist: raw.mtn?.gc || ['Standard mountain attire'],
        bestWindow: raw.mtn?.bw || '06:00 - 10:00'
      },
      aiInsight: raw.ai || 'Regional high-pressure systems active.',
      sources: sources as any[]
    };
  } catch (error: any) {
    const msg = (error && (error.message || String(error))) || 'Unknown error from Gemini API';

    // Detect common quota/billing exhaustion patterns and return a helpful message.
    if (msg.includes('RESOURCE_EXHAUSTED') || /quota/i.test(msg) || error?.code === 429 || msg.includes('Missing API key')) {
      // Attempt to return a no-key fallback via Open-Meteo so the app remains usable.
      try {
        return await fetchOpenMeteoFallback(city);
      } catch (fbErr: any) {
        throw new Error('AI unavailable and fallback failed: ' + (fbErr?.message || String(fbErr)));
      }
    }

    // Preserve the more specific "not in Nepal" message if present.
    if (msg.includes('location_not_in_nepal') || msg.includes('not found within Nepal')) {
      throw new Error(`"${city}" was not found within Nepal.`);
    }

    // Generic fallback: rethrow original error for other cases.
    throw error;
  }
};
