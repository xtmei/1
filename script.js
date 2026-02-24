const form = document.getElementById('weather-form');
const cityInput = document.getElementById('city-input');
const statusEl = document.getElementById('status');
const weatherCard = document.getElementById('weather-card');
const cityNameEl = document.getElementById('city-name');
const updateTimeEl = document.getElementById('update-time');
const weatherEmojiEl = document.getElementById('weather-emoji');
const temperatureEl = document.getElementById('temperature');
const windEl = document.getElementById('wind');
const descriptionEl = document.getElementById('description');
const feelsLikeEl = document.getElementById('feels-like');
const humidityEl = document.getElementById('humidity');
const precipitationEl = document.getElementById('precipitation');
const hourlyListEl = document.getElementById('hourly-list');

const weatherCodeMap = {
  0: '晴',
  1: '主要晴朗',
  2: '局部多云',
  3: '阴',
  45: '有雾',
  48: '冻雾',
  51: '小毛毛雨',
  61: '小雨',
  63: '中雨',
  65: '大雨',
  71: '小雪',
  80: '阵雨',
  95: '雷暴'
};

function weatherEmoji(code, isDay) {
  if (code === 0) return isDay ? '☀️' : '🌙';
  if ([1, 2].includes(code)) return isDay ? '⛅' : '☁️';
  if ([3, 45, 48].includes(code)) return '☁️';
  if ([51, 61, 63, 65, 80].includes(code)) return '🌧️';
  if (code === 71) return '❄️';
  if (code === 95) return '⛈️';
  return '🌤️';
}

function setStatus(message, isError = false) {
  statusEl.textContent = message;
  statusEl.style.color = isError ? '#b00020' : '#2a4a6c';
}

function renderHourlyTrend(hourly) {
  hourlyListEl.innerHTML = '';

  const upcoming = hourly.time.slice(0, 6).map((time, index) => ({
    time,
    temp: hourly.temperature_2m[index]
  }));

  upcoming.forEach((item) => {
    const hourLabel = new Date(item.time).toLocaleTimeString('zh-CN', {
      hour: '2-digit',
      minute: '2-digit'
    });

    const li = document.createElement('li');
    li.textContent = `${hourLabel} ${item.temp}°C`;
    hourlyListEl.appendChild(li);
  });
}

form.addEventListener('submit', async (event) => {
  event.preventDefault();

  const city = cityInput.value.trim();
  if (!city) {
    setStatus('请输入城市名称。', true);
    return;
  }

  weatherCard.classList.add('hidden');
  setStatus('正在查询天气...');

  try {
    const geoRes = await fetch(
      `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=1&language=zh&format=json`
    );
    const geoData = await geoRes.json();

    if (!geoData.results || geoData.results.length === 0) {
      setStatus('没有找到该城市，请尝试英文名称或更具体的地名。', true);
      return;
    }

    const location = geoData.results[0];

    const weatherRes = await fetch(
      `https://api.open-meteo.com/v1/forecast?latitude=${location.latitude}&longitude=${location.longitude}&current=temperature_2m,apparent_temperature,relative_humidity_2m,weather_code,wind_speed_10m,precipitation,is_day&hourly=temperature_2m&forecast_hours=6&timezone=auto`
    );
    const weatherData = await weatherRes.json();
    const current = weatherData.current;

    cityNameEl.textContent = `${location.name}${location.country ? `, ${location.country}` : ''}`;
    updateTimeEl.textContent = `更新时间：${new Date(current.time).toLocaleString('zh-CN')}`;
    weatherEmojiEl.textContent = weatherEmoji(current.weather_code, current.is_day === 1);
    temperatureEl.textContent = `${current.temperature_2m}°C`;
    descriptionEl.textContent = weatherCodeMap[current.weather_code] || '天气情况未知';
    feelsLikeEl.textContent = `${current.apparent_temperature}°C`;
    humidityEl.textContent = `${current.relative_humidity_2m}%`;
    windEl.textContent = `${current.wind_speed_10m} km/h`;
    precipitationEl.textContent = `${current.precipitation} mm`;

    renderHourlyTrend(weatherData.hourly);

    weatherCard.classList.remove('hidden');
    setStatus('查询成功。');
  } catch (error) {
    console.error(error);
    setStatus('查询失败，请检查网络后重试。', true);
  }
});
