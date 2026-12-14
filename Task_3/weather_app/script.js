
// DOM Elements
const cityInput = document.getElementById("cityInput");
const searchBtn = document.getElementById("searchBtn");
const loading = document.getElementById("loading");
const errorMessage = document.getElementById("errorMessage");
const weatherContent = document.getElementById("weatherContent");

// Search Button
searchBtn.addEventListener("click", searchWeather);

// Search using Enter key
cityInput.addEventListener("keydown", function (event) {
    if (event.key === "Enter") {
        searchWeather();
    }
});

// Fetch weather data through Vercel API
async function fetchWeather(city, type) {
    const response = await fetch(
        `/api/weather?city=${encodeURIComponent(city)}&type=${type}`
    );

    const data = await response.json();

    if (!response.ok) {
        throw new Error(
            response.status === 404
                ? "City not found. Please check the city name."
                : data.message || "Unable to retrieve weather data."
        );
    }

    return data;
}

// Main Search Function
async function searchWeather() {
    const city = cityInput.value.trim();

    if (!city) {
        showError("Please enter a city name.");
        return;
    }

    showLoading();

    try {
        // Fetch current weather
        const currentData = await fetchWeather(city, "weather");

        // Fetch five-day forecast
        const forecastData = await fetchWeather(city, "forecast");

        // Update dashboard
        displayCurrentWeather(currentData);
        displayForecast(forecastData);

        // Update background
        updateBackground(currentData);

        weatherContent.classList.remove("hidden");
        errorMessage.classList.add("hidden");

    } catch (error) {
        weatherContent.classList.add("hidden");
        showError(error.message);

    } finally {
        loading.classList.add("hidden");
    }
}

// Display Current Weather
function displayCurrentWeather(data) {
    document.getElementById("cityName").textContent =
        `${data.name}, ${data.sys.country}`;

    updateLocalClock(data.timezone);

    document.getElementById("weatherDescription").textContent =
        data.weather[0].description;

    document.getElementById("temperature").textContent =
        `${Math.round(data.main.temp)}°C`;

    document.getElementById("humidity").textContent =
        `${data.main.humidity}%`;

    document.getElementById("windSpeed").textContent =
        `${data.wind.speed} m/s`;

    document.getElementById("pressure").textContent =
        `${data.main.pressure} hPa`;

    const iconCode = data.weather[0].icon;
    const weatherIcon = document.getElementById("weatherIcon");

    weatherIcon.src =
        `https://openweathermap.org/img/wn/${iconCode}@2x.png`;

    weatherIcon.alt = data.weather[0].description;
}

// Display Five-Day Forecast
function displayForecast(data) {
    const forecastContainer =
        document.getElementById("forecastContainer");

    forecastContainer.innerHTML = "";

    // Group forecast data by date
    const dailyForecasts = {};

    data.list.forEach(item => {
        const date = item.dt_txt.split(" ")[0];

        if (!dailyForecasts[date]) {
            dailyForecasts[date] = [];
        }

        dailyForecasts[date].push(item);
    });

    // Select one forecast close to midday for each day
    const days = Object.values(dailyForecasts)
        .map(day => {
            return day.reduce((closest, item) => {
                const hour = Number(
                    item.dt_txt.split(" ")[1].slice(0, 2)
                );

                const closestHour = Number(
                    closest.dt_txt.split(" ")[1].slice(0, 2)
                );

                return Math.abs(hour - 12) <
                    Math.abs(closestHour - 12)
                    ? item
                    : closest;
            });
        })
        .slice(0, 5);

    days.forEach(day => {
        const date = new Date(day.dt_txt.replace(" ", "T"));

        const dayName = date.toLocaleDateString("en-US", {
            weekday: "short"
        });

        const iconCode = day.weather[0].icon;

        const card = document.createElement("div");
        card.className = "forecast-card";

        card.innerHTML = `
            <h3>${dayName}</h3>

            <img
                src="https://openweathermap.org/img/wn/${iconCode}@2x.png"
                alt="${day.weather[0].description}"
            >

            <p>${Math.round(day.main.temp)}°C</p>

            <p>${day.weather[0].main}</p>
        `;

        forecastContainer.appendChild(card);
    });
}

// Update Background Based on Weather
function updateBackground(data) {
    const weatherCondition = data.weather[0].main.toLowerCase();

    const currentTime = data.dt;
    const sunrise = data.sys.sunrise;
    const sunset = data.sys.sunset;

    const isNight = currentTime < sunrise || currentTime > sunset;

    let theme = "default";

    if (isNight) {
        theme = "night";
    } else if (
        weatherCondition.includes("rain") ||
        weatherCondition.includes("drizzle") ||
        weatherCondition.includes("thunderstorm")
    ) {
        theme = "rain";
    } else if (weatherCondition.includes("cloud")) {
        theme = "clouds";
    } else if (weatherCondition.includes("clear")) {
        theme = "clear";
    }

    document.body.dataset.weather = theme;
}

// Show Loading Indicator
function showLoading() {
    loading.classList.remove("hidden");
    errorMessage.classList.add("hidden");
    weatherContent.classList.add("hidden");
}

// Show Error Message
function showError(message) {
    errorMessage.textContent = message;
    errorMessage.classList.remove("hidden");
    loading.classList.add("hidden");
}

// City Local Clock
let clockInterval;

function updateLocalClock(timezoneOffset) {
    clearInterval(clockInterval);

    function updateClock() {
        const cityTime = new Date(
            Date.now() + timezoneOffset * 1000
        );

        const time = cityTime.toLocaleTimeString("en-GB", {
            timeZone: "UTC",
            hour: "2-digit",
            minute: "2-digit",
            second: "2-digit"
        });

        const date = cityTime.toLocaleDateString("en-US", {
            timeZone: "UTC",
            weekday: "long",
            day: "numeric",
            month: "long",
            year: "numeric"
        });

        document.getElementById("localTime").textContent = time;
        document.getElementById("localDate").textContent = date;
    }

    updateClock();
    clockInterval = setInterval(updateClock, 1000);
}
