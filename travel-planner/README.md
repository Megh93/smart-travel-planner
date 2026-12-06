# Smart Travel Planner

A responsive React web app that shows live weather, a 5-day forecast and top tourist attractions for any city, with a save-trip feature using localStorage.

**Live Demo:** https://smart-travel-planner-tau-ten.vercel.app

## Features

- Search any city worldwide
- Live weather: temperature, condition, humidity, wind speed
- 5-day weather forecast with icons
- Top tourist attractions, with well-known places listed first
- Save and remove favourite places (persisted with localStorage)
- Loading and error handling for invalid cities and network issues
- Responsive design with a full-screen background and glassmorphism cards

## Tech Stack

- React (Hooks: useState, useEffect)
- Vite
- OpenWeatherMap API (current weather and forecast)
- Geoapify Places API (tourist attractions)
- CSS3 (Flexbox, Grid, media queries)
- Deployed on Vercel

## Run Locally

1. Clone the repository

   git clone https://github.com/Megh93/smart-travel-planner.git
   cd smart-travel-planner

2. Install dependencies

   npm install

3. Create a `.env` file in the project root

   VITE_WEATHER_KEY=your_openweathermap_key
   VITE_GEO_KEY=your_geoapify_key

4. Start the dev server

   npm run dev

## What I Learned

- Fetching and combining data from multiple REST APIs
- Managing state and side effects with React Hooks
- Persisting data in the browser with localStorage
- Keeping API keys out of source control with environment variables
- Deploying a Vite app to Vercel

## Author

Megh93