const CACHE_DURATION = 2 * 60 * 60 * 1000; // 2 hours
const MAX_RECENT_CITIES = 8;

async function getWeather() {
    const input = document.getElementById("cityInput");
    const city = input.value.trim() || "Kathmandu";

    const cityKey = city.toLowerCase();
    const cacheKey = `weather_${cityKey}`;

    const cached = localStorage.getItem(cacheKey);
    if (cached) {
        const { timestamp, data } = JSON.parse(cached);

        if (Date.now() - timestamp < CACHE_DURATION) {
            console.log("Loaded from browser cache");
            displayWeather(data);
            addToRecent(data.city);
            return;
        }
        localStorage.removeItem(cacheKey);
    }

    try {
        console.log("Fetching from server for city:", city);

        const response = await fetch(
            `http://localhost:8000/connection.php?q=${encodeURIComponent(city)}`
        );

        console.log("Response status:", response.status);

        if (!response.ok) {
            throw new Error("HTTP " + response.status);
        }

        const text = await response.text();
        console.log("Response text:", text);

        const result = JSON.parse(text);

        if (!result || result.length === 0) {
            showError("No weather data found");
            return;
        }

        if (result.error) {
            showError(result.message || "API error");
            return;
        }

        const weather = result[0];

        localStorage.setItem(
            cacheKey,
            JSON.stringify({
                timestamp: Date.now(),
                data: weather
            })
        );

        displayWeather(weather);
        addToRecent(weather.city);

    } catch (error) {
        console.error("Fetch error:", error);
        showError("Error: " + error.message);
    }
}

function displayWeather(weather) {
    const icon = getWeatherIcon(weather.description);
    
    document.getElementById("result").innerHTML = `
        <div class="weather-content">
            <div class="city-name">
                <h2>📍 ${titleCase(weather.city)}</h2>
            </div>
            <div class="main-weather">
                <div class="temp-container">
                    <div class="temperature">${Math.round(weather.temperature)}<span class="temp-unit">°C</span></div>
                </div>
                <div class="description">
                    <div class="weather-icon">${icon}</div>
                    <p>${capitalize(weather.description)}</p>
                </div>
            </div>
            <div class="weather-details">
                <div class="detail-item">
                    <div class="detail-icon">💧</div>
                    <div class="detail-value">${weather.humidity}%</div>
                    <div class="detail-label">Humidity</div>
                </div>
                <div class="detail-item">
                    <div class="detail-icon">💨</div>
                    <div class="detail-value">${weather.wind} m/s</div>
                    <div class="detail-label">Wind</div>
                </div>
                <div class="detail-item">
                    <div class="detail-icon">🌡️</div>
                    <div class="detail-value">${weather.pressure} hPa</div>
                    <div class="detail-label">Pressure</div>
                </div>
            </div>
        </div>
    `;
}

function showError(message) {
    document.getElementById("result").innerHTML = `
        <div class="placeholder">
            <p>⚠️ ${message}</p>
        </div>
    `;
}

function getWeatherIcon(description) {
    const desc = (description || '').toLowerCase();
    if (desc.includes('clear')) return '☀️';
    if (desc.includes('cloud')) return '☁️';
    if (desc.includes('rain')) return '🌧️';
    if (desc.includes('drizzle')) return '🌦️';
    if (desc.includes('thunderstorm')) return '⛈️';
    if (desc.includes('snow')) return '❄️';
    if (desc.includes('mist') || desc.includes('fog')) return '🌫️';
    if (desc.includes('haze')) return '🌫️';
    return '🌤️';
}

function capitalize(text) {
    return text.charAt(0).toUpperCase() + text.slice(1);
}

function titleCase(text) {
    return text
        .toLowerCase()
        .split(" ")
        .map(word => word.charAt(0).toUpperCase() + word.slice(1))
        .join(" ");
}

function addToRecent(city) {
    let recentCities = JSON.parse(localStorage.getItem('recentCities') || '[]');
    
    recentCities = recentCities.filter(c => c.toLowerCase() !== city.toLowerCase());
    recentCities.unshift(city);
    recentCities = recentCities.slice(0, MAX_RECENT_CITIES);
    
    localStorage.setItem('recentCities', JSON.stringify(recentCities));
    displayRecentCities();
}

function displayRecentCities() {
    const container = document.getElementById('recentCities');
    const recentCities = JSON.parse(localStorage.getItem('recentCities') || '[]');
    
    if (recentCities.length === 0) {
        container.innerHTML = '<span class="no-recent">No recent cities yet</span>';
        return;
    }
    
    container.innerHTML = recentCities.map(city => `
        <div class="recent-city" onclick="searchCity('${city.replace(/'/g, "\\'")}')">
            <span class="city-icon">☁️</span>
            <span class="city-name">${titleCase(city)}</span>
        </div>
    `).join('');
}

function searchCity(city) {
    document.getElementById('cityInput').value = city;
    getWeather();
}

document.getElementById("cityInput").addEventListener("keypress", function(event) {
    if (event.key === "Enter") {
        getWeather();
    }
});

document.addEventListener('DOMContentLoaded', function() {
    displayRecentCities();
});

