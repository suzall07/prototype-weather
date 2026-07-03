<?php
// helper to fetch weather data from API and store in database
function fetch_and_store($city, $conn, $table_name) {
    $apiKey = "a78d463ce332114d68c7f4698422c012";
    $apiUrl = "https://api.openweathermap.org/data/2.5/weather?q=" 
        . urlencode($city) . "&units=metric&appid=" . $apiKey;

    $context = stream_context_create([
        'http' => [
            'timeout' => 15,
            'ignore_errors' => true
        ]
    ]);

    // get raw API response
    $apiResponse = @file_get_contents($apiUrl, false, $context);
    
    if ($apiResponse === false) {
        return [
            "error" => true,
            "message" => "Failed to reach weather API."
        ];
    }

    $apiData = json_decode($apiResponse, true);

    if (!isset($apiData['main']) || !isset($apiData['name'])) {
        $errMsg = isset($apiData['message']) ? $apiData['message'] : "City not found.";
        return [
            "error" => true,
            "message" => "API Error: " . htmlspecialchars($errMsg)
        ];
    }

    // clean variables for sql
    $cityName = mysqli_real_escape_string($conn, $apiData['name']);
    $temp = floatval($apiData['main']['temp']);
    $humidity = intval($apiData['main']['humidity']);
    $pressure = intval($apiData['main']['pressure']);
    $windSpeed = floatval($apiData['wind']['speed'] ?? 0);
    $desc = mysqli_real_escape_string($conn, $apiData['weather'][0]['description'] ?? 'Clear');
    $icon = mysqli_real_escape_string($conn, $apiData['weather'][0]['icon'] ?? '01d');
    $currentTime = date('Y-m-d H:i:s');

    // insert or update query
    $sql = "INSERT INTO `$table_name` (city, temperature, humidity, pressure, wind_speed, description, icon, last_updated) 
            VALUES ('$cityName', $temp, $humidity, $pressure, $windSpeed, '$desc', '$icon', '$currentTime')
            ON DUPLICATE KEY UPDATE 
            temperature = VALUES(temperature),
            humidity = VALUES(humidity),
            pressure = VALUES(pressure),
            wind_speed = VALUES(wind_speed),
            description = VALUES(description),
            icon = VALUES(icon),
            last_updated = VALUES(last_updated)";

    if (mysqli_query($conn, $sql)) {
        return [
            "city" => $apiData['name'],
            "temperature" => $temp,
            "humidity" => $humidity,
            "pressure" => $pressure,
            "wind_speed" => $windSpeed,
            "description" => $apiData['weather'][0]['description'],
            "icon" => $apiData['weather'][0]['icon'],
            "last_updated" => $currentTime,
            "source" => "API (Fetched & Cached)"
        ];
    } else {
        return [
            "error" => true,
            "message" => "Database save error: " . mysqli_error($conn)
        ];
    }
}
?>
