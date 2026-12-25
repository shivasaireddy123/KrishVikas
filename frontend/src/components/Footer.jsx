import React from 'react';
import { Link } from 'react-router-dom';
import { Sprout, PhoneCall, ShieldCheck, ExternalLink, Heart } from 'lucide-react';

const Footer = () => {
  return (
    <footer style={{
      background: 'linear-gradient(180deg, #173220 0%, #1E3B27 100%)',
      color: '#E5EDE7',
      padding: '4rem 0 2rem',
      marginTop: 'auto',
      borderTop: '4px solid var(--accent-gold)'
    }}>
      <div className="container" style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
        gap: '2.5rem',
        marginBottom: '3rem'
      }}>
        {/* Brand & Mission */}
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', marginBottom: '1rem' }}>
            <div style={{
              width: '38px',
              height: '38px',
              borderRadius: '10px',
              backgroundColor: '#2D5A3C',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#A3E635'
            }}>
              <Sprout size={22} />
            </div>
            <span style={{ fontSize: '1.35rem', fontWeight: 800, color: '#FFFFFF' }}>
              Krishi<span style={{ color: '#F59E0B' }}>Vikas</span>
            </span>
          </div>
          <p style={{ fontSize: '0.9rem', lineHeight: 1.6, color: '#CBD5E1', marginBottom: '1.25rem' }}>
            Unified smart agriculture platform equipping farmers with AI disease diagnostics, scientific NPK calculators, real-time APMC Mandi rates, and personalized crop-stage advisory.
          </p>
          <div style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '0.5rem',
            padding: '0.4rem 0.8rem',
            backgroundColor: 'rgba(255,255,255,0.08)',
            borderRadius: 'var(--radius-full)',
            fontSize: '0.8rem'
          }}>
            <ShieldCheck size={16} color="#A3E635" />
            <span>ISO Agronomic Standards Verified</span>
          </div>
        </div>

        {/* Agricultural Services */}
        <div>
          <h4 style={{ color: '#FFFFFF', fontSize: '1.05rem', marginBottom: '1rem', fontWeight: 700 }}>
            Agricultural Services
          </h4>
          <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
            <li>
              <Link to="/crops" style={{ color: '#CBD5E1', textDecoration: 'none', fontSize: '0.9rem' }}>
                Crop Cultivation Guides
              </Link>
            </li>
            <li>
              <Link to="/disease-detection" style={{ color: '#CBD5E1', textDecoration: 'none', fontSize: '0.9rem' }}>
                AI Crop Disease Scanner
              </Link>
            </li>
            <li>
              <Link to="/fertilizers" style={{ color: '#CBD5E1', textDecoration: 'none', fontSize: '0.9rem' }}>
                NPK Fertilizer Dosage Calculator
              </Link>
            </li>
            <li>
              <Link to="/market-prices" style={{ color: '#CBD5E1', textDecoration: 'none', fontSize: '0.9rem' }}>
                Live APMC Mandi Price Board
              </Link>
            </li>
            <li>
              <Link to="/calculator" style={{ color: '#CBD5E1', textDecoration: 'none', fontSize: '0.9rem' }}>
                Farm Budget & Net Profit Calculator
              </Link>
            </li>
            <li>
              <Link to="/recommendations" style={{ color: '#FCD34D', textDecoration: 'none', fontSize: '0.9rem', fontWeight: 600 }}>
                ✨ Personalized Farm Advisory
              </Link>
            </li>
          </ul>
        </div>

        {/* National Farmer Portals */}
        <div>
          <h4 style={{ color: '#FFFFFF', fontSize: '1.05rem', marginBottom: '1rem', fontWeight: 700 }}>
            Official Portals
          </h4>
          <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
            <li>
              <a href="https://pmkisan.gov.in" target="_blank" rel="noopener noreferrer" style={{ color: '#CBD5E1', textDecoration: 'none', fontSize: '0.9rem', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                <span>PM-KISAN Portal</span>
                <ExternalLink size={14} />
              </a>
            </li>
            <li>
              <a href="https://pmfby.gov.in" target="_blank" rel="noopener noreferrer" style={{ color: '#CBD5E1', textDecoration: 'none', fontSize: '0.9rem', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                <span>PM Fasal Bima Yojana (PMFBY)</span>
                <ExternalLink size={14} />
              </a>
            </li>
            <li>
              <a href="https://soilhealth.dac.gov.in" target="_blank" rel="noopener noreferrer" style={{ color: '#CBD5E1', textDecoration: 'none', fontSize: '0.9rem', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                <span>Soil Health Card Portal</span>
                <ExternalLink size={14} />
              </a>
            </li>
            <li>
              <a href="https://agrimachinery.nic.in" target="_blank" rel="noopener noreferrer" style={{ color: '#CBD5E1', textDecoration: 'none', fontSize: '0.9rem', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                <span>SMAM Machinery & Drone Subsidy</span>
                <ExternalLink size={14} />
              </a>
            </li>
          </ul>
        </div>

        {/* Farmer Support & Helpline */}
        <div>
          <h4 style={{ color: '#FFFFFF', fontSize: '1.05rem', marginBottom: '1rem', fontWeight: 700 }}>
            Emergency Farmer Helpline
          </h4>
          <div style={{
            backgroundColor: 'rgba(0,0,0,0.2)',
            padding: '1.25rem',
            borderRadius: 'var(--radius-lg)',
            border: '1px solid rgba(255,255,255,0.1)'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', marginBottom: '0.5rem' }}>
              <PhoneCall size={20} color="#F59E0B" />
              <div style={{ fontSize: '1.2rem', fontWeight: 800, color: '#FFFFFF' }}>
                1800-180-1551
              </div>
            </div>
            <p style={{ fontSize: '0.82rem', color: '#CBD5E1', margin: 0, lineHeight: 1.4 }}>
              Kisan Call Center (Toll-Free, 22 Official Languages, 6:00 AM to 10:00 PM all 7 days)
            </p>
          </div>
          <div style={{ marginTop: '1rem', fontSize: '0.82rem', color: '#94A3B8' }}>
            Officer Portal Contact: <span style={{ color: '#E2E8F0' }}>support@krishivikas.org</span>
          </div>
        </div>
      </div>

      {/* Bottom bar */}
      <div className="container" style={{
        paddingTop: '1.5rem',
        borderTop: '1px solid rgba(255,255,255,0.1)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        flexWrap: 'wrap',
        gap: '1rem',
        fontSize: '0.85rem',
        color: '#94A3B8'
      }}>
        <div>
          &copy; {new Date().getFullYear()} KrishiVikas. Dedicated pair-programming for Indian Agriculture.
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
          <span>Empowering Farmers with Technology</span>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
