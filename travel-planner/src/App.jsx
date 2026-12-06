import { useState, useEffect } from 'react'
import heroImg from './hero.jpg'

const WEATHER_KEY = import.meta.env.VITE_WEATHER_KEY
const GEO_KEY = import.meta.env.VITE_GEO_KEY

function App() {
  const [city, setCity] = useState('')
  const [weather, setWeather] = useState(null)
  const [forecast, setForecast] = useState([])
  const [places, setPlaces] = useState([])
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const [savedTrips, setSavedTrips] = useState(() => {
    const data = localStorage.getItem('savedTrips')
    return data ? JSON.parse(data) : []
  })

  useEffect(() => {
    localStorage.setItem('savedTrips', JSON.stringify(savedTrips))
  }, [savedTrips])

  const fetchForecast = async (lat, lon) => {
    const url = `https://api.openweathermap.org/data/2.5/forecast?lat=${lat}&lon=${lon}&units=metric&appid=${WEATHER_KEY}`
    const res = await fetch(url)
    const data = await res.json()

    const days = data.list
      .filter((item) => item.dt_txt.includes('12:00:00'))
      .slice(0, 5)
      .map((item) => ({
        date: new Date(item.dt * 1000).toLocaleDateString('en-US', {
          weekday: 'short',
          month: 'short',
          day: 'numeric',
        }),
        temp: Math.round(item.main.temp),
        description: item.weather[0].description,
        icon: item.weather[0].icon,
      }))

    setForecast(days)
  }

  const fetchPlaces = async (lat, lon) => {
    const url = `https://api.geoapify.com/v2/places?categories=tourism.sights&filter=circle:${lon},${lat},15000&limit=40&apiKey=${GEO_KEY}`
    const res = await fetch(url)
    const data = await res.json()

    const isFamous = (p) =>
      Boolean(
        p.wiki_and_media ||
          p.datasource?.raw?.wikidata ||
          p.datasource?.raw?.wikipedia
      )

    const list = data.features
      .filter((f) => f.properties.name)
      .sort((a, b) => isFamous(b.properties) - isFamous(a.properties))
      .slice(0, 8)
      .map((f) => ({
        id: f.properties.place_id,
        name: f.properties.name,
        category: f.properties.categories[0].split('.').pop(),
      }))

    setPlaces(list)
  }

  const searchCity = async () => {
    if (!city.trim()) {
      setError('Please enter a city name.')
      return
    }

    setLoading(true)
    setError('')
    setWeather(null)
    setForecast([])
    setPlaces([])

    try {
      const url = `https://api.openweathermap.org/data/2.5/weather?q=${encodeURIComponent(
        city
      )}&units=metric&appid=${WEATHER_KEY}`
      const res = await fetch(url)
      const data = await res.json()

      if (!res.ok) {
        setError(data.message || 'Something went wrong.')
      } else {
        setWeather({
          name: data.name,
          temp: Math.round(data.main.temp),
          description: data.weather[0].description,
          humidity: data.main.humidity,
          wind: data.wind.speed,
        })
        await Promise.all([
          fetchForecast(data.coord.lat, data.coord.lon),
          fetchPlaces(data.coord.lat, data.coord.lon),
        ])
      }
    } catch (err) {
      setError('Network error. Please try again.')
    }

    setLoading(false)
  }

  const savePlace = (place) => {
    const alreadySaved = savedTrips.some((trip) => trip.id === place.id)
    if (!alreadySaved) {
      setSavedTrips([...savedTrips, place])
    }
  }

  const removePlace = (id) => {
    setSavedTrips(savedTrips.filter((trip) => trip.id !== id))
  }

  return (
    <div>
      <div className="bg-image" style={{ backgroundImage: `url(${heroImg})` }} />

      <div className="hero-text">
        <h1>Plan your next trip with confidence.</h1>
        <p>
          Check live weather, explore top attractions and save your
          favourite places, all in one place. Wander often, wonder
          always. A new horizon is the best way to refresh your mind.
        </p>
      </div>

      <div className="search-bar">
        <input
          type="text"
          placeholder="Enter city name"
          value={city}
          onChange={(e) => setCity(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && searchCity()}
        />
        <button onClick={searchCity}>Search</button>
      </div>

      {loading && <p className="message">Loading...</p>}
      {error && <p className="message error">{error}</p>}

      {weather && (
        <div className="card">
          <h2>{weather.name}</h2>
          <div className="weather-grid">
            <div className="stat">
              <span className="stat-value">{weather.temp}°C</span>
              <span className="stat-label">Temperature</span>
            </div>
            <div className="stat">
              <span className="stat-value">{weather.description}</span>
              <span className="stat-label">Condition</span>
            </div>
            <div className="stat">
              <span className="stat-value">{weather.humidity}%</span>
              <span className="stat-label">Humidity</span>
            </div>
            <div className="stat">
              <span className="stat-value">{weather.wind} m/s</span>
              <span className="stat-label">Wind</span>
            </div>
          </div>
        </div>
      )}

      {forecast.length > 0 && (
        <div className="card">
          <h2>5-Day Forecast</h2>
          <div className="forecast-grid">
            {forecast.map((day) => (
              <div className="forecast-day" key={day.date}>
                <span className="forecast-date">{day.date}</span>
                <img
                  src={`https://openweathermap.org/img/wn/${day.icon}@2x.png`}
                  alt={day.description}
                />
                <span className="forecast-temp">{day.temp}°C</span>
                <span className="forecast-desc">{day.description}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {weather && (
        <div className="card">
          <h2>Places to Visit</h2>
          {places.length === 0 ? (
            <p>No places found.</p>
          ) : (
            <ul>
              {places.map((place) => (
                <li key={place.id}>
                  <span>
                    {place.name} <span className="tag">{place.category}</span>
                  </span>
                  <button onClick={() => savePlace(place)}>Save</button>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}

      <div className="card">
        <h2>Saved Trips</h2>
        {savedTrips.length === 0 ? (
          <p>No saved trips yet.</p>
        ) : (
          <ul>
            {savedTrips.map((trip) => (
              <li key={trip.id}>
                <span>
                  {trip.name} <span className="tag">{trip.category}</span>
                </span>
                <button className="danger" onClick={() => removePlace(trip.id)}>
                  Remove
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  )
}

export default App