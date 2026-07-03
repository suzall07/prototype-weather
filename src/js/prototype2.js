const DEFAULT_CITY = "Kathmandu"; 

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
    loader.style.display = "block";
    errorCard.style.display = "none";
    cacheBanner.style.display = "none";
    weatherInfo.style.opacity = "0.3";

    // fetch from local php endpoint
    const url = `../../src/php/get_weather.php?q=${encodeURIComponent(city)}`;

    fetch(url)
        .then(response => {
            if (!response.ok) {
                throw new Error("Network request failed");
            }
            return response.json();
        })
        .then(data => {
            if (data.error) {
                throw new Error(data.message);
            }

            cityNameEl.textContent = `📍 ${data.city}`;
            weatherDescEl.innerHTML = `${getWeatherEmoji(data.description)} ${data.description}`;
            tempValueEl.textContent = Math.round(data.temperature);
            humidityValueEl.textContent = `${data.humidity}%`;
            windValueEl.textContent = `${data.wind_speed} m/s`;
            pressureValueEl.textContent = `${data.pressure} hPa`;

            // update cache source info
            if (data.source) {
                cacheBanner.textContent = `Source: ${data.source}` + (data.last_updated ? ` (Cached at ${data.last_updated})` : '');
                cacheBanner.className = "cache-banner";
                if (data.source.includes("Cache")) {
                    cacheBanner.classList.add("db");
                } else {
                    cacheBanner.classList.add("api");
                }
                cacheBanner.style.display = "block";
            }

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
