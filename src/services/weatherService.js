import * as Location from 'expo-location';

const OPENWEATHER_API_KEY = 'YOUR_OPENWEATHER_API_KEY'; // Get from https://openweathermap.org/api
const BASE_URL = 'https://api.openweathermap.org/data/2.5';

export const weatherService = {
  // Get current weather by coordinates
  async getCurrentWeatherByCoords(latitude, longitude) {
    try {
      const response = await fetch(
        `${BASE_URL}/weather?lat=${latitude}&lon=${longitude}&appid=${OPENWEATHER_API_KEY}&units=metric`
      );
      if (!response.ok) throw new Error('Failed to fetch weather');
      return await response.json();
    } catch (error) {
      console.error('Weather error:', error);
      throw error;
    }
  },

  // Get current weather by city name
  async getCurrentWeatherByCity(city) {
    try {
      const response = await fetch(
        `${BASE_URL}/weather?q=${city}&appid=${OPENWEATHER_API_KEY}&units=metric`
      );
      if (!response.ok) throw new Error('City not found');
      return await response.json();
    } catch (error) {
      console.error('Weather error:', error);
      throw error;
    }
  },

  // Get 5-day forecast
  async get5DayForecast(latitude, longitude) {
    try {
      const response = await fetch(
        `${BASE_URL}/forecast?lat=${latitude}&lon=${longitude}&appid=${OPENWEATHER_API_KEY}&units=metric`
      );
      if (!response.ok) throw new Error('Failed to fetch forecast');
      return await response.json();
    } catch (error) {
      console.error('Forecast error:', error);
      throw error;
    }
  },

  // Get user's current location and weather
  async getWeatherForCurrentLocation() {
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        throw new Error('Location permission denied');
      }

      const location = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.Balanced,
      });

      const weather = await this.getCurrentWeatherByCoords(
        location.coords.latitude,
        location.coords.longitude
      );

      return weather;
    } catch (error) {
      console.error('Location or weather error:', error);
      throw error;
    }
  },

  // Get recommendations based on weather
  getActivityRecommendations(weather) {
    const temp = weather.main.temp;
    const weatherCondition = weather.weather[0].main.toLowerCase();
    const windSpeed = weather.wind.speed;
    const humidity = weather.main.humidity;

    const recommendations = [];

    if (weatherCondition.includes('rain')) {
      recommendations.push('karaoke', 'clubbing', 'drinking');
    } else if (weatherCondition.includes('cloud')) {
      recommendations.push('party', 'picnic', 'sports', 'drinking');
    } else if (weatherCondition.includes('clear') || weatherCondition.includes('sunny')) {
      recommendations.push('picnic', 'hiking', 'sports', 'barbecue');
    }

    if (temp > 25) {
      recommendations.push('picnic', 'swimming');
    } else if (temp < 10) {
      recommendations.push('drinking', 'clubbing', 'karaoke');
    }

    if (windSpeed > 10) {
      recommendations.push('hiking');
    }

    return [...new Set(recommendations)]; // Remove duplicates
  },

  // Format weather data
  formatWeatherData(data) {
    return {
      temp: Math.round(data.main.temp),
      feelsLike: Math.round(data.main.feels_like),
      humidity: data.main.humidity,
      pressure: data.main.pressure,
      windSpeed: Math.round(data.wind.speed),
      windDeg: data.wind.deg,
      cloudiness: data.clouds.all,
      description: data.weather[0].description,
      icon: data.weather[0].icon,
      main: data.weather[0].main,
      city: data.name,
      country: data.sys.country,
      sunrise: new Date(data.sys.sunrise * 1000),
      sunset: new Date(data.sys.sunset * 1000),
      visibility: data.visibility,
      uvIndex: data.uvi || 'N/A',
    };
  },

  // Get weather icon URL
  getWeatherIconUrl(iconCode) {
    return `https://openweathermap.org/img/wn/${iconCode}@4x.png`;
  },

  // Parse forecast data
  parseForecast(forecastData) {
    const forecasts = {};
    
    forecastData.list.forEach((item) => {
      const date = new Date(item.dt * 1000).toLocaleDateString();
      
      if (!forecasts[date]) {
        forecasts[date] = {
          date,
          temps: [],
          descriptions: [],
          icon: item.weather[0].icon,
          humidity: item.main.humidity,
          windSpeed: item.wind.speed,
        };
      }
      
      forecasts[date].temps.push(item.main.temp);
      forecasts[date].descriptions.push(item.weather[0].description);
    });

    return Object.values(forecasts).map((forecast) => ({
      ...forecast,
      minTemp: Math.round(Math.min(...forecast.temps)),
      maxTemp: Math.round(Math.max(...forecast.temps)),
      avgTemp: Math.round(forecast.temps.reduce((a, b) => a + b) / forecast.temps.length),
    }));
  },
};
