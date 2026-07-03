const DEFAULT_CITY = "Kathmandu"; 
const CACHE_DURATION = 2 * 60 * 60 * 1000; 

const cityInput = document.getElementById("cityInput");
const searchBtn = document.getElementById("searchBtn");
const loader = document.getElementById("loader");
const errorCard = document.getElementById("errorCard");
const weatherInfo = document.getElementById("weatherInfo");
const cacheBanner = document.getElementById("cacheBanner");

const cityNameEl = document.getElementById("cityName");
const weatherDescEl = document.getElementById("weatherDesc");
const tempValueEl = document.getElementById("tempValue");
const humidityValueEl = document.getElementById("humidityValue");
const windValueEl = document.getElementById("windValue");
const pressureValueEl = document.getElementById("pressureValue");

function getWeather(city) {
    const cleanCity = city.trim();
    if (!cleanCity) return;

    const cityKey = cleanCity.toLowerCase();
    const cacheKey = `weather_cache_${cityKey}`;

    // check L1 cache (local storage)
    const cachedDataString = localStorage.getItem(cacheKey);
    
    if (cachedDataString) {
        try {
            const cachedEntry = JSON.parse(cachedDataString);
            const age = Date.now() - cachedEntry.timestamp;
            
            if (age < CACHE_DURATION) {
                console.log("L1 Cache Hit");
                displayWeather(cachedEntry.data, "Browser LocalStorage (L1 Cache)");
                return;
            }
        } catch (e) {
            console.error("Failed to parse L1 Cache entry, clearing.", e);
            localStorage.removeItem(cacheKey);
        }
    }

    // load from server on L1 miss
    fetchFromServer(cleanCity, cacheKey);
}

function fetchFromServer(city, cacheKey) {
    loader.style.display = "block";
    errorCard.style.display = "none";
    cacheBanner.style.display = "none";
    weatherInfo.style.opacity = "0.3";

    // request to local php endpoint
    const url = `../../src/php/get_weather.php?q=${encodeURIComponent(city)}`;

    fetch(url)
        .then(response => {
            if (!response.ok) {
                throw new Error(`HTTP Error: ${response.status}`);
            }
            return response.json();
        })
        .then(data => {
            if (data.error) {
                throw new Error(data.message);
            }

            // save to L1 cache
            const newCacheEntry = {
                timestamp: Date.now(),
                data: data
            };
            localStorage.setItem(cacheKey, JSON.stringify(newCacheEntry));

            const serverSource = data.source || "Server API";
            displayWeather(data, `${serverSource} ➔ Cached to LocalStorage (L1)`);
            weatherInfo.style.opacity = "1";
        })
        .catch(error => {
            console.error(error);
            weatherInfo.style.opacity = "0";
            errorCard.textContent = "Failed to load weather data.";
            errorCard.style.display = "block";
        })
        .finally(() => {
            loader.style.display = "none";
        });
}

function displayWeather(data, sourceString) {
    cityNameEl.textContent = `📍 ${data.city}`;
    weatherDescEl.innerHTML = `${getWeatherEmoji(data.description)} ${data.description}`;
    tempValueEl.textContent = Math.round(data.temperature);
    humidityValueEl.textContent = `${data.humidity}%`;
    windValueEl.textContent = `${data.wind_speed} m/s`;
    pressureValueEl.textContent = `${data.pressure} hPa`;

    cacheBanner.textContent = `Source: ${sourceString}`;
    cacheBanner.className = "cache-banner";
    
    if (sourceString.includes("L1 Cache")) {
        cacheBanner.classList.add("l1");
    } else if (sourceString.includes("Database")) {
        cacheBanner.classList.add("l2");
    } else {
        cacheBanner.classList.add("api");
    }
    cacheBanner.style.display = "block";
}

function getWeatherEmoji(description) {
    const desc = description.toLowerCase();
    if (desc.includes("clear")) return "☀️";
    if (desc.includes("cloud")) return "☁️";
    if (desc.includes("rain")) return "🌧️";
    if (desc.includes("drizzle")) return "🌦️";
    if (desc.includes("thunder")) return "⛈️";
    if (desc.includes("snow")) return "❄️";
    return "🌫️";
}

searchBtn.addEventListener("click", () => {
    const city = cityInput.value.trim();
    if (city !== "") {
        getWeather(city);
    } else {
        errorCard.textContent = "Please enter a city name.";
        errorCard.style.display = "block";
    }
});

cityInput.addEventListener("keypress", (e) => {
    if (e.key === "Enter") {
        searchBtn.click();
    }
});

document.addEventListener("DOMContentLoaded", () => {
    getWeather(DEFAULT_CITY);
});
