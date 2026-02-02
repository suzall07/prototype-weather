<?php
header("Content-Type: application/json");
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: GET");
header("Access-Control-Allow-Headers: Content-Type");

$city = isset($_GET['q']) && trim($_GET['q']) !== "" ? trim($_GET['q']) : "Kathmandu";

$apiKey = "a78d463ce332114d68c7f4698422c012";
$apiUrl = "https://api.openweathermap.org/data/2.5/weather?q=" 
    . urlencode($city) . "&units=metric&appid=" . $apiKey;

$context = stream_context_create([
    'http' => [
        'timeout' => 30,
        'ignore_errors' => true
    ]
]);

$apiResponse = @file_get_contents($apiUrl, false, $context);

if ($apiResponse === false) {
    echo json_encode([
        "error" => true,
        "message" => "Failed to fetch weather data from API"
    ]);
    exit;
}

$apiData = json_decode($apiResponse, true);

if (!isset($apiData['main']) || !isset($apiData['name'])) {
    echo json_encode([
        "error" => true,
        "message" => "Could not find weather data for: " . htmlspecialchars($city),
        "debug" => $apiData
    ]);
    exit;
}

$weather = [
    "city" => $apiData['name'],
    "temperature" => $apiData['main']['temp'],
    "humidity" => $apiData['main']['humidity'],
    "pressure" => $apiData['main']['pressure'],
    "wind" => $apiData['wind']['speed'] ?? 0,
    "description" => $apiData['weather'][0]['description'] ?? 'Clear',
    "last_updated" => date('Y-m-d H:i:s')
];

echo json_encode([$weather]);

