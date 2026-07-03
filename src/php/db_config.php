<?php
// db configuration
define('DB_SERVER', 'localhost');
define('DB_USERNAME', 'root');
define('DB_PASSWORD', ''); 
define('DB_NAME', 'weather_db');

$conn = mysqli_connect(DB_SERVER, DB_USERNAME, DB_PASSWORD);

// check db connection
if ($conn === false) {
    header("Content-Type: application/json");
    echo json_encode([
        "error" => true,
        "message" => "Database connection failed: " . mysqli_connect_error()
    ]);
    exit;
}

// create database
$db_check = mysqli_query($conn, "CREATE DATABASE IF NOT EXISTS " . DB_NAME);
if (!$db_check) {
    header("Content-Type: application/json");
    echo json_encode([
        "error" => true,
        "message" => "Database creation failed: " . mysqli_error($conn)
    ]);
    exit;
}

mysqli_select_db($conn, DB_NAME);

$student_id = "np03cs4a250238"; 
$table_name = "weather_" . $student_id;

// create table
$sql_table = "CREATE TABLE IF NOT EXISTS `$table_name` (
    `id` INT AUTO_INCREMENT PRIMARY KEY,
    `city` VARCHAR(100) NOT NULL UNIQUE,
    `temperature` DECIMAL(5,2) NOT NULL,
    `humidity` INT NOT NULL,
    `pressure` INT NOT NULL,
    `wind_speed` DECIMAL(5,2) NOT NULL,
    `description` VARCHAR(255) NOT NULL,
    `icon` VARCHAR(50) NOT NULL,
    `last_updated` DATETIME NOT NULL
)";

$table_check = mysqli_query($conn, $sql_table);
if (!$table_check) {
    header("Content-Type: application/json");
    echo json_encode([
        "error" => true,
        "message" => "Table creation failed: " . mysqli_error($conn)
    ]);
    exit;
}
?>
