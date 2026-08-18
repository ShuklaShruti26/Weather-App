const searchBtn = document.getElementById("searchBtn");

const locationBtn = document.getElementById("locationBtn");

const cityInput = document.getElementById("cityInput");

const cityName = document.getElementById("cityName");

const temperature = document.getElementById("temperature");

const condition = document.getElementById("condition");

const humidity = document.getElementById("humidity");

const wind = document.getElementById("wind");

const feelsLike = document.getElementById("feelsLike");

const weatherIcon = document.getElementById("weatherIcon");

const loading = document.getElementById("loading");

const error = document.getElementById("error");


// Search button

searchBtn.addEventListener("click", function () {

    const city = cityInput.value.trim();

    if (city === "") {

        error.textContent = "Please enter a city name.";

        return;
    }

    getCityCoordinates(city);
});


// Press Enter to search

cityInput.addEventListener("keypress", function (event) {

    if (event.key === "Enter") {

        searchBtn.click();
    }
});


// Get city coordinates

async function getCityCoordinates(city) {

    try {

        showLoading();

        const url =
            `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=1&language=en&format=json`;

        const response = await fetch(url);

        const data = await response.json();


        if (!data.results) {

            throw new Error("City not found.");
        }


        const location = data.results[0];


        getWeather(
            location.latitude,
            location.longitude,
            location.name
        );

    }

    catch (err) {

        hideLoading();

        error.textContent =
            "Unable to find the city. Please try again.";

    }
}


// Get weather data

async function getWeather(latitude, longitude, name) {

    try {

        showLoading();

        const url =
            `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current=temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,wind_speed_10m&timezone=auto`;

        const response = await fetch(url);

        const data = await response.json();


        const current = data.current;


        // Display city

        cityName.textContent = name;


        // Temperature

        temperature.textContent =
            Math.round(current.temperature_2m);


        // Humidity

        humidity.textContent =
            current.relative_humidity_2m + "%";


        // Wind

        wind.textContent =
            current.wind_speed_10m + " km/h";


        // Feels like

        feelsLike.textContent =
            Math.round(current.apparent_temperature) + "°C";


        // Weather condition

        const weather = getWeatherCondition(
            current.weather_code
        );


        condition.textContent = weather.text;

        weatherIcon.textContent = weather.icon;


        hideLoading();

    }

    catch (err) {

        hideLoading();

        error.textContent =
            "Unable to fetch weather data.";

    }
}


// Convert weather code into condition

function getWeatherCondition(code) {

    if (code === 0) {

        return {
            text: "Clear Sky",
            icon: "☀️"
        };

    }

    if (code >= 1 && code <= 3) {

        return {
            text: "Partly Cloudy",
            icon: "🌤️"
        };

    }

    if (code >= 45 && code <= 48) {

        return {
            text: "Foggy",
            icon: "🌫️"
        };

    }

    if (code >= 51 && code <= 67) {

        return {
            text: "Rainy",
            icon: "🌧️"
        };

    }

    if (code >= 71 && code <= 77) {

        return {
            text: "Snowy",
            icon: "❄️"
        };

    }

    if (code >= 80 && code <= 82) {

        return {
            text: "Rain Showers",
            icon: "🌦️"
        };

    }

    if (code >= 95) {

        return {
            text: "Thunderstorm",
            icon: "⛈️"
        };

    }

    return {
        text: "Unknown",
        icon: "🌍"
    };
}


// Use user's location

locationBtn.addEventListener("click", function () {

    if (!navigator.geolocation) {

        error.textContent =
            "Geolocation is not supported by your browser.";

        return;
    }


    showLoading();


    navigator.geolocation.getCurrentPosition(

        function (position) {

            const latitude =
                position.coords.latitude;

            const longitude =
                position.coords.longitude;


            getLocationName(
                latitude,
                longitude
            );
        },

        function () {

            hideLoading();

            error.textContent =
                "Please allow location access.";
        }

    );

});


// Get location name from coordinates

async function getLocationName(latitude, longitude) {

    try {

        const url =
            `https://geocoding-api.open-meteo.com/v1/reverse?latitude=${latitude}&longitude=${longitude}&count=1&language=en&format=json`;

        const response = await fetch(url);

        const data = await response.json();


        let name = "Your Location";


        if (data.results && data.results.length > 0) {

            name = data.results[0].name;
        }


        getWeather(
            latitude,
            longitude,
            name
        );

    }

    catch (err) {

        getWeather(
            latitude,
            longitude,
            "Your Location"
        );
    }
}


// Loading functions

function showLoading() {

    loading.style.display = "block";

    error.textContent = "";
}


function hideLoading() {

    loading.style.display = "none";
}