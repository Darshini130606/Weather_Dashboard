/* ==========================================================
   WeatherSphere - Premium Weather Dashboard
   Part 1 - Setup & Utilities
========================================================== */

/* ==========================================================
   API CONFIGURATION
========================================================== */

// Replace this with your own OpenWeatherMap API Key
const API_KEY = "faf7f8e090b98862e144dd8d877a745c";

const CURRENT_WEATHER_API =
    "https://api.openweathermap.org/data/2.5/weather";

const FORECAST_API =
    "https://api.openweathermap.org/data/2.5/forecast";

/* ==========================================================
   DOM ELEMENTS
========================================================== */

const cityInput = document.getElementById("cityInput");
const searchBtn = document.getElementById("searchBtn");
const locationBtn = document.getElementById("locationBtn");
const themeBtn = document.getElementById("themeBtn");

const loader = document.getElementById("loader");
const errorBox = document.getElementById("errorBox");
const errorText = document.getElementById("errorText");
const weatherCard = document.getElementById("weatherCard");

const cityName = document.getElementById("cityName");
const country = document.getElementById("country");
const temperature = document.getElementById("temperature");
const weatherDescription = document.getElementById("weatherDescription");
const weatherIcon = document.getElementById("weatherIcon");

const feelsLike = document.getElementById("feelsLike");
const humidity = document.getElementById("humidity");
const windSpeed = document.getElementById("windSpeed");
const pressure = document.getElementById("pressure");

const visibility = document.getElementById("visibility");
const sunrise = document.getElementById("sunrise");
const sunset = document.getElementById("sunset");

const currentDate = document.getElementById("currentDate");
const currentTime = document.getElementById("currentTime");

const hourlyForecast = document.getElementById("hourlyForecast");
const forecastCards = document.getElementById("forecastCards");

const recentSearches = document.getElementById("recentSearches");
const favoriteCities = document.getElementById("favoriteCities");

/* ==========================================================
   DEFAULT CITIES
========================================================== */

const defaultFavorites = [
    "Chennai",
    "Bengaluru",
    "Mumbai",
    "Delhi",
    "London",
    "New York",
    "Tokyo"
];

/* ==========================================================
   EVENT LISTENERS
========================================================== */

searchBtn.addEventListener("click", () => {

    searchCity();

});

cityInput.addEventListener("keydown", (event) => {

    if (event.key === "Enter") {

        searchCity();

    }

});

locationBtn.addEventListener("click", () => {

    getCurrentLocation();

});

themeBtn.addEventListener("click", toggleTheme);

/* ==========================================================
   SEARCH CITY
========================================================== */

function searchCity() {

    const city = cityInput.value.trim();

    if (city === "") {

        showError("Please enter a city name.");

        return;

    }

    getWeather(city);

}

/* ==========================================================
   LOADING
========================================================== */

function showLoader() {

    loader.classList.remove("hidden");

    weatherCard.classList.add("hidden");

    errorBox.classList.add("hidden");

}

function hideLoader() {

    loader.classList.add("hidden");

}

/* ==========================================================
   ERROR
========================================================== */

function showError(message) {

    hideLoader();

    weatherCard.classList.add("hidden");

    errorBox.classList.remove("hidden");

    errorText.textContent = message;

}

/* ==========================================================
   SHOW WEATHER
========================================================== */

function showWeatherCard() {

    weatherCard.classList.remove("hidden");

    errorBox.classList.add("hidden");

}

/* ==========================================================
   DATE & TIME
========================================================== */

function updateClock() {

    const now = new Date();

    currentDate.textContent =
        now.toLocaleDateString(undefined, {

            weekday: "long",

            day: "numeric",

            month: "long",

            year: "numeric"

        });

    currentTime.textContent =
        now.toLocaleTimeString([], {

            hour: "2-digit",

            minute: "2-digit"

        });

}

setInterval(updateClock, 1000);

updateClock();

/* ==========================================================
   FORMAT UNIX TIME
========================================================== */

function formatTime(unixTime) {

    const date = new Date(unixTime * 1000);

    return date.toLocaleTimeString([], {

        hour: "2-digit",

        minute: "2-digit"

    });

}

/* ==========================================================
   SAVE RECENT SEARCH
========================================================== */

function saveRecent(city) {

    let cities =
        JSON.parse(localStorage.getItem("recentCities")) || [];

    cities = cities.filter(item => item !== city);

    cities.unshift(city);

    cities = cities.slice(0, 6);

    localStorage.setItem(
        "recentCities",
        JSON.stringify(cities)
    );

    loadRecent();

}

/* ==========================================================
   LOAD RECENT SEARCHES
========================================================== */

function loadRecent() {

    recentSearches.innerHTML = "";

    const cities =
        JSON.parse(localStorage.getItem("recentCities")) || [];

    cities.forEach(city => {

        const item =
            document.createElement("div");

        item.className = "recent-item";

        item.textContent = city;

        item.onclick = () => {

            cityInput.value = city;

            getWeather(city);

        };

        recentSearches.appendChild(item);

    });

}

/* ==========================================================
   LOAD FAVORITES
========================================================== */

function loadFavorites() {

    favoriteCities.innerHTML = "";

    defaultFavorites.forEach(city => {

        const chip =
            document.createElement("div");

        chip.className = "favorite-city";

        chip.textContent = city;

        chip.onclick = () => {

            cityInput.value = city;

            getWeather(city);

        };

        favoriteCities.appendChild(chip);

    });

}

/* ==========================================================
   THEME
========================================================== */

function toggleTheme() {

    document.body.classList.toggle("dark");

    localStorage.setItem(
        "theme",

        document.body.classList.contains("dark")
            ? "dark"
            : "light"
    );

}

function loadTheme() {

    const theme =
        localStorage.getItem("theme");

    if (theme === "dark") {

        document.body.classList.add("dark");

    }

}

/* ==========================================================
   WEATHER ICON
========================================================== */

function getIcon(iconCode) {

    return `https://openweathermap.org/img/wn/${iconCode}@4x.png`;

}

/* ==========================================================
   INITIALIZE
========================================================== */

loadTheme();

loadRecent();

loadFavorites();

// Default city on page load
getWeather("Chennai");
/* ==========================================================
   WeatherSphere - Premium Weather Dashboard
   Part 2 - Fetch Weather & Update UI
========================================================== */

/* ==========================================================
   FETCH CURRENT WEATHER
========================================================== */

async function getWeather(city) {

    showLoader();

    try {

        const response = await fetch(
            `${CURRENT_WEATHER_API}?q=${encodeURIComponent(city)}&appid=${API_KEY}&units=metric`
        );

        if (!response.ok) {

            if (response.status === 404) {
                throw new Error("City not found.");
            }

            throw new Error("Unable to fetch weather data.");

        }

        const data = await response.json();

        updateCurrentWeather(data);

        saveRecent(city);

        await getForecast(city);

        hideLoader();

        showWeatherCard();

    }

    catch (error) {

        console.error(error);

        showError(error.message);

    }

}

/* ==========================================================
   UPDATE CURRENT WEATHER
========================================================== */

function updateCurrentWeather(data) {

    cityName.textContent = data.name;

    country.textContent = data.sys.country;

    temperature.textContent =
        `${Math.round(data.main.temp)}°C`;

    weatherDescription.textContent =
        data.weather[0].description;

    weatherIcon.src =
        getIcon(data.weather[0].icon);

    feelsLike.textContent =
        `${Math.round(data.main.feels_like)}°C`;

    humidity.textContent =
        `${data.main.humidity}%`;

    windSpeed.textContent =
        `${Math.round(data.wind.speed * 3.6)} km/h`;

    pressure.textContent =
        `${data.main.pressure} hPa`;

    visibility.textContent =
        `${(data.visibility / 1000).toFixed(1)} km`;

    sunrise.textContent =
        formatTime(data.sys.sunrise);

    sunset.textContent =
        formatTime(data.sys.sunset);

    // Duplicate cards

    const humidityCard =
        document.getElementById("humidityCard");

    if (humidityCard) {

        humidityCard.textContent =
            `${data.main.humidity}%`;

    }

    const pressureCard =
        document.getElementById("pressureCard");

    if (pressureCard) {

        pressureCard.textContent =
            `${data.main.pressure} hPa`;

    }

    const windCard =
        document.getElementById("windCard");

    if (windCard) {

        windCard.textContent =
            `${Math.round(data.wind.speed * 3.6)} km/h`;

    }

    // Dynamic Background

    updateBackground(data.weather[0].main);

}

/* ==========================================================
   CHANGE BACKGROUND BASED ON WEATHER
========================================================== */

function updateBackground(weatherType) {

    const gradient =
        document.querySelector(".gradient");

    switch (weatherType.toLowerCase()) {

        case "clear":

            gradient.style.background =
                "linear-gradient(-45deg,#4facfe,#00f2fe,#43e97b,#38f9d7)";
            break;

        case "clouds":

            gradient.style.background =
                "linear-gradient(-45deg,#bdc3c7,#2c3e50,#7f8c8d,#95a5a6)";
            break;

        case "rain":

            gradient.style.background =
                "linear-gradient(-45deg,#4b79a1,#283e51,#1f4037,#99f2c8)";
            break;

        case "snow":

            gradient.style.background =
                "linear-gradient(-45deg,#e6dada,#274046,#d3cce3,#e9e4f0)";
            break;

        case "thunderstorm":

            gradient.style.background =
                "linear-gradient(-45deg,#141E30,#243B55,#232526,#414345)";
            break;

        default:

            gradient.style.background =
                "linear-gradient(-45deg,#4facfe,#00f2fe,#4F46E5,#7C3AED)";

    }

}

/* ==========================================================
   FETCH BY COORDINATES
========================================================== */

async function getWeatherByCoordinates(lat, lon) {

    showLoader();

    try {

        const response = await fetch(
            `${CURRENT_WEATHER_API}?lat=${lat}&lon=${lon}&appid=${API_KEY}&units=metric`
        );

        if (!response.ok) {

            throw new Error("Unable to fetch location weather.");

        }

        const data = await response.json();

        updateCurrentWeather(data);

        saveRecent(data.name);

        await getForecast(data.name);

        hideLoader();

        showWeatherCard();

    }

    catch (error) {

        console.error(error);

        showError(error.message);

    }

}

/* ==========================================================
   GEOLOCATION
========================================================== */

function getCurrentLocation() {

    if (!navigator.geolocation) {

        showError("Geolocation is not supported.");

        return;

    }

    navigator.geolocation.getCurrentPosition(

        (position) => {

            getWeatherByCoordinates(

                position.coords.latitude,

                position.coords.longitude

            );

        },

        () => {

            showError("Unable to access your location.");

        }

    );

}
/* ==========================================================
   WeatherSphere - Premium Weather Dashboard
   Part 3 - Forecast (Hourly + 5 Days)
========================================================== */

/* ==========================================================
   FETCH FORECAST
========================================================== */

async function getForecast(city) {

    try {

        const response = await fetch(
            `${FORECAST_API}?q=${encodeURIComponent(city)}&appid=${API_KEY}&units=metric`
        );

        if (!response.ok) {

            throw new Error("Unable to load forecast.");

        }

        const data = await response.json();

        displayHourlyForecast(data.list);

        displayFiveDayForecast(data.list);

    }

    catch (error) {

        console.error(error);

    }

}

/* ==========================================================
   DISPLAY HOURLY FORECAST
========================================================== */

function displayHourlyForecast(list) {

    hourlyForecast.innerHTML = "";

    const nextEight = list.slice(0, 8);

    nextEight.forEach(item => {

        const card = document.createElement("div");

        card.className = "hour-card";

        const time = new Date(item.dt * 1000)
            .toLocaleTimeString([], {

                hour: "2-digit",

                minute: "2-digit"

            });

        card.innerHTML = `

            <h4>${time}</h4>

            <img src="${getIcon(item.weather[0].icon)}">

            <h3>${Math.round(item.main.temp)}°C</h3>

            <p>${item.weather[0].main}</p>

        `;

        hourlyForecast.appendChild(card);

    });

}

/* ==========================================================
   DISPLAY FIVE DAY FORECAST
========================================================== */

function displayFiveDayForecast(list) {

    forecastCards.innerHTML = "";

    const days = {};

    list.forEach(item => {

        const date = item.dt_txt.split(" ")[0];

        if (!days[date]) {

            days[date] = item;

        }

    });

    Object.values(days)

        .slice(0, 5)

        .forEach(day => {

            const card = document.createElement("div");

            card.className = "forecast-card";

            const dayName = new Date(day.dt * 1000)
                .toLocaleDateString([], {

                    weekday: "short"

                });

            card.innerHTML = `

                <h3>${dayName}</h3>

                <img src="${getIcon(day.weather[0].icon)}">

                <h2>${Math.round(day.main.temp)}°C</h2>

                <p>${day.weather[0].description}</p>

            `;

            forecastCards.appendChild(card);

        });

}

/* ==========================================================
   CLEAR FORECAST
========================================================== */

function clearForecast() {

    hourlyForecast.innerHTML = "";

    forecastCards.innerHTML = "";

}

/* ==========================================================
   WEATHER EMOJI HELPER
========================================================== */

function getWeatherEmoji(type) {

    switch(type.toLowerCase()) {

        case "clear":
            return "☀️";

        case "clouds":
            return "☁️";

        case "rain":
            return "🌧️";

        case "snow":
            return "❄️";

        case "thunderstorm":
            return "⛈️";

        case "drizzle":
            return "🌦️";

        case "mist":
        case "fog":
        case "haze":
            return "🌫️";

        default:
            return "🌤️";

    }

}

/* ==========================================================
   UPDATE PAGE TITLE
========================================================== */

function updatePageTitle(city, temp) {

    document.title = `${city} • ${Math.round(temp)}°C | WeatherSphere`;

}

/* ==========================================================
   UPDATE WEATHER HEADER
========================================================== */

function updateHeader(data) {

    updatePageTitle(

        data.name,

        data.main.temp

    );

}

/* ==========================================================
   SMALL ANIMATION
========================================================== */

function animateCards() {

    const cards = document.querySelectorAll(

        ".hour-card, .forecast-card"

    );

    cards.forEach((card, index) => {

        card.style.opacity = "0";

        card.style.transform = "translateY(25px)";

        setTimeout(() => {

            card.style.transition = ".5s";

            card.style.opacity = "1";

            card.style.transform = "translateY(0)";

        }, index * 80);

    });

}
/* ==========================================================
   WeatherSphere - Premium Weather Dashboard
   Part 4 - Final Features
========================================================== */

/* ==========================================================
   FAVORITES (LOCAL STORAGE)
========================================================== */

function getStoredFavorites() {

    return JSON.parse(localStorage.getItem("favorites")) || [];

}

function saveFavorites(favorites) {

    localStorage.setItem(
        "favorites",
        JSON.stringify(favorites)
    );

}

function addFavorite(city) {

    let favorites = getStoredFavorites();

    if (!favorites.includes(city)) {

        favorites.push(city);

        saveFavorites(favorites);

        renderFavorites();

    }

}

function removeFavorite(city) {

    let favorites = getStoredFavorites();

    favorites = favorites.filter(item => item !== city);

    saveFavorites(favorites);

    renderFavorites();

}

function renderFavorites() {

    favoriteCities.innerHTML = "";

    const favorites = getStoredFavorites();

    if (favorites.length === 0) {

        favoriteCities.innerHTML =
            "<p>No favorite cities added.</p>";

        return;

    }

    favorites.forEach(city => {

        const chip = document.createElement("div");

        chip.className = "favorite-city";

        chip.innerHTML = `
            ${city}
            <span style="margin-left:10px;cursor:pointer;">❌</span>
        `;

        chip.onclick = () => {

            cityInput.value = city;

            getWeather(city);

        };

        chip.querySelector("span").onclick = (e) => {

            e.stopPropagation();

            removeFavorite(city);

        };

        favoriteCities.appendChild(chip);

    });

}

/* ==========================================================
   ADD CURRENT CITY TO FAVORITES
========================================================== */

function addCurrentCityToFavorites() {

    if (cityName.textContent.trim() !== "") {

        addFavorite(cityName.textContent.trim());

    }

}

/* ==========================================================
   AUTO REFRESH WEATHER
========================================================== */

setInterval(() => {

    const city = cityName.textContent.trim();

    if (city !== "") {

        getWeather(city);

    }

}, 600000); // 10 minutes

/* ==========================================================
   RETRY FUNCTION
========================================================== */

async function retryWeather(city, retries = 3) {

    while (retries > 0) {

        try {

            await getWeather(city);

            return;

        }

        catch (error) {

            retries--;

        }

    }

}

/* ==========================================================
   KEYBOARD SHORTCUTS
========================================================== */

document.addEventListener("keydown", (event) => {

    // Ctrl + L -> Location

    if (event.ctrlKey && event.key === "l") {

        event.preventDefault();

        getCurrentLocation();

    }

    // Ctrl + F -> Favorite

    if (event.ctrlKey && event.key === "f") {

        event.preventDefault();

        addCurrentCityToFavorites();

    }

});

/* ==========================================================
   NETWORK STATUS
========================================================== */

window.addEventListener("offline", () => {

    showError("No Internet Connection");

});

window.addEventListener("online", () => {

    if (cityName.textContent.trim() !== "") {

        getWeather(cityName.textContent.trim());

    }

});

/* ==========================================================
   CLICK ANIMATION
========================================================== */

document.querySelectorAll("button").forEach(button => {

    button.addEventListener("click", () => {

        button.style.transform = "scale(.95)";

        setTimeout(() => {

            button.style.transform = "";

        }, 150);

    });

});

/* ==========================================================
   SAVE LAST CITY
========================================================== */

function saveLastCity(city) {

    localStorage.setItem(

        "lastCity",

        city

    );

}

function loadLastCity() {

    const city = localStorage.getItem("lastCity");

    if (city) {

        cityInput.value = city;

        getWeather(city);

    }

}

/* ==========================================================
   MODIFY getWeather()
========================================================== */

// After updateCurrentWeather(data)
// add:

// saveLastCity(city);

/* ==========================================================
   INITIALIZE APP
========================================================== */

document.addEventListener("DOMContentLoaded", () => {

    loadTheme();

    loadRecent();

    renderFavorites();

    updateClock();

    loadLastCity();

    if (!localStorage.getItem("lastCity")) {

        getWeather("Chennai");

    }

});

/* ==========================================================
   WEATHERSPHERE
========================================================== */

console.log(
"%cWeatherSphere Premium Dashboard Loaded",
"color:#4F8CFF;font-size:18px;font-weight:bold;"
);