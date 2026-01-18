
import { CityInfo } from './types';

export const MAJOR_CITIES: CityInfo[] = [
  // Bagmati Province
  { name: 'Kathmandu', nameNepali: 'काठमाडौं', province: 'Bagmati', elevation: '1,400m' },
  { name: 'Lalitpur', nameNepali: 'ललितपुर', province: 'Bagmati', elevation: '1,300m' },
  { name: 'Bhaktapur', nameNepali: 'भक्तपुर', province: 'Bagmati', elevation: '1,401m' },
  { name: 'Bharatpur', nameNepali: 'भरतपुर', province: 'Bagmati', elevation: '208m' },
  { name: 'Hetauda', nameNepali: 'हेटौंडा', province: 'Bagmati', elevation: '445m' },
  { name: 'Banepa', nameNepali: 'बनेपा', province: 'Bagmati', elevation: '1,554m' },
  
  // Gandaki Province
  { name: 'Pokhara', nameNepali: 'पोखरा', province: 'Gandaki', elevation: '822m' },
  { name: 'Baglung', nameNepali: 'बागलुङ', province: 'Gandaki', elevation: '1,020m' },
  { name: 'Gorkha', nameNepali: 'गोरखा', province: 'Gandaki', elevation: '1,135m' },
  
  // Koshi Province
  { name: 'Biratnagar', nameNepali: 'विराटनगर', province: 'Koshi', elevation: '72m' },
  { name: 'Dharan', nameNepali: 'धरान', province: 'Koshi', elevation: '349m' },
  { name: 'Itahari', nameNepali: 'इटहरी', province: 'Koshi', elevation: '71m' },
  { name: 'Birtamod', nameNepali: 'बिर्तामोड', province: 'Koshi', elevation: '110m' },
  
  // Madhesh Province
  { name: 'Birgunj', nameNepali: 'वीरगञ्ज', province: 'Madhesh', elevation: '80m' },
  { name: 'Janakpur', nameNepali: 'जनकपुर', province: 'Madhesh', elevation: '70m' },
  { name: 'Lahan', nameNepali: 'लहान', province: 'Madhesh', elevation: '111m' },
  
  // Lumbini Province
  { name: 'Butwal', nameNepali: 'बुटवल', province: 'Lumbini', elevation: '150m' },
  { name: 'Siddharthanagar', nameNepali: 'सिद्धार्थनगर', province: 'Lumbini', elevation: '110m' },
  { name: 'Nepalgunj', nameNepali: 'नेपालगन्ज', province: 'Lumbini', elevation: '150m' },
  { name: 'Ghorahi', nameNepali: 'घोराही', province: 'Lumbini', elevation: '701m' },
  
  // Karnali Province
  { name: 'Birendranagar', nameNepali: 'वीरेन्द्रनगर', province: 'Karnali', elevation: '600m' },
  
  // Sudurpashchim Province
  { name: 'Dhangadhi', nameNepali: 'धनगढी', province: 'Sudurpashchim', elevation: '109m' },
  { name: 'Bhimdatta', nameNepali: 'भिमदत्त', province: 'Sudurpashchim', elevation: '198m' }
];

export const WEATHER_ICONS: Record<string, string> = {
  'Sunny': '☀️',
  'Clear': '🌙',
  'Partly Cloudy': '⛅',
  'Cloudy': '☁️',
  'Rain': '🌧️',
  'Light Rain': '🌦️',
  'Heavy Rain': '⛈️',
  'Thunderstorm': '⛈️',
  'Snow': '❄️',
  'Mist': '🌫️',
  'Fog': '🌫️',
  'Overcast': '☁️',
  'Windy': '🌬️',
  'Haze': '🌫️'
};

export const getAQIColor = (aqi: number) => {
  if (aqi <= 50) return 'text-emerald-500 bg-emerald-50';
  if (aqi <= 100) return 'text-yellow-600 bg-yellow-50';
  if (aqi <= 150) return 'text-orange-600 bg-orange-50';
  if (aqi <= 200) return 'text-red-600 bg-red-50';
  return 'text-purple-600 bg-purple-50';
};
