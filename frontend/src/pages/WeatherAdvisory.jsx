import React, { useState, useEffect } from 'react';
import { weatherAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import {
  INDIAN_STATES,
  getDistrictsForState,
  resolveStateName,
  resolveDistrictForState,
} from '../data/indiaLocations';
import {
  CloudSun,
  Droplets,
  Wind,
  AlertTriangle,
  Sun,
  CloudRain,
  CloudLightning,
  MapPin,
  Calendar,
  Search,
  ShieldAlert,
  Clock,
  Compass
} from 'lucide-react';

const WeatherAdvisory = () => {
  const { user } = useAuth();
  const profile = user?.farmer_profile;

  const initialState = resolveStateName(profile?.state || 'Maharashtra');
  const [selectedState, setSelectedState] = useState(initialState);
  const [selectedDistrict, setSelectedDistrict] = useState(
    resolveDistrictForState(initialState, profile?.district || 'Pune')
  );
  const [weatherData, setWeatherData] = useState(null);
  const [advisories, setAdvisories] = useState([]);
  const [loading, setLoading] = useState(true);

  const availableDistricts = getDistrictsForState(selectedState);

  useEffect(() => {
    if (profile?.state) {
      const nextState = resolveStateName(profile.state);
      setSelectedState(nextState);
      setSelectedDistrict(resolveDistrictForState(nextState, profile.district));
    }
  }, [profile?.state, profile?.district]);

  const handleStateChange = (newState) => {
    setSelectedState(newState);
    setSelectedDistrict(resolveDistrictForState(newState, ''));
  };

  const fetchWeather = async () => {
    setLoading(true);
    try {
      const [wRes, aRes] = await Promise.all([
        weatherAPI.getForecast({ district: selectedDistrict, state: selectedState }),
        weatherAPI.getAdvisories({ state: selectedState, district: selectedDistrict })
      ]);
      setWeatherData(wRes.data);
      setAdvisories(aRes.data?.results || aRes.data || []);
    } catch (err) {
      console.error("Failed to load weather data:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchWeather();
  }, [selectedState]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    fetchWeather();
  };

  const getWeatherIcon = (iconName) => {
    switch (iconName) {
      case 'Sun': return <Sun size={32} color="#F59E0B" />;
      case 'CloudSun': return <CloudSun size={32} color="#D97706" />;
      case 'CloudRain': return <CloudRain size={32} color="#0284C7" />;
      case 'CloudLightning': return <CloudLightning size={32} color="#7C3AED" />;
      default: return <CloudSun size={32} color="#F59E0B" />;
    }
  };

  return (
    <div className="container" style={{ padding: '3.5rem 1.5rem 5rem' }}>
      {/* Header & Location Selector */}
      <div style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'flex-start',
        flexWrap: 'wrap',
        gap: '1.5rem',
        marginBottom: '2.5rem'
      }}>
        <div>
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', backgroundColor: 'var(--forest-light)', color: 'var(--forest-green)', padding: '0.25rem 0.75rem', borderRadius: 'var(--radius-full)', fontSize: '0.75rem', fontWeight: 700, marginBottom: '0.5rem', textTransform: 'uppercase' }}>
            <CloudSun size={15} /> Agro-Meteorological Advisory
          </div>
          <h1 style={{ fontSize: '2.4rem', margin: 0 }}>Weather & Agricultural Alerts</h1>
          <p style={{ color: 'var(--earth-muted)', fontSize: '0.95rem', marginTop: '0.35rem' }}>
            5-day precision forecast paired with crop protection and irrigation timing directives.
          </p>
        </div>

        {/* Location Selector Form */}
        <form onSubmit={handleSearchSubmit} style={{ display: 'flex', gap: '0.6rem', alignItems: 'center', flexWrap: 'wrap', width: '100%', maxWidth: '560px' }}>
          <select
            value={selectedState}
            onChange={(e) => handleStateChange(e.target.value)}
            className="form-select"
            style={{ flex: '1 1 170px', minWidth: '150px' }}
          >
            {INDIAN_STATES.map((st) => (
              <option key={st} value={st}>{st}</option>
            ))}
          </select>

          {availableDistricts.length > 0 ? (
            <select
              value={selectedDistrict}
              onChange={(e) => setSelectedDistrict(e.target.value)}
              className="form-select"
              style={{ flex: '1 1 160px', minWidth: '150px' }}
            >
              {availableDistricts.map((dist) => (
                <option key={dist} value={dist}>{dist}</option>
              ))}
            </select>
          ) : (
            <input
              type="text"
              placeholder="Enter district name..."
              value={selectedDistrict}
              onChange={(e) => setSelectedDistrict(e.target.value)}
              className="form-input"
              style={{ flex: '1 1 160px', minWidth: '150px' }}
            />
          )}

          <button type="submit" className="btn btn-primary" style={{ padding: '0.7rem 1.25rem' }}>
            <Search size={16} /> Update
          </button>
        </form>
      </div>

      {loading ? (
        <div style={{ textAlign: 'center', padding: '5rem 0' }}>
          <div style={{
            width: '40px',
            height: '40px',
            border: '3px solid var(--border-color)',
            borderTopColor: 'var(--forest-green)',
            borderRadius: '50%',
            animation: 'spin 0.8s linear infinite',
            margin: '0 auto 1rem auto'
          }}></div>
          <p style={{ color: 'var(--earth-muted)' }}>Retrieving agro-weather telemetry...</p>
        </div>
      ) : weatherData && (
        <>
          {/* Current Day Highlights & Agro Advisory */}
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 300px), 1fr))',
            gap: '2rem',
            marginBottom: '3rem'
          }}>
            {/* Current Weather Card */}
            <div className="card" style={{ padding: '2rem', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1.5rem' }}>
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', color: 'var(--forest-green)', fontWeight: 700, fontSize: '0.85rem' }}>
                      <MapPin size={16} /> {weatherData.location?.district}, {weatherData.location?.state}
                    </div>
                    <div style={{ fontSize: '0.8rem', color: 'var(--earth-muted)' }}>
                      Updated: {weatherData.location?.updated_at}
                    </div>
                  </div>
                  <span className="badge badge-primary" style={{ fontSize: '0.8rem' }}>
                    {weatherData.current?.condition}
                  </span>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem', marginBottom: '2rem' }}>
                  <div style={{ width: '70px', height: '70px', borderRadius: '18px', backgroundColor: 'var(--bg-muted)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    {getWeatherIcon(weatherData.current?.icon)}
                  </div>
                  <div>
                    <div style={{ fontSize: '3.2rem', fontWeight: 800, lineHeight: 1, color: 'var(--earth-dark)' }}>
                      {weatherData.current?.temp}°C
                    </div>
                    <div style={{ fontSize: '0.9rem', color: 'var(--earth-muted)', marginTop: '0.25rem' }}>
                      Feels like {weatherData.current?.feels_like}°C
                    </div>
                  </div>
                </div>
              </div>

              {/* Sub-parameters */}
              <div className="metrics-3-col" style={{
                backgroundColor: 'var(--bg-muted)',
                padding: '1.25rem',
                borderRadius: 'var(--radius-lg)',
                textAlign: 'center'
              }}>
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.3rem', fontSize: '0.75rem', color: 'var(--earth-muted)' }}>
                    <Droplets size={14} color="#0284C7" /> Humidity
                  </div>
                  <div style={{ fontSize: '1.25rem', fontWeight: 800, marginTop: '0.25rem' }}>
                    {weatherData.current?.humidity}%
                  </div>
                </div>
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.3rem', fontSize: '0.75rem', color: 'var(--earth-muted)' }}>
                    <CloudRain size={14} color="#0284C7" /> Rain Prob
                  </div>
                  <div style={{ fontSize: '1.25rem', fontWeight: 800, marginTop: '0.25rem' }}>
                    {weatherData.current?.rain_probability}%
                  </div>
                </div>
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.3rem', fontSize: '0.75rem', color: 'var(--earth-muted)' }}>
                    <Wind size={14} color="var(--forest-green)" /> Wind
                  </div>
                  <div style={{ fontSize: '1.25rem', fontWeight: 800, marginTop: '0.25rem' }}>
                    {weatherData.current?.wind_kmh} km/h
                  </div>
                </div>
              </div>
            </div>

            {/* Farm Impact Advisories derived from Weather */}
            <div className="card" style={{ padding: '2rem', display: 'flex', flexDirection: 'column' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1.25rem' }}>
                <Compass size={20} color="var(--forest-green)" />
                <h3 style={{ fontSize: '1.35rem', margin: 0 }}>Farm Action Advisory for Today</h3>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', flex: 1 }}>
                {weatherData.agro_advisories?.map((adv, idx) => {
                  let alertBg = 'var(--bg-muted)';
                  let borderCol = 'var(--border-color)';
                  let badgeCol = 'var(--earth-muted)';

                  if (adv.severity === 'CRITICAL') {
                    alertBg = 'var(--error-bg)';
                    borderCol = '#F87171';
                    badgeCol = 'var(--error)';
                  } else if (adv.severity === 'WARNING') {
                    alertBg = 'var(--warning-bg)';
                    borderCol = '#FCD34D';
                    badgeCol = '#D97706';
                  }

                  return (
                    <div key={idx} style={{
                      backgroundColor: alertBg,
                      border: `1px solid ${borderCol}`,
                      borderRadius: 'var(--radius-md)',
                      padding: '1.1rem'
                    }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.4rem' }}>
                        <span style={{ fontWeight: 800, fontSize: '0.85rem', color: badgeCol }}>
                          {adv.type}
                        </span>
                        <span style={{
                          fontSize: '0.68rem',
                          fontWeight: 800,
                          backgroundColor: badgeCol,
                          color: '#FFF',
                          padding: '0.15rem 0.5rem',
                          borderRadius: '4px',
                          textTransform: 'uppercase'
                        }}>
                          {adv.severity}
                        </span>
                      </div>
                      <div style={{ fontSize: '0.88rem', color: 'var(--earth-dark)', lineHeight: 1.5 }}>
                        {adv.message}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* 5-Day Agricultural Weather Forecast */}
          <div style={{ marginBottom: '3.5rem' }}>
            <h2 style={{ fontSize: '1.75rem', marginBottom: '1.25rem' }}>5-Day Agricultural Weather Outlook</h2>
            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
              gap: '1.25rem'
            }}>
              {weatherData.forecast?.map((day, idx) => (
                <div key={idx} className="card" style={{ padding: '1.5rem', textAlign: 'center', display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                  <div style={{ fontSize: '1rem', fontWeight: 800, color: 'var(--earth-dark)' }}>
                    {idx === 0 ? 'Today' : day.day_name}
                  </div>
                  <div style={{ fontSize: '0.78rem', color: 'var(--earth-muted)' }}>
                    {day.date}
                  </div>
                  <div style={{ margin: '0.5rem 0' }}>
                    {getWeatherIcon(day.icon)}
                  </div>
                  <div style={{ fontSize: '1.4rem', fontWeight: 800 }}>
                    {day.temp_max}° <span style={{ fontSize: '0.9rem', color: 'var(--earth-muted)', fontWeight: 500 }}>/ {day.temp_min}°C</span>
                  </div>
                  <div style={{ fontSize: '0.82rem', fontWeight: 600, color: 'var(--forest-green)' }}>
                    {day.condition}
                  </div>
                  <div style={{
                    marginTop: 'auto',
                    paddingTop: '0.65rem',
                    borderTop: '1px solid var(--border-color)',
                    display: 'flex',
                    justifyContent: 'space-between',
                    fontSize: '0.75rem',
                    color: 'var(--earth-muted)'
                  }}>
                    <span>Rain: {day.rain_probability}%</span>
                    <span>Humidity: {day.humidity}%</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Official Agricultural Advisories */}
          <div>
            <h2 style={{ fontSize: '1.75rem', marginBottom: '0.4rem' }}>Official Department Advisories</h2>
            <p style={{ color: 'var(--earth-muted)', marginBottom: '1.75rem', fontSize: '0.95rem' }}>
              Broadcasts issued by State Agricultural Officers and Extension Scientists.
            </p>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
              {advisories.length > 0 ? (
                advisories.map((adv) => (
                  <div key={adv.id} className="card" style={{
                    padding: '1.75rem',
                    borderLeft: adv.severity === 'CRITICAL' ? '5px solid var(--error)' : '5px solid var(--warning)'
                  }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '0.75rem', marginBottom: '0.75rem' }}>
                      <div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', marginBottom: '0.35rem' }}>
                          <span className={`badge ${adv.severity === 'CRITICAL' ? 'badge-danger' : 'badge-warning'}`}>
                            {adv.severity_display || adv.severity}
                          </span>
                          <span style={{ fontSize: '0.78rem', color: 'var(--earth-muted)', fontWeight: 600 }}>
                            Target: {adv.target_district}, {adv.target_state} • Crop: {adv.affected_crop}
                          </span>
                        </div>
                        <h3 style={{ fontSize: '1.35rem', margin: 0 }}>{adv.title}</h3>
                      </div>
                      <div style={{ fontSize: '0.8rem', color: 'var(--earth-muted)' }}>
                        Valid Until: <strong>{adv.valid_until}</strong>
                      </div>
                    </div>

                    <p style={{ fontSize: '0.92rem', color: 'var(--earth-dark)', lineHeight: 1.6, marginBottom: '1rem' }}>
                      {adv.description}
                    </p>

                    <div style={{ backgroundColor: 'var(--bg-muted)', padding: '1rem 1.25rem', borderRadius: 'var(--radius-md)' }}>
                      <strong style={{ display: 'block', fontSize: '0.85rem', color: 'var(--forest-green)', marginBottom: '0.3rem' }}>
                        Required Farmer Action:
                      </strong>
                      <div style={{ fontSize: '0.88rem', color: 'var(--earth-dark)', lineHeight: 1.5, whiteSpace: 'pre-line' }}>
                        {adv.action_recommendation}
                      </div>
                    </div>

                    <div style={{ marginTop: '1rem', fontSize: '0.78rem', color: 'var(--earth-muted)', display: 'flex', justifyContent: 'space-between' }}>
                      <span>Issued by: {adv.broadcasted_by_name}</span>
                      <span>Broadcast ID: #{adv.id}</span>
                    </div>
                  </div>
                ))
              ) : (
                <div style={{ textAlign: 'center', padding: '3rem', backgroundColor: '#FFFFFF', borderRadius: 'var(--radius-lg)', border: '1px solid var(--border-color)' }}>
                  <CloudSun size={38} color="var(--border-color)" style={{ margin: '0 auto 0.75rem auto' }} />
                  <p style={{ color: 'var(--earth-muted)', margin: 0 }}>
                    No critical weather alerts active for {selectedDistrict}, {selectedState}. Standard seasonal conditions prevail.
                  </p>
                </div>
              )}
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export default WeatherAdvisory;
