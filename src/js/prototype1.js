const DEFAULT_CITY = "Kathmandu"; 

const cityInput = document.getElementById("cityInput");
const searchBtn = document.getElementById("searchBtn");
const loader = document.getElementById("loader");
const errorCard = document.getElementById("errorCard");
const weatherInfo = document.getElementById("weatherInfo");

const cityNameEl = document.getElementById("cityName");
const weatherDescEl = document.getElementById("weatherDesc");
const tempValueEl = document.getElementById("tempValue");
const humidityValueEl = document.getElementById("humidityValue");
const windValueEl = document.getElementById("windValue");
const pressureValueEl = document.getElementById("pressureValue");

function getWeather(city) {
    loader.style.display = "block";
    errorCard.style.display = "none";
    weatherInfo.style.opacity = "0.3";

    // fetch from local php endpoint
    const url = `../../src/php/connection.php?q=${encodeURIComponent(city)}`;

    fetch(url)
        .then(response => {
            if (!response.ok) {
                throw new Error("Network response failed");
            }
            return response.json();
        })
        .then(result => {
            if (result.error) {
                throw new Error(result.message);
            }
            
            const data = result[0];
            cityNameEl.textContent = `📍 ${data.city}`;
            weatherDescEl.innerHTML = `${getWeatherEmoji(data.description)} ${data.description}`;
            tempValueEl.textContent = Math.round(data.temperature);
            humidityValueEl.textContent = `${data.humidity}%`;
            windValueEl.textContent = `${data.wind} m/s`;
            pressureValueEl.textContent = `${data.pressure} hPa`;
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
