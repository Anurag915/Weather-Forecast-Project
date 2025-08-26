import { useState } from "react";
import {
  WiDaySunny, WiCloudy, WiRain, WiSnow, WiThunderstorm, WiFog, WiNightClear, WiNightCloudy
} from "react-icons/wi";
import { FaLocationArrow } from "react-icons/fa";

// Helper function to map WMO weather codes to icons and descriptions
const getWeatherInfo = (code, isDay) => {
  const weatherMap = {
    0: { description: "Clear Sky", icon: isDay ? <WiDaySunny /> : <WiNightClear /> },
    1: { description: "Mainly Clear", icon: isDay ? <WiDaySunny /> : <WiNightClear /> },
    2: { description: "Partly Cloudy", icon: isDay ? <WiCloudy /> : <WiNightCloudy /> },
    3: { description: "Overcast", icon: <WiCloudy /> },
    45: { description: "Fog", icon: <WiFog /> },
    48: { description: "Depositing Rime Fog", icon: <WiFog /> },
    51: { description: "Light Drizzle", icon: <WiRain /> },
    53: { description: "Moderate Drizzle", icon: <WiRain /> },
    55: { description: "Dense Drizzle", icon: <WiRain /> },
    61: { description: "Slight Rain", icon: <WiRain /> },
    63: { description: "Moderate Rain", icon: <WiRain /> },
    65: { description: "Heavy Rain", icon: <WiRain /> },
    80: { description: "Slight Rain Showers", icon: <WiRain /> },
    81: { description: "Moderate Rain Showers", icon: <WiRain /> },
    82: { description: "Violent Rain Showers", icon: <WiRain /> },
    71: { description: "Slight Snowfall", icon: <WiSnow /> },
    73: { description: "Moderate Snowfall", icon: <WiSnow /> },
    75: { description: "Heavy Snowfall", icon: <WiSnow /> },
    85: { description: "Slight Snow Showers", icon: <WiSnow /> },
    86: { description: "Heavy Snow Showers", icon: <WiSnow /> },
    95: { description: "Thunderstorm", icon: <WiThunderstorm /> },
    96: { description: "Thunderstorm with Hail", icon: <WiThunderstorm /> },
    99: { description: "Thunderstorm with Hail", icon: <WiThunderstorm /> },
  };

  return weatherMap[code] || { description: "Unknown Weather", icon: <WiDaySunny /> };
};

export default function WeatherNow() {
  const [city, setCity] = useState("");
  const [weather, setWeather] = useState(null);
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const fetchWeather = async () => {
    if (!city) {
      setError("Please enter a city name.");
      return;
    }

    setIsLoading(true);
    setError("");
    setWeather(null);

    try {
      // Step 1: Get coordinates from Geocoding API
      const geoRes = await fetch(
        `https://geocoding-api.open-meteo.com/v1/search?name=${city}`
      );
      const geoData = await geoRes.json();

      if (!geoData.results || geoData.results.length === 0) {
        throw new Error("City not found. Please try again.");
      }

      const { latitude, longitude, name, country } = geoData.results[0];

      // Step 2: Get detailed weather from Weather API
      const weatherRes = await fetch(
        `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current=temperature_2m,relative_humidity_2m,apparent_temperature,is_day,precipitation,weather_code,wind_speed_10m`
      );
      const weatherData = await weatherRes.json();

      const {
        temperature_2m: temp,
        apparent_temperature: feelsLike,
        relative_humidity_2m: humidity,
        precipitation,
        weather_code: weatherCode,
        wind_speed_10m: wind,
        is_day: isDay,
      } = weatherData.current;

      const { description, icon } = getWeatherInfo(weatherCode, isDay);

      setWeather({
        city: `${name}, ${country}`,
        temp,
        feelsLike,
        humidity,
        precipitation,
        wind,
        description,
        icon,
      });
    } catch (err) {
      setError(err.message || "Failed to fetch weather data.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === "Enter") {
      fetchWeather();
    }
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-gradient-to-br from-cyan-400 to-blue-600 p-4 font-sans">
      <div className="w-full max-w-md">
        <h1 className="text-4xl font-bold text-white text-center mb-6 drop-shadow-lg">
          🌤️ Weather Now
        </h1>
        
        <div className="relative mb-5">
          <input
            type="text"
            placeholder="Enter city..."
            value={city}
            onChange={(e) => setCity(e.target.value)}
            className="border-2 border-transparent focus:border-blue-300 w-full p-3 pr-12 rounded-full shadow-lg focus:outline-none transition"
          />
          <button
            onClick={fetchWeather}
            disabled={isLoading}
            className="absolute right-2 top-1/2 -translate-y-1/2 bg-blue-500 text-white p-2 rounded-full hover:bg-blue-700 transition disabled:bg-gray-400"
          >
            <FaLocationArrow />
          </button>
        </div>

        {isLoading && <p className="text-white text-center">Loading...</p>}
        {error && <p className="text-yellow-300 bg-red-800/50 p-3 rounded-lg text-center font-semibold mt-4">{error}</p>}
        
        {weather && (
          <div className="mt-6 bg-white/30 backdrop-blur-md rounded-2xl shadow-xl text-white animate-fade-in">
            <div className="p-8">
              <h2 className="text-3xl font-semibold">{weather.city}</h2>
              <div className="flex items-center justify-between mt-4">
                <div className="flex items-start">
                  <span className="text-8xl font-bold">{Math.round(weather.temp)}</span>
                  <span className="text-3xl font-semibold mt-2">°C</span>
                </div>
                <div className="text-7xl">
                  {weather.icon}
                </div>
              </div>
              <p className="text-xl capitalize mt-2">{weather.description}</p>
            </div>
            
            <div className="grid grid-cols-2 gap-px bg-white/20 rounded-b-2xl">
              <div className="p-4 text-center">
                <p className="font-semibold">{Math.round(weather.feelsLike)}°C</p>
                <p className="text-sm opacity-80">Feels Like</p>
              </div>
              <div className="p-4 text-center">
                <p className="font-semibold">{weather.humidity}%</p>
                <p className="text-sm opacity-80">Humidity</p>
              </div>
              <div className="p-4 text-center">
                <p className="font-semibold">{weather.precipitation} mm</p>
                <p className="text-sm opacity-80">Precipitation</p>
              </div>
              <div className="p-4 text-center">
                <p className="font-semibold">{weather.wind} km/h</p>
                <p className="text-sm opacity-80">Wind Speed</p>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}