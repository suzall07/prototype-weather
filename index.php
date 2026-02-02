<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Weather App</title>
    <link rel="stylesheet" href="style.css">
    <link href="https://fonts.googleapis.com/css2?family=Poppins:wght@300;400;600&display=swap" rel="stylesheet">
</head>
<body>
    <div class="container">
        <div class="weather-card">
<div class="header">
                <h1>☁️ Weather App</h1>
                <p class="subtitle">Check the weather in your city</p>
            </div>
            
            <div class="search-box">
                <input type="text" id="cityInput" placeholder="Enter city name...">
                <button onclick="getWeather()">
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <circle cx="11" cy="11" r="8"></circle>
                        <path d="M21 21l-4.35-4.35"></path>
                    </svg>
                </button>
            </div>
            
            <div id="result" class="weather-result">
                <div class="placeholder">
                    <p>🔍 Search for a city to see weather data</p>
                </div>
            </div>
            
            <div class="recent-section">
                <h3>📜 Recently Viewed</h3>
                <div id="recentCities" class="recent-cities"></div>
            </div>
        </div>
    </div>

    <script src="script.js"></script>
</body>
</html>

