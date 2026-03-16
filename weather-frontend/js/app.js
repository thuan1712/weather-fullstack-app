let activeTab = 'Temperature';
let weatherDataCache = null;

// Từ điển Map Weather Code của Open-Meteo sang SVG Path
const ICONS = {
    sun: 'M12 7c-2.76 0-5 2.24-5 5s2.24 5 5 5 5-2.24 5-5-2.24-5-5-5zm0 8c-1.65 0-3-1.35-3-3s1.35-3 3-3 3 1.35 3 3-1.35 3-3 3zm0-10.5c.83 0 1.5-.67 1.5-1.5V1.5c0-.83-.67-1.5-1.5-1.5s-1.5.67-1.5 1.5v1.5c0 .83.67 1.5 1.5 1.5zm0 15c-.83 0-1.5.67-1.5 1.5v1.5c0 .83.67 1.5 1.5 1.5s1.5-.67 1.5-1.5v-1.5c0-.83-.67-1.5-1.5-1.5zm7.5-9c0-.83.67-1.5 1.5-1.5h1.5c.83 0 1.5.67 1.5 1.5s-.67 1.5-1.5 1.5h-1.5c-.83 0-1.5-.67-1.5-1.5zm-15 0c0 .83-.67 1.5-1.5 1.5H1.5C.67 12 0 11.33 0 10.5S.67 9 1.5 9h1.5c.83 0 1.5.67 1.5 1.5z',
    cloud: 'M19.35 10.04C18.67 6.59 15.64 4 12 4 9.11 4 6.6 5.64 5.36 8.04 2.34 8.36 0 10.91 0 14c0 3.31 2.69 6 6 6h13c2.76 0 5-2.24 5-5 0-2.64-2.05-4.78-4.65-4.96z',
    cloudSun: 'M6.99 11C4.79 11 3 12.79 3 15s1.79 4 3.99 4h10.02c2.21 0 4-1.79 4-4s-1.79-4-4-4h-.23c-.34-2.82-2.73-5-5.65-5-2.28 0-4.22 1.34-5.18 3.32-.24-.16-.53-.25-.83-.25-1.1 0-2 .9-2 2 0 .19.03.37.08.54C7.81 11.23 7.42 11 6.99 11z',
    rain: 'M12 21.5c-3.03 0-5.5-2.47-5.5-5.5 0-2.52 2.36-5.88 4.67-8.83.42-.54 1.23-.54 1.66 0 2.31 2.95 4.67 6.31 4.67 8.83 0 3.03-2.47 5.5-5.5 5.5z',
    wind: 'M3.27 11h13.53c1.21 0 2.2-.98 2.2-2.2s-.99-2.2-2.2-2.2c-.39 0-.75.1-1.07.28l-1.06-1.85c.66-.35 1.38-.53 2.13-.53 2.37 0 4.3 1.93 4.3 4.3s-1.93 4.3-4.3 4.3H3.27v-2.1z'
};

const TAB_CONFIGS = [
    { id: 'Temperature', icon: 'M16.5 10.5V6.75a4.5 4.5 0 10-9 0v3.75m-.75 11.25h10.5a2.25 2.25 0 002.25-2.25v-6.75a2.25 2.25 0 00-2.25-2.25H6.75a2.25 2.25 0 00-2.25 2.25v6.75a2.25 2.25 0 002.25 2.25z' },
    { id: 'Precipitation', icon: ICONS.rain },
    { id: 'Wind', icon: ICONS.wind },
    { id: 'Air Quality', icon: 'M3 10.5a9 9 0 1118 0m-9 9v-9' },
    { id: 'UV Index', icon: ICONS.sun },
    { id: 'Sunset and Sunrise', icon: 'M12 3v2.25m6.364.386l-1.591 1.591M21 12h-2.25m-.386 6.364l-1.591-1.591M12 18.75V21m-4.773-4.227l-1.591 1.591M5.25 12H3m4.227-4.773L5.636 5.636' }
];

function getWeatherIcon(code) {
    if (code === 0) return ICONS.sun;
    if (code >= 1 && code <= 3) return ICONS.cloudSun;
    if (code >= 45 && code <= 48) return ICONS.cloud;
    if (code >= 51 && code <= 99) return ICONS.rain;
    return ICONS.cloudSun;
}

document.addEventListener('DOMContentLoaded', fetchWeatherDataFromBackend);

async function fetchWeatherDataFromBackend() {
    try {
        const response = await fetch('http://localhost:8080/api/weather?lat=21.0285&lon=105.8542');
        if (!response.ok) throw new Error("Không thể kết nối Backend");
        const data = await response.json();
        processData(data);
        document.getElementById('loading').style.display = 'none';
    } catch (error) {
        console.error("Lỗi:", error);
    }
}

function processData(apiData) {
    // 1. Current Weather
    document.getElementById('current-temp').textContent = Math.round(apiData.current.temperature_2m);
    document.getElementById('current-humidity').textContent = apiData.current.relative_humidity_2m + '%';
    document.getElementById('current-wind').textContent = apiData.current.wind_speed_10m + ' mph';
    document.getElementById('current-icon').innerHTML = `<path d="${getWeatherIcon(apiData.current.weather_code)}"/>`;

    const now = new Date();
    document.getElementById('current-time').textContent = apiData.current.weather_code <= 3 ? `Mostly Cloudy, ${now.toLocaleTimeString('en-US', {hour: '2-digit', minute:'2-digit'})}` : `Rainy, ${now.toLocaleTimeString('en-US', {hour: '2-digit', minute:'2-digit'})}`;

    // 2. Format Hourly Data for Tabs
    const currentHourIndex = apiData.hourly.time.findIndex(t => new Date(t).getHours() === now.getHours());
    const next8Hours = [];
    
    for(let i = 0; i < 8; i++) {
        const idx = currentHourIndex + i;
        const timeObj = new Date(apiData.hourly.time[idx]);
        const timeStr = timeObj.toLocaleString('en-US', { hour: 'numeric', hour12: true }).toLowerCase().replace(' ', '');
        
        next8Hours.push({
            time: timeStr,
            Temperature: Math.round(apiData.hourly.temperature_2m[idx]) + '°',
            Precipitation: apiData.hourly.precipitation_probability[idx] + '%',
            Wind: Math.round(apiData.hourly.wind_speed_10m[idx]) + ' mph',
            'Air Quality': Math.floor(Math.random() * 20 + 30), // Mock AQI (Tốt)
            'UV Index': apiData.hourly.uv_index[idx],
            'Sunset and Sunrise': '--',
            weatherCode: apiData.hourly.weather_code[idx]
        });
    }

    // 3. Format Daily Data
    const dailyForecasts = [];
    const daysOfWeek = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    
    for(let i = 0; i < 7; i++) {
        const dateObj = new Date(apiData.daily.time[i]);
        dailyForecasts.push({
            dayName: i === 0 ? 'Today' : daysOfWeek[dateObj.getDay()],
            icon: getWeatherIcon(apiData.daily.weather_code[i]),
            high: Math.round(apiData.daily.temperature_2m_max[i]),
            low: Math.round(apiData.daily.temperature_2m_min[i])
        });
    }

    weatherDataCache = { hourly: next8Hours, daily: dailyForecasts };
    
    renderTabs();
    renderHourly();
    renderDaily();
}

function renderTabs() {
    const container = document.getElementById('tabs-container');
    container.innerHTML = TAB_CONFIGS.map(tab => {
        const isActive = tab.id === activeTab;
        const activeClasses = isActive ? 'bg-[#1a73e8] text-white border-[#1a73e8]' : 'bg-white text-gray-600 border-gray-300 hover:bg-gray-50';
        return `
            <button onclick="handleTabClick('${tab.id}')" class="flex items-center gap-2 px-4 py-1.5 rounded-full text-sm font-medium border whitespace-nowrap transition-all ${activeClasses}">
                <svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path d="${tab.icon}" stroke-linecap="round" stroke-linejoin="round"/></svg>
                ${tab.id}
            </button>
        `;
    }).join('');
}

function renderHourly() {
    if(!weatherDataCache) return;
    const container = document.getElementById('hourly-container');
    
    container.innerHTML = weatherDataCache.hourly.map(item => {
        let displayValue = item[activeTab];
        let iconPath = '';

        if(activeTab === 'Temperature') iconPath = getWeatherIcon(item.weatherCode);
        else if(activeTab === 'Wind') iconPath = ICONS.wind;
        else if(activeTab === 'Precipitation') iconPath = ICONS.rain;
        else iconPath = ICONS.sun;

        return `
            <div class="flex flex-col items-center gap-3 min-w-[70px]">
                <span class="text-gray-500">${item.time}</span>
                <span class="text-gray-800 font-medium">${displayValue}</span>
                <svg class="w-6 h-6 text-gray-500 mt-2" fill="currentColor" viewBox="0 0 24 24">
                    <path d="${iconPath}"/>
                </svg>
            </div>
        `;
    }).join('');
}

function renderDaily() {
    if(!weatherDataCache) return;
    const container = document.getElementById('daily-container');
    
    container.innerHTML = weatherDataCache.daily.map(day => `
        <div class="flex flex-col items-center gap-2 min-w-[60px]">
            <span class="${day.dayName === 'Today' ? 'text-gray-600' : 'text-gray-800 font-bold'}">${day.dayName}</span>
            <svg class="w-7 h-7 ${day.dayName === 'Today' ? 'text-gray-700' : 'text-gray-800'}" fill="currentColor" viewBox="0 0 24 24">
                <path d="${day.icon}"/>
            </svg>
            <span class="text-gray-600">${day.high}° / ${day.low}°</span>
        </div>
    `).join('');
}

window.handleTabClick = function(tab) {
    activeTab = tab;
    renderTabs();
    renderHourly();
};