const WEATHER_API_CONFIG = {
  latitude: 27.7017,
  longitude: 85.3206,
  daily: [
    "temperature_2m_max",
    "temperature_2m_min",
    "rain_sum",
    "snowfall_sum",
    "windspeed_10m_max",
    "precipitation_hours"
  ],
  timezone: "Asia/Singapore"
};

const buildWeatherApiUrl = (config) => {
  const queryString = new URLSearchParams(config).toString();
  return `https://api.open-meteo.com/v1/forecast?${queryString}`;
};

const fetchWeatherData = async () => {
  try {
    const url = buildWeatherApiUrl(WEATHER_API_CONFIG);
    const response = await fetch(url);
    
    if (!response.ok) {
      throw new Error(`Failed to fetch weather: ${response.status}`);
    }
    
    const data = await response.json();
    return data.daily;
  } catch (error) {
    console.error("Weather data fetch error:", error);
    return null;
  }
};

const formatWeekday = (dateString) => {
  return new Date(dateString).toLocaleDateString('en-US', { weekday: 'long' });
};

const determineWeatherCondition = (rain, snowfall, windspeed) => {
  if (snowfall > 0) return "Snowy";
  if (rain > 0) return "Rainy";
  if (windspeed > 15) return "Windy";
  return "Sunny";
};

const formatDailyForecast = (dailyData, index) => {
  const date = dailyData.time[index];
  const day = formatWeekday(date);
  const maxTemp = Math.round(dailyData.temperature_2m_max[index]);
  const minTemp = Math.round(dailyData.temperature_2m_min[index]);
  const condition = determineWeatherCondition(
    dailyData.rain_sum[index],
    dailyData.snowfall_sum[index],
    dailyData.windspeed_10m_max[index]
  );
  
  return `${day}: ${maxTemp}°C / ${minTemp}°C (${condition})`;
};

const displayWeeklySummary = async () => {
  const dailyData = await fetchWeatherData();
  
  if (!dailyData) {
    console.log("Unable to retrieve weather data");
    return;
  }
  
  const weeklyForecast = dailyData.time.map((_, index) => 
    formatDailyForecast(dailyData, index)
  );
  
  console.log(weeklyForecast);
};

displayWeeklySummary();