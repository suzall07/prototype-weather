# Weather Dashboard Application

This project is a multi-prototype weather application built for the university module **4CS017 - Internet Software Architecture and Databases**.

## Project Folder Structure

The project has been cleaned up and organized into the following modular structure:

```text
todays work/
├── prototypes/
│   ├── prototype1/
│   │   └── index.html         # Prototype 1 (Client-side architecture UI)
│   ├── prototype2/
│   │   └── index.html         # Prototype 2 (3-Tier server caching UI)
│   └── prototype3/
│       └── index.html         # Prototype 3 (Hybrid L1/L2 Cache UI - Final)
│
├── src/
│   ├── css/
│   │   └── style.css          # Shared modern glassmorphism stylesheet
│   ├── js/
│   │   ├── prototype1.js      # JS for Prototype 1 (Direct proxy requests)
│   │   ├── prototype2.js      # JS for Prototype 2 (MySQL cache routing)
│   │   └── script.js          # JS for Prototype 3 (Hybrid localStorage + MySQL cache)
│   │
│   ├── php/
│   │   ├── db_config.php      # Database connection & table setup (Student ID: np03cs4a250238)
│   │   ├── fetch_and_store.php # Business logic for live OWM API fetching and DB upserting
│   │   ├── get_weather.php    # Server endpoint serving JSON with 2-hour cache checks
│   │   └── connection.php     # Server proxy endpoint for Prototype 1 requests
│   │
│   └── python/
│       └── server.py          # Python dev server emulating PHP/MySQL cache locally
│
└── README.md                  # Project documentation (this file)
```

---

## Architecture & Prototypes

### 1. Prototype 1 (Client-Side proxy)
* **Path**: `/prototypes/prototype1/index.html`
* **JS Controller**: `/src/js/prototype1.js`
* **Architecture**: Client UI fetches from a secure PHP proxy server (`/src/php/connection.php`). The API Key is kept secret on the server.

### 2. Prototype 2 (3-Tier MySQL Caching)
* **Path**: `/prototypes/prototype2/index.html`
* **JS Controller**: `/src/js/prototype2.js`
* **Architecture**: Client UI fetches from `/src/php/get_weather.php`. The PHP script queries a MySQL table (`weather_np03cs4a250238`) and serves cached rows if they are under 2 hours old. It calls the OpenWeatherMap API only on cache misses/expirations.

### 3. Prototype 3 (Hybrid Multi-Level Caching)
* **Path**: `/prototypes/prototype3/index.html`
* **JS Controller**: `/src/js/script.js`
* **Architecture**: The client-side first checks the browser's `localStorage` for cached weather data. If found and under 2 hours old, it loads instantly (0ms latency, zero server requests). If it misses, it fetches from `/src/php/get_weather.php` (L2 database cache).

---

## How to Run the Project

### Option A: Local Python Test Server (No Setup Required)
You can run and test all three prototypes on your Mac immediately without installing Apache or MySQL. The Python development server features a built-in mock SQLite engine emulating your MySQL tables.

1. Open your terminal in the project root folder.
2. Start the server:
   ```bash
   python3 src/python/server.py
   ```
3. Open your browser and navigate to:
   * **Base Redirect** (defaults to Prototype 3): [http://localhost:8000](http://localhost:8000)
   * **Prototype 1**: [http://localhost:8000/prototypes/prototype1/index.html](http://localhost:8000/prototypes/prototype1/index.html)
   * **Prototype 2**: [http://localhost:8000/prototypes/prototype2/index.html](http://localhost:8000/prototypes/prototype2/index.html)
   * **Prototype 3**: [http://localhost:8000/prototypes/prototype3/index.html](http://localhost:8000/prototypes/prototype3/index.html)

### Option B: Production Server (XAMPP / MAMP)
To deploy the project onto an actual Apache/MySQL environment:
1. Copy the entire `todays work/` folder into your server's web root (`htdocs/` folder).
2. Start the Apache and MySQL servers via your MAMP/XAMPP Control Panel.
3. Open your browser and test:
   `http://localhost/todays work/prototypes/prototype3/index.html`
4. The database (`weather_db`) and caching table (`weather_np03cs4a250238`) will be automatically created on your first query.
