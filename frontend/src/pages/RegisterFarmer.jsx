import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { INDIAN_STATES, getDistrictsForState, resolveDistrictForState } from '../data/indiaLocations';
import { Sprout, Lock, Mail, User, Phone, MapPin, Check, AlertCircle } from 'lucide-react';

const RegisterFarmer = () => {
  const [formData, setFormData] = useState({
    email: '',
    username: '',
    first_name: '',
    last_name: '',
    phone_number: '',
    password: '',
    password_confirm: '',
    state: 'Maharashtra',
    district: 'Pune',
    village: '',
    total_land_acres: '3.0',
    soil_type: 'BLACK',
    primary_water_source: 'BOREWELL',
    farming_experience_years: '5'
  });

  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const { registerFarmer } = useAuth();
  const { success, error: toastError } = useToast();
  const navigate = useNavigate();

  const handleChange = (e) => {
    const { name, value } = e.target;
    if (name === 'state') {
      setFormData({
        ...formData,
        state: value,
        district: resolveDistrictForState(value, ''),
      });
      return;
    }
    setFormData({ ...formData, [name]: value });
  };

  const availableDistricts = getDistrictsForState(formData.state);

  // Password strength checklist
  const pwd = formData.password;
  const hasMinLen = pwd.length >= 8;
  const hasUpper = /[A-Z]/.test(pwd);
  const hasLower = /[a-z]/.test(pwd);
  const hasDigit = /\d/.test(pwd);
  const hasSpecial = /[@$!%*?&#^()_+\-=\[\]{}|;:,.<>]/.test(pwd);
  const isStrong = hasMinLen && hasUpper && hasLower && hasDigit && hasSpecial;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMessage('');

    if (!isStrong) {
      setErrorMessage('Please ensure your password meets all complexity rules.');
      return;
    }
    if (formData.password !== formData.password_confirm) {
      setErrorMessage('Password confirmation does not match.');
      return;
    }

    setLoading(true);
    try {
      const data = await registerFarmer(formData);
      success('Registration successful! Enter the 6-digit OTP sent to your email.');
      navigate('/verify-email', {
        state: {
          justRegistered: true,
          deliveryMode: data?.delivery_mode || 'console',
        },
      });
    } catch (err) {
      const errors = err.response?.data?.errors;
      let msg = 'Registration failed. Please check form inputs.';
      if (typeof errors === 'object') {
        const firstKey = Object.keys(errors)[0];
        const firstVal = errors[firstKey];
        msg = `${firstKey}: ${Array.isArray(firstVal) ? firstVal[0] : firstVal}`;
      }
      setErrorMessage(msg);
      toastError(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container" style={{ padding: '3.5rem 1.5rem', maxWidth: '820px' }}>
      <div style={{
        backgroundColor: '#FFFFFF',
        borderRadius: 'var(--radius-xl)',
        padding: '2.5rem',
        border: '1px solid var(--border-color)',
        boxShadow: 'var(--shadow-xl)'
      }}>
        {/* Header */}
        <div style={{ textAlign: 'center', marginBottom: '2.5rem' }}>
          <div style={{
            width: '52px',
            height: '52px',
            borderRadius: '16px',
            backgroundColor: 'var(--forest-green)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: '#FFFFFF',
            margin: '0 auto 1rem auto'
          }}>
            <Sprout size={28} />
          </div>
          <h2 style={{ fontSize: '2rem', marginBottom: '0.4rem' }}>Farmer Registration</h2>
          <p style={{ color: 'var(--earth-muted)', fontSize: '0.95rem' }}>
            Set up your farm profile to get personalized crop guidance, spray alerts, and mandi prices
          </p>
        </div>

        {errorMessage && (
          <div style={{
            backgroundColor: 'var(--error-bg)',
            color: 'var(--error)',
            padding: '0.85rem 1rem',
            borderRadius: 'var(--radius-md)',
            marginBottom: '1.5rem',
            fontSize: '0.88rem'
          }}>
            {errorMessage}
          </div>
        )}

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
          {/* Section 1: Personal & Login Credentials */}
          <div>
            <h4 style={{ fontSize: '1.15rem', marginBottom: '1rem', color: 'var(--forest-green)', borderBottom: '2px solid var(--border-color)', paddingBottom: '0.4rem' }}>
              1. Account Credentials & Contact
            </h4>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '1.25rem' }}>
              <div>
                <label className="form-label">First Name *</label>
                <input
                  type="text"
                  name="first_name"
                  required
                  value={formData.first_name}
                  onChange={handleChange}
                  placeholder="e.g. Ramesh"
                  className="form-control"
                />
              </div>
              <div>
                <label className="form-label">Last Name *</label>
                <input
                  type="text"
                  name="last_name"
                  required
                  value={formData.last_name}
                  onChange={handleChange}
                  placeholder="e.g. Patel"
                  className="form-control"
                />
              </div>
              <div>
                <label className="form-label">Email Address *</label>
                <input
                  type="email"
                  name="email"
                  required
                  value={formData.email}
                  onChange={handleChange}
                  placeholder="ramesh@example.com"
                  className="form-control"
                />
              </div>
              <div>
                <label className="form-label">Phone Number *</label>
                <input
                  type="tel"
                  name="phone_number"
                  required
                  value={formData.phone_number}
                  onChange={handleChange}
                  placeholder="+91 98765 43210"
                  className="form-control"
                />
              </div>
            </div>

            {/* Passwords */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '1.25rem', marginTop: '1.25rem' }}>
              <div>
                <label className="form-label">Password *</label>
                <input
                  type="password"
                  name="password"
                  required
                  value={formData.password}
                  onChange={handleChange}
                  placeholder="Min 8 chars, uppercase, symbol"
                  className="form-control"
                />
              </div>
              <div>
                <label className="form-label">Confirm Password *</label>
                <input
                  type="password"
                  name="password_confirm"
                  required
                  value={formData.password_confirm}
                  onChange={handleChange}
                  placeholder="Repeat password"
                  className="form-control"
                />
              </div>
            </div>

            {/* Password Validation Checklist */}
            {formData.password && (
              <div style={{
                backgroundColor: 'var(--bg-muted)',
                padding: '0.85rem 1rem',
                borderRadius: 'var(--radius-md)',
                marginTop: '0.85rem',
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
                gap: '0.4rem',
                fontSize: '0.78rem'
              }}>
                <span style={{ color: hasMinLen ? 'var(--forest-green)' : 'var(--earth-muted)' }}>
                  {hasMinLen ? '✓' : '○'} Min 8 characters
                </span>
                <span style={{ color: hasUpper ? 'var(--forest-green)' : 'var(--earth-muted)' }}>
                  {hasUpper ? '✓' : '○'} At least 1 uppercase
                </span>
                <span style={{ color: hasLower ? 'var(--forest-green)' : 'var(--earth-muted)' }}>
                  {hasLower ? '✓' : '○'} At least 1 lowercase
                </span>
                <span style={{ color: hasDigit ? 'var(--forest-green)' : 'var(--earth-muted)' }}>
                  {hasDigit ? '✓' : '○'} At least 1 digit
                </span>
                <span style={{ color: hasSpecial ? 'var(--forest-green)' : 'var(--earth-muted)' }}>
                  {hasSpecial ? '✓' : '○'} At least 1 special char
                </span>
              </div>
            )}
          </div>

          {/* Section 2: Farm Location & Agro-ecological Attributes */}
          <div>
            <h4 style={{ fontSize: '1.15rem', marginBottom: '1rem', color: 'var(--forest-green)', borderBottom: '2px solid var(--border-color)', paddingBottom: '0.4rem' }}>
              2. Farm Location & Soil Specifications
            </h4>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '1.25rem' }}>
              <div>
                <label className="form-label">State / UT *</label>
                <select name="state" value={formData.state} onChange={handleChange} className="form-select">
                  {INDIAN_STATES.map((st) => (
                    <option key={st} value={st}>{st}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="form-label">District *</label>
                <select name="district" required value={formData.district} onChange={handleChange} className="form-select">
                  {availableDistricts.map((dist) => (
                    <option key={dist} value={dist}>{dist}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="form-label">Village / Tehsil (Optional)</label>
                <input
                  type="text"
                  name="village"
                  value={formData.village}
                  onChange={handleChange}
                  placeholder="e.g. Haveli"
                  className="form-control"
                />
              </div>
              <div>
                <label className="form-label">Total Land Holding (Acres) *</label>
                <input
                  type="number"
                  step="0.5"
                  min="0.5"
                  name="total_land_acres"
                  required
                  value={formData.total_land_acres}
                  onChange={handleChange}
                  className="form-control"
                />
              </div>
              <div>
                <label className="form-label">Dominant Soil Type *</label>
                <select name="soil_type" value={formData.soil_type} onChange={handleChange} className="form-control">
                  <option value="BLACK">Black Cotton Soil (Regur)</option>
                  <option value="ALLUVIAL">Alluvial Soil</option>
                  <option value="RED">Red / Yellow Soil</option>
                  <option value="LATERITE">Laterite Soil</option>
                  <option value="CLAY">Clay Loam</option>
                  <option value="SANDY">Sandy Loam</option>
                  <option value="LOAMY">Loamy Soil</option>
                </select>
              </div>
              <div>
                <label className="form-label">Primary Water Source *</label>
                <select name="primary_water_source" value={formData.primary_water_source} onChange={handleChange} className="form-control">
                  <option value="BOREWELL">Borewell / Tube Well</option>
                  <option value="CANAL">Canal Lift / River</option>
                  <option value="DRIP">Drip / Micro-Irrigation</option>
                  <option value="RAINFED">Rainfed (Monsoon Dependent)</option>
                </select>
              </div>
              <div>
                <label className="form-label">Farming Experience (Years)</label>
                <input
                  type="number"
                  min="0"
                  name="farming_experience_years"
                  value={formData.farming_experience_years}
                  onChange={handleChange}
                  className="form-control"
                />
              </div>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="btn btn-primary"
            style={{ padding: '0.9rem', fontSize: '1.05rem', fontWeight: 800, marginTop: '1rem' }}
          >
            {loading ? 'Creating Farm Profile...' : 'Complete Registration & Access Dashboard'}
          </button>
        </form>

        <div style={{ textAlign: 'center', marginTop: '2rem', fontSize: '0.9rem', color: 'var(--earth-muted)' }}>
          Already have an account?{' '}
          <Link to="/login" style={{ color: 'var(--forest-green)', fontWeight: 700 }}>
            Sign In Here
          </Link>
        </div>
      </div>
    </div>
  );
};

export default RegisterFarmer;
