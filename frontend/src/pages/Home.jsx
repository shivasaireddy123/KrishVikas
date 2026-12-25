import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { marketAPI, weatherAPI, cropsAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import {
  Sprout,
  ScanSearch,
  CloudSun,
  FlaskConical,
  TrendingUp,
  Landmark,
  Calculator,
  Sparkles,
  ArrowRight,
  ShieldCheck,
  CheckCircle2,
  Users,
  Compass,
  ChevronLeft,
  ChevronRight,
  PhoneCall
} from 'lucide-react';
import heroFallbackImg from '../assets/hero.png';

const SHOWCASE_SLIDES = [
  {
    title: 'Precision Wheat & Cereal Advisory',
    subtitle: 'Stage-by-stage irrigation, rust alerts, and split nitrogen schedules tailored to your soil.',
    tag: 'Rabi Spotlight',
    image: 'https://images.unsplash.com/photo-1574323347407-f5e1ad6d020b?auto=format&fit=crop&w=1200&q=80',
    link: '/crops',
    cta: 'Explore Crop Guides',
  },
  {
    title: 'AI Leaf Pathology & Instant Remedies',
    subtitle: 'Upload leaf photos to detect Yellow Rust, Rice Blast, Blight, and Bollworm with organic + chemical cures.',
    tag: 'AI Disease Scanner',
    image: 'https://images.unsplash.com/photo-1592417817098-8f3d6eb22509?auto=format&fit=crop&w=1200&q=80',
    link: '/disease-detection',
    cta: 'Scan Crop Photo',
  },
  {
    title: 'Paddy & Kharif Moisture Intelligence',
    subtitle: 'Localized 5-day weather telemetry and APMC Mandi wholesale prices across all 36 States & UTs.',
    tag: 'All-India Mandis',
    image: 'https://images.unsplash.com/photo-1530595467537-0b5996c41f2d?auto=format&fit=crop&w=1200&q=80',
    link: '/market-prices',
    cta: 'View Mandi Rates',
  },
  {
    title: 'Smart Cotton & Cash Crop Protection',
    subtitle: 'Track net ROI, Urea/DAP bag dosages, and central/state subsidies in one unified farm hub.',
    tag: 'Profit & NPK Tools',
    image: 'https://images.unsplash.com/photo-1601004890684-d8cbf643f5f2?auto=format&fit=crop&w=1200&q=80',
    link: '/calculator',
    cta: 'Open Profit Calculator',
  },
];

const GALLERY_STRIP_ITEMS = [
  { name: 'Wheat Cultivation', season: 'Rabi • 125 Days', image: 'https://images.unsplash.com/photo-1574323347407-f5e1ad6d020b?auto=format&fit=crop&w=700&q=80' },
  { name: 'Paddy / Rice', season: 'Kharif • 135 Days', image: 'https://images.unsplash.com/photo-1530595467537-0b5996c41f2d?auto=format&fit=crop&w=700&q=80' },
  { name: 'Tomato Horticulture', season: 'All Season • 110 Days', image: 'https://images.unsplash.com/photo-1592417817098-8f3d6eb22509?auto=format&fit=crop&w=700&q=80' },
  { name: 'Cotton Boll Care', season: 'Kharif • 160 Days', image: 'https://images.unsplash.com/photo-1601004890684-d8cbf643f5f2?auto=format&fit=crop&w=700&q=80' },
  { name: 'Maize / Corn', season: 'Kharif • 105 Days', image: 'https://images.unsplash.com/photo-1551754655-cd27e38d2076?auto=format&fit=crop&w=700&q=80' },
  { name: 'Potato Tubers', season: 'Rabi • 95 Days', image: 'https://images.unsplash.com/photo-1518977676601-b53f82aba655?auto=format&fit=crop&w=700&q=80' },
];

const Home = () => {
  const { user, isAuthenticated, isOfficer } = useAuth();
  const [mandiSummary, setMandiSummary] = useState([]);
  const [weatherData, setWeatherData] = useState(null);
  const [popularCrops, setPopularCrops] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeSlide, setActiveSlide] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setActiveSlide((prev) => (prev + 1) % SHOWCASE_SLIDES.length);
    }, 5000);
    return () => clearInterval(timer);
  }, []);

  const defaultState = user?.farmer_profile?.state || user?.officer_profile?.jurisdiction_state || 'Maharashtra';
  const defaultDistrict = user?.farmer_profile?.district || user?.officer_profile?.jurisdiction_district || 'Pune';

  useEffect(() => {
    const fetchHomeData = async () => {
      try {
        const [mandiRes, weatherRes, cropsRes] = await Promise.all([
          marketAPI.getSummary(),
          weatherAPI.getForecast({ district: defaultDistrict, state: defaultState }),
          cropsAPI.getCrops()
        ]);
        setMandiSummary(mandiRes.data || []);
        setWeatherData(weatherRes.data || null);
        const cropsList = cropsRes.data?.results || cropsRes.data || [];
        setPopularCrops(cropsList.slice(0, 4));
      } catch (err) {
        console.error("Home data fetch error:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchHomeData();
  }, [defaultState, defaultDistrict]);

  return (
    <div className="home-page" style={{ paddingBottom: '4rem' }}>
      {/* Live Mandi Ticker (Continuous Animated Marquee) */}
      <div style={{
        background: 'linear-gradient(90deg, #173220 0%, #1E3B27 50%, #173220 100%)',
        color: '#FFFFFF',
        padding: '0.6rem 0',
        overflow: 'hidden',
        borderBottom: '1px solid rgba(255,255,255,0.1)'
      }}>
        <div className="container" style={{ display: 'flex', alignItems: 'center', gap: '1.25rem', whiteSpace: 'nowrap' }}>
          <div style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '0.45rem',
            fontSize: '0.73rem',
            fontWeight: 800,
            textTransform: 'uppercase',
            letterSpacing: '0.06em',
            backgroundColor: 'var(--terracotta)',
            padding: '0.28rem 0.7rem',
            borderRadius: 'var(--radius-full)',
            flexShrink: 0,
            boxShadow: '0 2px 10px rgba(200, 90, 50, 0.35)'
          }}>
            <span className="live-pulse-dot" />
            <TrendingUp size={13} /> Live Mandi Rates
          </div>
          <div className="ticker-viewport">
            <div className="ticker-track" style={{ fontSize: '0.85rem' }}>
              {(mandiSummary.length > 0 ? [...mandiSummary, ...mandiSummary] : [
                { commodity: 'Wheat', latest_modal_price: 2650, trend_percent: 1.8 },
                { commodity: 'Onion', latest_modal_price: 2100, trend_percent: -2.4 },
                { commodity: 'Cotton', latest_modal_price: 7200, trend_percent: 0.7 },
                { commodity: 'Paddy (Dhan)', latest_modal_price: 2480, trend_percent: 1.9 },
                { commodity: 'Soybean', latest_modal_price: 4450, trend_percent: -1.1 },
                { commodity: 'Wheat', latest_modal_price: 2650, trend_percent: 1.8 },
                { commodity: 'Onion', latest_modal_price: 2100, trend_percent: -2.4 },
                { commodity: 'Cotton', latest_modal_price: 7200, trend_percent: 0.7 },
                { commodity: 'Paddy (Dhan)', latest_modal_price: 2480, trend_percent: 1.9 },
                { commodity: 'Soybean', latest_modal_price: 4450, trend_percent: -1.1 },
              ]).map((item, idx) => (
                <div key={idx} style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem' }}>
                  <span style={{ fontWeight: 600, color: '#E2E8F0' }}>{item.commodity}:</span>
                  <span style={{ fontWeight: 700, color: '#FCD34D' }}>₹{item.latest_modal_price}/Qtl</span>
                  <span style={{
                    fontSize: '0.72rem',
                    color: item.trend_percent >= 0 ? '#4ADE80' : '#F87171',
                    fontWeight: 700
                  }}>
                    {item.trend_percent >= 0 ? `+${item.trend_percent}%` : `${item.trend_percent}%`}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Hero Section */}
      <section className="hero-section-animated" style={{
        padding: 'clamp(3rem, 5vw, 4.75rem) 0',
        borderBottom: '1px solid var(--border-color)'
      }}>
        <div className="hero-orb" style={{ width: '340px', height: '340px', top: '-90px', left: '-80px', background: 'rgba(35, 78, 50, 0.14)' }} />
        <div className="hero-orb" style={{ width: '300px', height: '300px', bottom: '-90px', right: '-60px', background: 'rgba(200, 90, 50, 0.12)', animationDelay: '3s' }} />

        <div className="container hero-grid">
          <div style={{ animation: 'fadeRiseIn 0.55s cubic-bezier(0.22, 1, 0.36, 1) both' }}>
            <div style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.5rem',
              backgroundColor: 'var(--forest-light)',
              color: 'var(--forest-green)',
              padding: '0.4rem 0.95rem',
              borderRadius: 'var(--radius-full)',
              border: '1px solid rgba(35, 78, 50, 0.16)',
              fontSize: '0.8rem',
              fontWeight: 700,
              marginBottom: '1.25rem',
              textTransform: 'uppercase',
              letterSpacing: '0.05em'
            }}>
              <Sparkles size={15} /> Precision Agriculture for Every Farmer
            </div>
            <h1 style={{
              fontSize: 'clamp(2.25rem, 3.6vw, 3.35rem)',
              lineHeight: 1.12,
              fontWeight: 800,
              color: 'var(--forest-green)',
              marginBottom: '1.25rem'
            }}>
              Empowering Farmers with <span style={{ color: 'var(--terracotta)' }}>Smart Insights</span> & Proven Guidance
            </h1>
            <p style={{
              fontSize: '1.08rem',
              lineHeight: 1.65,
              color: 'var(--earth-muted)',
              marginBottom: '2rem',
              maxWidth: '640px'
            }}>
              From seed selection to harvest, KrishiVikas brings scientific agronomy directly to your fingertips: AI crop disease detection, localized weather alerts, NPK calculators, live Mandi rates, and personalized weekly task recommendations.
            </p>

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '1rem' }}>
              <Link to="/recommendations" className="btn btn-primary" style={{ padding: '0.75rem 1.6rem', fontSize: '1rem' }}>
                <Sparkles size={18} /> Personalized Advisory
              </Link>
              <Link to="/disease-detection" className="btn btn-outline" style={{ padding: '0.75rem 1.6rem', fontSize: '1rem' }}>
                <ScanSearch size={18} /> Scan Plant Disease
              </Link>
              <Link to="/calculator" className="btn btn-outline" style={{ padding: '0.75rem 1.6rem', fontSize: '1rem' }}>
                <Calculator size={18} /> Budget Calculator
              </Link>
            </div>

            <div style={{
              display: 'flex',
              alignItems: 'center',
              gap: '1.5rem',
              marginTop: '2.5rem',
              paddingTop: '1.5rem',
              borderTop: '1px solid var(--border-color)'
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <CheckCircle2 size={18} color="var(--forest-green)" />
                <span style={{ fontSize: '0.88rem', fontWeight: 600 }}>100% Free for Farmers</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <CheckCircle2 size={18} color="var(--forest-green)" />
                <span style={{ fontSize: '0.88rem', fontWeight: 600 }}>Verified Agronomic Data</span>
              </div>
            </div>
          </div>

          {/* Hero Weather & Advisory Card */}
          <div className="hero-weather-card">
            <div style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              marginBottom: '1.5rem',
              borderBottom: '1px solid var(--border-color)',
              paddingBottom: '1rem'
            }}>
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', fontSize: '0.75rem', fontWeight: 700, color: 'var(--forest-green)', textTransform: 'uppercase' }}>
                  <span className="live-pulse-dot" /> Regional Weather Snapshot
                </div>
                <div style={{ fontSize: '1.3rem', fontWeight: 800, color: 'var(--earth-dark)', marginTop: '0.2rem' }}>
                  {weatherData?.location?.district || 'Pune'}, {weatherData?.location?.state || 'Maharashtra'}
                </div>
              </div>
              <div className="float-icon" style={{
                backgroundColor: 'var(--forest-light)',
                padding: '0.45rem 0.9rem',
                borderRadius: 'var(--radius-full)',
                display: 'flex',
                alignItems: 'center',
                gap: '0.45rem',
                fontSize: '0.9rem',
                fontWeight: 700,
                color: 'var(--forest-green)',
                border: '1px solid rgba(35, 78, 50, 0.14)'
              }}>
                <CloudSun size={19} />
                <span>{weatherData?.current?.temp || 29}°C</span>
              </div>
            </div>

            <div className="metrics-3-col" style={{ marginBottom: '1.5rem' }}>
              <div style={{ backgroundColor: 'var(--bg-muted)', padding: '0.85rem', borderRadius: 'var(--radius-md)', textAlign: 'center' }}>
                <div style={{ fontSize: '0.75rem', color: 'var(--earth-muted)' }}>Humidity</div>
                <div style={{ fontSize: '1.1rem', fontWeight: 700 }}>{weatherData?.current?.humidity || 62}%</div>
              </div>
              <div style={{ backgroundColor: 'var(--bg-muted)', padding: '0.85rem', borderRadius: 'var(--radius-md)', textAlign: 'center' }}>
                <div style={{ fontSize: '0.75rem', color: 'var(--earth-muted)' }}>Rain Chance</div>
                <div style={{ fontSize: '1.1rem', fontWeight: 700 }}>{weatherData?.current?.rain_probability || 20}%</div>
              </div>
              <div style={{ backgroundColor: 'var(--bg-muted)', padding: '0.85rem', borderRadius: 'var(--radius-md)', textAlign: 'center' }}>
                <div style={{ fontSize: '0.75rem', color: 'var(--earth-muted)' }}>Wind Speed</div>
                <div style={{ fontSize: '1.1rem', fontWeight: 700 }}>{weatherData?.current?.wind_kmh || 14} km/h</div>
              </div>
            </div>

            {/* Timely Alert Box */}
            <div style={{
              backgroundColor: 'var(--warning-bg)',
              border: '1px solid #FCD34D',
              borderRadius: 'var(--radius-md)',
              padding: '1rem',
              marginBottom: '1.25rem'
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.35rem' }}>
                <span style={{
                  fontSize: '0.7rem',
                  fontWeight: 800,
                  backgroundColor: 'var(--warning)',
                  color: '#FFF',
                  padding: '0.15rem 0.5rem',
                  borderRadius: '4px',
                  textTransform: 'uppercase'
                }}>
                  Agro Advisory
                </span>
                <span style={{ fontSize: '0.85rem', fontWeight: 700, color: '#92400E' }}>
                  Weekly Farm Operation Note
                </span>
              </div>
              <p style={{ fontSize: '0.85rem', margin: 0, color: '#78350F', lineHeight: 1.4 }}>
                {weatherData?.agro_advisories?.[0]?.message || 'Ideal weather window for intercultural operations and nitrogen top-dressing in standing crops.'}
              </p>
            </div>

            <Link to="/weather" style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '0.5rem',
              fontSize: '0.88rem',
              fontWeight: 700,
              color: 'var(--forest-green)',
              textDecoration: 'none'
            }}>
              <span>View Full 5-Day Forecast & State Advisories</span>
              <ArrowRight size={16} />
            </Link>
          </div>
        </div>
      </section>

      {/* Interactive Image Carousel + Continuous Loop Crop Gallery */}
      <section style={{ padding: '3.5rem 0 1rem' }}>
        <div className="container">
          <div className="carousel-viewport">
            <div
              className="carousel-track"
              style={{ transform: `translateX(-${activeSlide * 100}%)` }}
            >
              {SHOWCASE_SLIDES.map((slide, idx) => (
                <div key={idx} className="carousel-slide">
                  <img
                    src={slide.image}
                    alt={slide.title}
                    className="carousel-slide-img"
                    onError={(e) => {
                      e.currentTarget.src = heroFallbackImg;
                    }}
                  />
                  <div className="carousel-caption-overlay">
                    <span
                      className="shimmer-badge"
                      style={{
                        alignSelf: 'flex-start',
                        fontSize: '0.72rem',
                        fontWeight: 800,
                        textTransform: 'uppercase',
                        letterSpacing: '0.06em',
                        padding: '0.28rem 0.75rem',
                        borderRadius: 'var(--radius-full)',
                        marginBottom: '0.75rem'
                      }}
                    >
                      {slide.tag}
                    </span>
                    <h2 style={{ fontSize: 'clamp(1.5rem, 2.6vw, 2.35rem)', color: '#FFFFFF', marginBottom: '0.5rem', maxWidth: '640px' }}>
                      {slide.title}
                    </h2>
                    <p style={{ color: '#E2E8F0', fontSize: '0.98rem', maxWidth: '580px', marginBottom: '1.25rem' }}>
                      {slide.subtitle}
                    </p>
                    <Link to={slide.link} className="btn btn-terracotta" style={{ alignSelf: 'flex-start', padding: '0.65rem 1.35rem' }}>
                      {slide.cta} <ArrowRight size={16} />
                    </Link>
                  </div>
                </div>
              ))}
            </div>

            <button
              type="button"
              aria-label="Previous slide"
              className="carousel-nav-btn"
              style={{ left: '14px' }}
              onClick={() => setActiveSlide((prev) => (prev - 1 + SHOWCASE_SLIDES.length) % SHOWCASE_SLIDES.length)}
            >
              <ChevronLeft size={20} />
            </button>
            <button
              type="button"
              aria-label="Next slide"
              className="carousel-nav-btn"
              style={{ right: '14px' }}
              onClick={() => setActiveSlide((prev) => (prev + 1) % SHOWCASE_SLIDES.length)}
            >
              <ChevronRight size={20} />
            </button>

            <div style={{
              position: 'absolute',
              bottom: '16px',
              right: '24px',
              display: 'flex',
              gap: '0.45rem',
              zIndex: 5
            }}>
              {SHOWCASE_SLIDES.map((_, idx) => (
                <button
                  key={idx}
                  type="button"
                  aria-label={`Go to slide ${idx + 1}`}
                  onClick={() => setActiveSlide(idx)}
                  style={{
                    width: activeSlide === idx ? '26px' : '9px',
                    height: '9px',
                    borderRadius: '999px',
                    border: 'none',
                    cursor: 'pointer',
                    backgroundColor: activeSlide === idx ? '#F59E0B' : 'rgba(255,255,255,0.45)',
                    transition: 'all 0.35s cubic-bezier(0.22, 1, 0.36, 1)'
                  }}
                />
              ))}
            </div>
          </div>

          {/* Continuous Auto-Scrolling Crop Gallery Strip */}
          <div className="gallery-marquee-viewport" style={{ marginTop: '1.5rem' }}>
            <div className="gallery-marquee-track">
              {[...GALLERY_STRIP_ITEMS, ...GALLERY_STRIP_ITEMS].map((item, idx) => (
                <Link to="/crops" key={idx} className="gallery-slide-card">
                  <img
                    src={item.image}
                    alt={item.name}
                    onError={(e) => {
                      e.currentTarget.src = heroFallbackImg;
                    }}
                  />
                  <div className="gallery-slide-label">
                    <div style={{ fontWeight: 700, fontSize: '0.98rem' }}>{item.name}</div>
                    <div style={{ fontSize: '0.76rem', color: '#FCD34D', fontWeight: 600 }}>{item.season}</div>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 8 Core Feature Modules Grid */}
      <section style={{ padding: '4.5rem 0' }}>
        <div className="container">
          <div style={{ textAlign: 'center', maxWidth: '720px', margin: '0 auto 3.5rem auto' }}>
            <span style={{
              fontSize: '0.8rem',
              fontWeight: 800,
              color: 'var(--terracotta)',
              textTransform: 'uppercase',
              letterSpacing: '0.08em'
            }}>
              Complete Agricultural Ecosystem
            </span>
            <h2 style={{ fontSize: '2.25rem', marginTop: '0.5rem', color: 'var(--earth-dark)' }}>
              Everything Your Farm Needs in One Platform
            </h2>
            <p style={{ fontSize: '1rem', color: 'var(--earth-muted)', marginTop: '0.75rem' }}>
              Built specifically to address the day-to-day challenges faced by farmers, crop consultants, and agricultural extension officers.
            </p>
          </div>

          <div className="stagger-grid" style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 280px), 1fr))',
            gap: '1.75rem'
          }}>
            {/* 1. Crops Guide */}
            <div className="card" style={{ padding: '1.75rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <div className="feature-icon-box" style={{ width: '48px', height: '48px', borderRadius: '12px', backgroundColor: 'var(--forest-light)', color: 'var(--forest-green)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <Sprout size={26} />
              </div>
              <h3 style={{ fontSize: '1.25rem', margin: 0 }}>Crop Cultivation Guides</h3>
              <p style={{ fontSize: '0.9rem', color: 'var(--earth-muted)', margin: 0, flex: 1 }}>
                Complete agronomic handbooks covering seed rates, row spacing, irrigation schedules, and step-by-step growth stages for Kharif, Rabi, and Zaid crops.
              </p>
              <Link to="/crops" style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', color: 'var(--forest-green)', fontWeight: 700, fontSize: '0.88rem' }}>
                Browse Crops <ArrowRight size={16} />
              </Link>
            </div>

            {/* 2. Disease Identification */}
            <div className="card" style={{ padding: '1.75rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <div className="feature-icon-box" style={{ width: '48px', height: '48px', borderRadius: '12px', backgroundColor: '#FEE2E2', color: '#DC2626', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <ScanSearch size={26} />
              </div>
              <h3 style={{ fontSize: '1.25rem', margin: 0 }}>AI Disease Identification</h3>
              <p style={{ fontSize: '0.9rem', color: 'var(--earth-muted)', margin: 0, flex: 1 }}>
                Upload a photo of your leaf or crop symptoms to receive instant diagnostic identification, severity scores, and organic plus chemical remedies.
              </p>
              <Link to="/disease-detection" style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', color: '#DC2626', fontWeight: 700, fontSize: '0.88rem' }}>
                Scan Crop Photo <ArrowRight size={16} />
              </Link>
            </div>

            {/* 3. NPK Calculator */}
            <div className="card" style={{ padding: '1.75rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <div className="feature-icon-box" style={{ width: '48px', height: '48px', borderRadius: '12px', backgroundColor: '#EDE9FE', color: '#7C3AED', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <FlaskConical size={26} />
              </div>
              <h3 style={{ fontSize: '1.25rem', margin: 0 }}>NPK & Fertilizer Calculator</h3>
              <p style={{ fontSize: '0.9rem', color: 'var(--earth-muted)', margin: 0, flex: 1 }}>
                Calculate exact 50kg bag quantities of Urea, DAP, and Potash tailored to your crop acreage with split basal and top-dressing timetables.
              </p>
              <Link to="/fertilizers" style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', color: '#7C3AED', fontWeight: 700, fontSize: '0.88rem' }}>
                Calculate Dosage <ArrowRight size={16} />
              </Link>
            </div>

            {/* 4. Mandi Rates */}
            <div className="card" style={{ padding: '1.75rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <div className="feature-icon-box" style={{ width: '48px', height: '48px', borderRadius: '12px', backgroundColor: '#FEF3C7', color: '#D97706', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <TrendingUp size={26} />
              </div>
              <h3 style={{ fontSize: '1.25rem', margin: 0 }}>Live Mandi Price Tracker</h3>
              <p style={{ fontSize: '0.9rem', color: 'var(--earth-muted)', margin: 0, flex: 1 }}>
                Real-time APMC wholesale rates across Indian states and districts. Monitor daily modal prices, historical trends, and price variations.
              </p>
              <Link to="/market-prices" style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', color: '#D97706', fontWeight: 700, fontSize: '0.88rem' }}>
                Check Mandi Rates <ArrowRight size={16} />
              </Link>
            </div>

            {/* 5. Govt Schemes */}
            <div className="card" style={{ padding: '1.75rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <div className="feature-icon-box" style={{ width: '48px', height: '48px', borderRadius: '12px', backgroundColor: '#E0F2FE', color: '#0284C7', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <Landmark size={26} />
              </div>
              <h3 style={{ fontSize: '1.25rem', margin: 0 }}>Government Schemes & DBT</h3>
              <p style={{ fontSize: '0.9rem', color: 'var(--earth-muted)', margin: 0, flex: 1 }}>
                Central and state schemes (PM-KISAN, PMFBY, KCC, Solar Pumps, Drone Subsidies) with an interactive 1-click Eligibility Assessment tool.
              </p>
              <Link to="/schemes" style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', color: '#0284C7', fontWeight: 700, fontSize: '0.88rem' }}>
                Check Eligibility <ArrowRight size={16} />
              </Link>
            </div>

            {/* 6. Budget Calculator */}
            <div className="card" style={{ padding: '1.75rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <div className="feature-icon-box" style={{ width: '48px', height: '48px', borderRadius: '12px', backgroundColor: '#ECFDF5', color: '#059669', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <Calculator size={26} />
              </div>
              <h3 style={{ fontSize: '1.25rem', margin: 0 }}>Expense & Profit Calculator</h3>
              <p style={{ fontSize: '0.9rem', color: 'var(--earth-muted)', margin: 0, flex: 1 }}>
                Track seeds, labor, machinery, fertilizer, and transport costs. Calculate gross sales, net profit margins, and cost per acre before investing.
              </p>
              <Link to="/calculator" style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', color: '#059669', fontWeight: 700, fontSize: '0.88rem' }}>
                Plan Farm Budget <ArrowRight size={16} />
              </Link>
            </div>

            {/* 7. Unique: Personalized Advisory */}
            <div className="card feature-span-2 spotlight-card" style={{
              padding: '2rem',
              display: 'flex',
              flexDirection: 'column',
              gap: '1rem',
              color: '#FFFFFF'
            }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.75rem' }}>
                <div className="feature-icon-box float-icon" style={{ width: '48px', height: '48px', borderRadius: '12px', backgroundColor: '#2D5A3C', color: '#FCD34D', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <Sparkles size={26} />
                </div>
                <span className="shimmer-badge" style={{ color: '#FFF', fontSize: '0.72rem', padding: '0.28rem 0.75rem', borderRadius: 'var(--radius-full)', fontWeight: 800, letterSpacing: '0.04em' }}>
                  UNIQUE PLATFORM FEATURE
                </span>
              </div>
              <h3 style={{ fontSize: '1.45rem', margin: 0, color: '#FFFFFF' }}>Personalized Farming Recommendations</h3>
              <p style={{ fontSize: '0.92rem', color: '#CBD5E1', margin: 0, lineHeight: 1.6 }}>
                Our proprietary advisory algorithm combines your active standing crop, exact sowing date, soil type, irrigation setup, and live weather conditions to output prioritized, timely action items for the upcoming week.
              </p>
              <Link to="/recommendations" className="btn" style={{ alignSelf: 'flex-start', backgroundColor: '#F59E0B', color: '#1E3B27', fontWeight: 700, marginTop: '0.5rem' }}>
                Experience Personalized Advisory <ArrowRight size={16} />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Seasonal Crop Highlights */}
      <section style={{ backgroundColor: '#FAF7F2', padding: '4.5rem 0', borderTop: '1px solid var(--border-color)', borderBottom: '1px solid var(--border-color)' }}>
        <div className="container">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: '2.5rem', flexWrap: 'wrap', gap: '1rem' }}>
            <div>
              <span style={{ fontSize: '0.8rem', fontWeight: 800, color: 'var(--forest-green)', textTransform: 'uppercase' }}>
                Cultivation Guides
              </span>
              <h2 style={{ fontSize: '2rem', marginTop: '0.35rem' }}>Popular Crops This Season</h2>
            </div>
            <Link to="/crops" className="btn btn-outline" style={{ fontSize: '0.9rem' }}>
              View All Crops Directory <ArrowRight size={16} />
            </Link>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 250px), 1fr))', gap: '1.5rem' }}>
            {popularCrops.map((crop) => (
              <div key={crop.id} className="card" style={{ padding: '1.5rem', display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                  <div>
                    <h4 style={{ fontSize: '1.15rem', margin: 0 }}>{crop.name}</h4>
                    <span style={{ fontSize: '0.78rem', color: 'var(--earth-muted)', fontStyle: 'italic' }}>
                      {crop.botanical_name}
                    </span>
                  </div>
                  <span className="badge badge-primary" style={{ fontSize: '0.7rem' }}>
                    {crop.season}
                  </span>
                </div>
                <div style={{ fontSize: '0.85rem', color: 'var(--earth-muted)', display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
                  <div><strong>Soils:</strong> {crop.suitable_soils}</div>
                  <div><strong>Duration:</strong> {crop.duration_days} days</div>
                  <div><strong>Avg Yield:</strong> {crop.yield_per_acre_avg}</div>
                </div>
                <Link to={`/crops/${crop.id}`} style={{
                  marginTop: 'auto',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  paddingTop: '0.75rem',
                  borderTop: '1px solid var(--border-color)',
                  color: 'var(--forest-green)',
                  fontWeight: 700,
                  fontSize: '0.85rem'
                }}>
                  <span>Complete Cultivation Guide</span>
                  <ChevronRight size={16} />
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Platform Impact Stats */}
      <section style={{ padding: '4rem 0' }}>
        <div className="container" style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
          gap: '1.5rem',
          textAlign: 'center'
        }}>
          <div className="impact-stat-box">
            <div style={{ fontSize: '2.5rem', fontWeight: 800, color: 'var(--forest-green)' }}>10,000+</div>
            <div style={{ fontSize: '0.95rem', fontWeight: 600, color: 'var(--earth-dark)', marginTop: '0.25rem' }}>Registered Farmers</div>
            <p style={{ fontSize: '0.82rem', color: 'var(--earth-muted)', margin: '0.25rem 0 0 0' }}>Across 36 States &amp; UTs</p>
          </div>
          <div className="impact-stat-box">
            <div style={{ fontSize: '2.5rem', fontWeight: 800, color: 'var(--terracotta)' }}>94.2%</div>
            <div style={{ fontSize: '0.95rem', fontWeight: 600, color: 'var(--earth-dark)', marginTop: '0.25rem' }}>Diagnostic Accuracy</div>
            <p style={{ fontSize: '0.82rem', color: 'var(--earth-muted)', margin: '0.25rem 0 0 0' }}>Plant pathology verified</p>
          </div>
          <div className="impact-stat-box">
            <div style={{ fontSize: '2.5rem', fontWeight: 800, color: '#D97706' }}>50+</div>
            <div style={{ fontSize: '0.95rem', fontWeight: 600, color: 'var(--earth-dark)', marginTop: '0.25rem' }}>APMC Mandi Centers</div>
            <p style={{ fontSize: '0.82rem', color: 'var(--earth-muted)', margin: '0.25rem 0 0 0' }}>Daily updated wholesale rates</p>
          </div>
          <div className="impact-stat-box">
            <div style={{ fontSize: '2.5rem', fontWeight: 800, color: '#059669' }}>₹12,400</div>
            <div style={{ fontSize: '0.95rem', fontWeight: 600, color: 'var(--earth-dark)', marginTop: '0.25rem' }}>Avg. Savings Per Acre</div>
            <p style={{ fontSize: '0.82rem', color: 'var(--earth-muted)', margin: '0.25rem 0 0 0' }}>Optimized fertilizer &amp; pesticide usage</p>
          </div>
        </div>
      </section>

      {/* Call to Action Banner */}
      <div className="container">
      <section className="spotlight-card" style={{
        color: '#FFFFFF',
        borderRadius: 'var(--radius-xl)',
        padding: '3.25rem 1.75rem',
        textAlign: 'center',
        boxShadow: 'var(--shadow-lg)'
      }}>
        {isAuthenticated ? (
          <>
            <h2 style={{ fontSize: '2.25rem', color: '#FFFFFF', marginBottom: '1rem' }}>
              Welcome Back, {user?.first_name || user?.username || 'Farmer'}!
            </h2>
            <p style={{ fontSize: '1.05rem', color: '#CBD5E1', maxWidth: '650px', margin: '0 auto 2rem auto', lineHeight: 1.6 }}>
              {isOfficer
                ? 'Your agricultural officer portal is active. Monitor farmer registrations, broadcast regional advisories, and curate Mandi rates.'
                : 'Your farm profile is active. View your weekly personalized advisories, track standing crops, and run disease scans anytime.'}
            </p>
            <div style={{ display: 'flex', justifyContent: 'center', gap: '1rem', flexWrap: 'wrap' }}>
              <Link
                to={isOfficer ? '/admin-dashboard' : '/dashboard'}
                className="btn"
                style={{ backgroundColor: '#F59E0B', color: '#1E3B27', padding: '0.8rem 2rem', fontWeight: 800 }}
              >
                {isOfficer ? 'Open Officer Dashboard' : 'Go to My Farm Dashboard'}
              </Link>
              <Link
                to={isOfficer ? '/profile' : '/recommendations'}
                className="btn btn-outline"
                style={{ color: '#FFFFFF', borderColor: 'rgba(255,255,255,0.4)', padding: '0.8rem 2rem' }}
              >
                {isOfficer ? 'View Officer Profile' : 'View Personalized Advisory'}
              </Link>
            </div>
          </>
        ) : (
          <>
            <h2 style={{ fontSize: '2.25rem', color: '#FFFFFF', marginBottom: '1rem' }}>
              Start Maximizing Your Harvest Today
            </h2>
            <p style={{ fontSize: '1.05rem', color: '#CBD5E1', maxWidth: '650px', margin: '0 auto 2rem auto', lineHeight: 1.6 }}>
              Register your farm profile in under 2 minutes to unlock customized crop advisories, spray schedules, and real-time alerts.
            </p>
            <div style={{ display: 'flex', justifyContent: 'center', gap: '1rem', flexWrap: 'wrap' }}>
              <Link to="/register" className="btn" style={{ backgroundColor: '#F59E0B', color: '#1E3B27', padding: '0.8rem 2rem', fontWeight: 800 }}>
                Register as a Farmer
              </Link>
              <Link to="/login" className="btn btn-outline" style={{ color: '#FFFFFF', borderColor: 'rgba(255,255,255,0.4)', padding: '0.8rem 2rem' }}>
                Login to Farm Account
              </Link>
            </div>
          </>
        )}
      </section>
      </div>
    </div>
  );
};

export default Home;
