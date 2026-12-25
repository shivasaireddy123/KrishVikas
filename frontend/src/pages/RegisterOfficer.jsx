import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { INDIAN_STATES, getDistrictsForState, resolveDistrictForState } from '../data/indiaLocations';
import { ShieldCheck, Mail, Lock, User, Phone, Briefcase } from 'lucide-react';

const RegisterOfficer = () => {
  const [formData, setFormData] = useState({
    email: '',
    username: '',
    first_name: '',
    last_name: '',
    phone_number: '',
    password: '',
    password_confirm: '',
    designation: 'Agriculture Extension Officer',
    department: 'Department of Agriculture & Farmers Welfare',
    jurisdiction_state: 'Maharashtra',
    jurisdiction_district: 'Pune',
    badge_number: ''
  });

  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const { registerOfficer } = useAuth();
  const { success, error: toastError } = useToast();
  const navigate = useNavigate();

  const handleChange = (e) => {
    const { name, value } = e.target;
    if (name === 'jurisdiction_state') {
      setFormData({
        ...formData,
        jurisdiction_state: value,
        jurisdiction_district: resolveDistrictForState(value, ''),
      });
      return;
    }
    setFormData({ ...formData, [name]: value });
  };

  const availableDistricts = getDistrictsForState(formData.jurisdiction_state);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMessage('');

    if (formData.password !== formData.password_confirm) {
      setErrorMessage('Passwords do not match.');
      return;
    }

    setLoading(true);
    try {
      await registerOfficer(formData);
      success('Agricultural Officer account created successfully!');
      navigate('/admin-dashboard');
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
    <div className="container" style={{ padding: '3.5rem 1.5rem', maxWidth: '780px' }}>
      <div style={{
        backgroundColor: '#FFFFFF',
        borderRadius: 'var(--radius-xl)',
        padding: '2.5rem',
        border: '1px solid var(--border-color)',
        boxShadow: 'var(--shadow-xl)'
      }}>
        <div style={{ textAlign: 'center', marginBottom: '2.5rem' }}>
          <div style={{
            width: '52px',
            height: '52px',
            borderRadius: '16px',
            backgroundColor: 'var(--terracotta)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: '#FFFFFF',
            margin: '0 auto 1rem auto'
          }}>
            <ShieldCheck size={28} />
          </div>
          <h2 style={{ fontSize: '2rem', marginBottom: '0.4rem' }}>Agricultural Officer Portal</h2>
          <p style={{ color: 'var(--earth-muted)', fontSize: '0.95rem' }}>
            Register as a verified Agricultural Officer, Extension Scientist, or Mandi Curator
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

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.75rem' }}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '1.25rem' }}>
            <div>
              <label className="form-label">First Name *</label>
              <input type="text" name="first_name" required value={formData.first_name} onChange={handleChange} className="form-control" />
            </div>
            <div>
              <label className="form-label">Last Name *</label>
              <input type="text" name="last_name" required value={formData.last_name} onChange={handleChange} className="form-control" />
            </div>
            <div>
              <label className="form-label">Official Email Address *</label>
              <input type="email" name="email" required value={formData.email} onChange={handleChange} className="form-control" />
            </div>
            <div>
              <label className="form-label">Official Phone / Mobile *</label>
              <input type="tel" name="phone_number" required value={formData.phone_number} onChange={handleChange} className="form-control" />
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '1.25rem' }}>
            <div>
              <label className="form-label">Designation / Role *</label>
              <input type="text" name="designation" required value={formData.designation} onChange={handleChange} className="form-control" />
            </div>
            <div>
              <label className="form-label">Department / Agency *</label>
              <input type="text" name="department" required value={formData.department} onChange={handleChange} className="form-control" />
            </div>
            <div>
              <label className="form-label">Jurisdiction State / UT *</label>
              <select name="jurisdiction_state" required value={formData.jurisdiction_state} onChange={handleChange} className="form-select">
                {INDIAN_STATES.map((st) => (
                  <option key={st} value={st}>{st}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="form-label">Jurisdiction District *</label>
              <select name="jurisdiction_district" required value={formData.jurisdiction_district} onChange={handleChange} className="form-select">
                {availableDistricts.map((dist) => (
                  <option key={dist} value={dist}>{dist}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="form-label">Official ID / Badge Number</label>
              <input type="text" name="badge_number" value={formData.badge_number} onChange={handleChange} placeholder="e.g. AGRI-DAO-2026" className="form-control" />
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '1.25rem' }}>
            <div>
              <label className="form-label">Password *</label>
              <input type="password" name="password" required value={formData.password} onChange={handleChange} placeholder="Min 8 chars, uppercase, symbol" className="form-control" />
            </div>
            <div>
              <label className="form-label">Confirm Password *</label>
              <input type="password" name="password_confirm" required value={formData.password_confirm} onChange={handleChange} className="form-control" />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="btn btn-terracotta"
            style={{ padding: '0.9rem', fontSize: '1rem', fontWeight: 800, marginTop: '0.5rem' }}
          >
            {loading ? 'Registering Officer...' : 'Register Official Account & Enter Management'}
          </button>
        </form>

        <div style={{ textAlign: 'center', marginTop: '2rem', fontSize: '0.9rem', color: 'var(--earth-muted)' }}>
          Looking for farmer registration?{' '}
          <Link to="/register" style={{ color: 'var(--forest-green)', fontWeight: 700 }}>
            Register as a Farmer
          </Link>
        </div>
      </div>
    </div>
  );
};

export default RegisterOfficer;
