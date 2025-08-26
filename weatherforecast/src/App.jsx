import { useState } from 'react';
import { WiDaySunny, WiCloudy, WiRain, WiSnow, WiThunderstorm, WiFog, WiNightClear, WiNightCloudy } from "react-icons/wi";
import { FaSearch } from "react-icons/fa";

// --- Helper Functions & Components ---

// Maps WMO weather codes to icons and descriptions
const getWeatherInfo = (code, isDay) => {
  const weatherMap = {
    0: { description: "Clear Sky", icon: isDay ? <WiDaySunny /> : <WiNightClear /> },
    1: { description: "Mainly Clear", icon: isDay ? <WiDaySunny /> : <WiNightClear /> },
    2: { description: "Partly Cloudy", icon: isDay ? <WiCloudy /> : <WiNightCloudy /> },
    3: { description: "Overcast", icon: <WiCloudy /> },
    45: { description: "Fog", icon: <WiFog /> },
    61: { description: "Slight Rain", icon: <WiRain /> },
    63: { description: "Moderate Rain", icon: <WiRain /> },
    65: { description: "Heavy Rain", icon: <WiRain /> },
    80: { description: "Slight Rain Showers", icon: <WiRain /> },
    71: { description: "Slight Snowfall", icon: <WiSnow /> },
    95: { description: "Thunderstorm", icon: <WiThunderstorm /> },
  };
  return weatherMap[code] || { description: "Clear Sky", icon: <WiDaySunny /> };
};

// These smaller components make the main App component cleaner
const WelcomeMessage = () => (
  <div className="text-center text-white/80 mt-10 animate-fade-in">
    <h2 className="text-2xl font-semibold">Welcome to Weather Now</h2>
    <p>Enter a city name above to get the latest forecast.</p>
  </div>
);

const LoadingSpinner = () => (
  <div className="flex justify-center items-center mt-10">
    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-white"></div>
  </div>
);

const ErrorMessage = ({ message }) => (
  <div className="bg-red-500/50 text-white p-4 rounded-lg mt-6 text-center">
    <strong>Oops!</strong> {message}
  </div>
);

const WeatherDetail = ({ label, value }) => (
  <div className="text-center">
    <p className="font-semibold text-lg">{value}</p>
    <p className="text-sm opacity-80">{label}</p>
  </div>
);

const WeatherDisplay = ({ weather }) => (
  <div className="mt-6 bg-white/20 backdrop-blur-md rounded-2xl shadow-xl text-white animate-fade-in">
    <div className="p-6 md:p-8">
      <h2 className="text-3xl font-semibold">{weather.city}</h2>
      <div className="flex flex-col md:flex-row items-center justify-between mt-4">
        <div className="flex items-start">
          <span className="text-7xl md:text-8xl font-bold">{Math.round(weather.temp)}</span>
          <span className="text-2xl md:text-3xl font-semibold mt-2">°C</span>
        </div>
        <div className="text-6xl md:text-7xl">{weather.icon}</div>
      </div>
      <p className="text-xl capitalize mt-2">{weather.description}</p>
    </div>
    <div className="grid grid-cols-2 sm:grid-cols-4 gap-px bg-white/20 rounded-b-2xl p-4">
      <WeatherDetail label="Feels Like" value={`${Math.round(weather.feelsLike)}°C`} />
      <WeatherDetail label="Humidity" value={`${weather.humidity}%`} />
      <WeatherDetail label="Precipitation" value={`${weather.precipitation} mm`} />
      <WeatherDetail label="Wind Speed" value={`${weather.wind} km/h`} />
    </div>
  </div>
);


// --- Main App Component ---

export default function App() {
  const [city, setCity] = useState("");
  const [weather, setWeather] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const fetchWeather = async () => {
    if (!city || city.trim().length < 2) {
      setError("Please enter a valid city name.");
      return;
    }
    setLoading(true);
    setError(null);
    setWeather(null);

    try {
      // Step 1: Get coordinates using Open-Meteo's Geocoding API (no key needed)
      const geoRes = await fetch(`https://geocoding-api.open-meteo.com/v1/search?name=${city}&count=1`);
      const geoData = await geoRes.json();

      if (!geoData.results || geoData.results.length === 0) {
        throw new Error("City not found. Please check the spelling and try again.");
      }

      const { latitude, longitude, name, country } = geoData.results[0];

      // Step 2: Get weather using the coordinates (no key needed)
      const weatherRes = await fetch(
        `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current=temperature_2m,relative_humidity_2m,apparent_temperature,is_day,precipitation,weather_code,wind_speed_10m`
      );
      if (!weatherRes.ok) throw new Error("Weather data not available.");
      
      const weatherData = await weatherRes.json();
      const { description, icon } = getWeatherInfo(weatherData.current.weather_code, weatherData.current.is_day);

      setWeather({
        city: `${name}, ${country}`,
        temp: weatherData.current.temperature_2m,
        feelsLike: weatherData.current.apparent_temperature,
        humidity: weatherData.current.relative_humidity_2m,
        precipitation: weatherData.current.precipitation,
        wind: weatherData.current.wind_speed_10m,
        description,
        icon,
      });

    } catch (err) {
      setError(err.message || "An error occurred while fetching data.");
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = (e) => {
    e.preventDefault(); // Prevent form submission from reloading the page
    fetchWeather();
  };

  return (
    <main className="flex flex-col items-center min-h-screen bg-gradient-to-br from-cyan-500 to-blue-700 p-4 font-sans">
      <div className="w-full max-w-lg">
        <h1 className="text-4xl font-bold text-white text-center my-6 drop-shadow-lg">Weather Now</h1>
        
        <form onSubmit={handleSearch} className="relative">
          <input
            type="text"
            placeholder="Enter a city..."
            value={city}
            onChange={(e) => setCity(e.target.value)}
            className="border-2 border-transparent focus:border-blue-300 w-full p-3 pr-12 rounded-full shadow-lg focus:outline-none transition"
          />
          <button
            type="submit"
            disabled={loading}
            className="absolute right-2 top-1/2 -translate-y-1/2 bg-blue-500 text-white p-2 rounded-full hover:bg-blue-700 transition disabled:bg-gray-400"
          >
            <FaSearch />
          </button>
        </form>
        
        {loading && <LoadingSpinner />}
        {error && <ErrorMessage message={error} />}
        {weather && <WeatherDisplay weather={weather} />}
        {!loading && !error && !weather && <WelcomeMessage />}
      </div>
    </main>
  );
}