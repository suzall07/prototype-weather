<?php
header("Content-Type: application/json");
header("Access-Control-Allow-Origin: *"); 
header("Access-Control-Allow-Methods: GET");
header("Access-Control-Allow-Headers: Content-Type");

require_once "db_config.php";
require_once "fetch_and_store.php";

// get city parameter (default to Kathmandu)
$city = isset($_GET['q']) && trim($_GET['q']) !== "" ? trim($_GET['q']) : "Kathmandu";
$cleanCity = mysqli_real_escape_string($conn, $city);

// check if cached data exists
$sql = "SELECT * FROM `$table_name` WHERE LOWER(city) = LOWER('$cleanCity') LIMIT 1";
$result = mysqli_query($conn, $sql);

if ($result && mysqli_num_rows($result) > 0) {
    $row = mysqli_fetch_assoc($result);
    
    // check if cache is under 2 hours old
    $lastUpdated = strtotime($row['last_updated']);
    $currentTime = time();
    $timeDifference = $currentTime - $lastUpdated;
    
    if ($timeDifference < 7200) {
        echo json_encode([
            "city" => $row['city'],
            "temperature" => floatval($row['temperature']),
            "humidity" => intval($row['humidity']),
            "pressure" => intval($row['pressure']),
            "wind_speed" => floatval($row['wind_speed']),
            "description" => $row['description'],
            "icon" => $row['icon'],
            "last_updated" => $row['last_updated'],
            "source" => "Database Cache"
        ]);
        exit;
    }
}

// fetch fresh data on cache miss
$weatherResult = fetch_and_store($city, $conn, $table_name);
echo json_encode($weatherResult);
?>
