import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { authAPI } from '../services/api';
import {
  INDIAN_STATES,
  getDistrictsForState,
  resolveStateName,
  resolveDistrictForState,
} from '../data/indiaLocations';
import {
  User,
  Mail,
  Phone,
  MapPin,
  Layers,
  Droplets,
  Lock,
  CheckCircle2,
  AlertCircle,
  ShieldCheck,
  Sprout,
  Save,
  Check
} from 'lucide-react';

const SOIL_CHOICES = [
  { value: 'ALLUVIAL', label: 'Alluvial Soil' },
  { value: 'BLACK', label: 'Black Cotton Soil' },
  { value: 'RED', label: 'Red Soil' },
  { value: 'LATERITE', label: 'Laterite Soil' },
  { value: 'CLAY', label: 'Clay Soil' },
  { value: 'SANDY', label: 'Sandy Loam' },
  { value: 'LOAMY', label: 'Loamy Soil' },
];

const WATER_SOURCE_CHOICES = [
  { value: 'CANAL', label: 'Canal Irrigation' },
  { value: 'BOREWELL', label: 'Borewell / Tube Well' },
  { value: 'RAINFED', label: 'Rainfed / Monsoon' },
  { value: 'DRIP', label: 'Drip / Sprinkler System' },
];

const Profile = () => {
  const { user, refreshProfile, isFarmer, isOfficer } = useAuth();
  const { success, error: toastError } = useToast();

  const [personalForm, setPersonalForm] = useState({
    first_name: '',
    last_name: '',
    phone_number: '',
  });

  const [farmerForm, setFarmerForm] = useState({
    state: 'Maharashtra',
    district: 'Pune',
    village: '',
    total_land_acres: '3.0',
    soil_type: 'BLACK',
    primary_water_source: 'BOREWELL',
    farming_experience_years: '5',
  });

  const [officerForm, setOfficerForm] = useState({
    designation: '',
    department: '',
    jurisdiction_state: '',
    jurisdiction_district: '',
    badge_number: '',
  });

  const [passwordForm, setPasswordForm] = useState({
    old_password: '',
    new_password: '',
    new_password_confirm: '',
  });

  const [savingProfile, setSavingProfile] = useState(false);
  const [savingPassword, setSavingPassword] = useState(false);
  const [passwordError, setPasswordError] = useState('');

  useEffect(() => {
    if (user) {
      setPersonalForm({
        first_name: user.first_name || '',
        last_name: user.last_name || '',
        phone_number: user.phone_number || '',
      });

      if (user.farmer_profile) {
        const resolvedState = resolveStateName(user.farmer_profile.state || 'Maharashtra');
        setFarmerForm({
          state: resolvedState,
          district: resolveDistrictForState(resolvedState, user.farmer_profile.district || 'Pune'),
          village: user.farmer_profile.village || '',
          total_land_acres: String(user.farmer_profile.total_land_acres ?? '3.0'),
          soil_type: user.farmer_profile.soil_type || 'BLACK',
          primary_water_source: user.farmer_profile.primary_water_source || 'BOREWELL',
          farming_experience_years: String(user.farmer_profile.farming_experience_years ?? '5'),
        });
      }

      if (user.officer_profile) {
        const resolvedOffState = resolveStateName(user.officer_profile.jurisdiction_state || 'Maharashtra');
        setOfficerForm({
          designation: user.officer_profile.designation || '',
          department: user.officer_profile.department || '',
          jurisdiction_state: resolvedOffState,
          jurisdiction_district: resolveDistrictForState(resolvedOffState, user.officer_profile.jurisdiction_district || 'Pune'),
          badge_number: user.officer_profile.badge_number || '',
        });
      }
    }
  }, [user]);

  const handleProfileSave = async (e) => {
    e.preventDefault();
    setSavingProfile(true);
    try {
      const payload = {
        ...personalForm,
      };
      if (isFarmer && user?.farmer_profile) {
        payload.farmer_profile = {
          ...farmerForm,
          total_land_acres: parseFloat(farmerForm.total_land_acres) || 1.0,
          farming_experience_years: parseInt(farmerForm.farming_experience_years, 10) || 0,
        };
      }
      if (isOfficer && user?.officer_profile) {
        payload.officer_profile = { ...officerForm };
      }

      await authAPI.updateProfile(payload);
      await refreshProfile();
      success('Profile updated successfully!');
    } catch (err) {
      const errors = err.response?.data?.errors;
      let msg = 'Failed to update profile.';
      if (errors && typeof errors === 'object') {
        const firstKey = Object.keys(errors)[0];
        const firstVal = errors[firstKey];
        msg = `${firstKey}: ${Array.isArray(firstVal) ? firstVal[0] : firstVal}`;
      }
      toastError(msg);
    } finally {
      setSavingProfile(false);
    }
  };

  // Password validation rules matching backend
  const pwd = passwordForm.new_password;
  const hasMinLen = pwd.length >= 8;
  const hasUpper = /[A-Z]/.test(pwd);
  const hasLower = /[a-z]/.test(pwd);
  const hasDigit = /\d/.test(pwd);
  const hasSpecial = /[@$!%*?&#^()_+\-=\[\]{}|;:,.<>]/.test(pwd);
  const isStrong = hasMinLen && hasUpper && hasLower && hasDigit && hasSpecial;

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    setPasswordError('');

    if (!isStrong) {
      setPasswordError('New password must meet all complexity requirements.');
      return;
    }
    if (passwordForm.new_password !== passwordForm.new_password_confirm) {
      setPasswordError('New password and confirmation do not match.');
      return;
    }

    setSavingPassword(true);
    try {
      await authAPI.changePassword(passwordForm);
      setPasswordForm({ old_password: '', new_password: '', new_password_confirm: '' });
      success('Password changed successfully!');
    } catch (err) {
      const errors = err.response?.data?.errors;
      let msg = 'Failed to change password.';
      if (errors && typeof errors === 'object') {
        const firstKey = Object.keys(errors)[0];
        const firstVal = errors[firstKey];
        msg = Array.isArray(firstVal) ? firstVal[0] : String(firstVal);
      }
      setPasswordError(msg);
      toastError(msg);
    } finally {
      setSavingPassword(false);
    }
  };

  return (
    <div className="container" style={{ padding: '3rem 1.5rem 5rem' }}>
      {/* Header */}
      <div style={{
        display: 'flex',
        flexWrap: 'wrap',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: '1rem',
        marginBottom: '2.25rem'
      }}>
        <div>
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', color: 'var(--forest-green)', fontSize: '0.82rem', fontWeight: 700, textTransform: 'uppercase', marginBottom: '0.35rem' }}>
            <User size={15} /> Account &amp; Farm Profile
          </div>
          <h1 style={{ fontSize: '2.35rem', marginBottom: '0.25rem' }}>
            {user?.first_name ? `${user.first_name} ${user.last_name || ''}` : user?.username}
          </h1>
          <p style={{ fontSize: '0.92rem' }}>
            Keep your location, soil, and irrigation details accurate for better personalized recommendations.
          </p>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', flexWrap: 'wrap' }}>
          <span className="badge badge-primary" style={{ padding: '0.45rem 0.9rem', fontSize: '0.82rem' }}>
            <ShieldCheck size={14} /> {user?.role || 'USER'}
          </span>
          {user?.is_email_verified ? (
            <span className="badge badge-success" style={{ padding: '0.45rem 0.9rem', fontSize: '0.82rem' }}>
              <CheckCircle2 size={14} /> Email Verified
            </span>
          ) : (
            <Link to="/verify-email" className="badge badge-warning" style={{ padding: '0.45rem 0.9rem', fontSize: '0.82rem', textDecoration: 'none' }}>
              <AlertCircle size={14} /> Verify Email
            </Link>
          )}
        </div>
      </div>

      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 300px), 1fr))',
        gap: '2rem',
        alignItems: 'start'
      }}>
        {/* Personal + Role Profile Form */}
        <form onSubmit={handleProfileSave} className="card" style={{ padding: '2rem' }}>
          <h2 style={{ fontSize: '1.5rem', marginBottom: '1.25rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Sprout size={22} color="var(--forest-green)" /> Personal &amp; Farm Information
          </h2>

          <div className="form-group">
            <label className="form-label" htmlFor="profile-email">
              <Mail size={14} style={{ verticalAlign: 'middle', marginRight: '0.3rem' }} />
              Email Address
            </label>
            <input
              id="profile-email"
              type="email"
              className="form-input"
              value={user?.email || ''}
              disabled
              style={{ backgroundColor: 'var(--bg-muted)', cursor: 'not-allowed' }}
            />
          </div>

          <div className="form-grid-2">
            <div className="form-group">
              <label className="form-label" htmlFor="profile-first-name">First Name</label>
              <input
                id="profile-first-name"
                type="text"
                className="form-input"
                value={personalForm.first_name}
                onChange={(e) => setPersonalForm({ ...personalForm, first_name: e.target.value })}
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="profile-last-name">Last Name</label>
              <input
                id="profile-last-name"
                type="text"
                className="form-input"
                value={personalForm.last_name}
                onChange={(e) => setPersonalForm({ ...personalForm, last_name: e.target.value })}
              />
            </div>
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="profile-phone">
              <Phone size={14} style={{ verticalAlign: 'middle', marginRight: '0.3rem' }} />
              Phone Number
            </label>
            <input
              id="profile-phone"
              type="tel"
              className="form-input"
              value={personalForm.phone_number}
              onChange={(e) => setPersonalForm({ ...personalForm, phone_number: e.target.value })}
              placeholder="+91 9876543210"
            />
          </div>

          {/* Farmer-Specific Fields */}
          {isFarmer && user?.farmer_profile && (
            <div style={{ borderTop: '1px solid var(--border-color)', marginTop: '1.25rem', paddingTop: '1.25rem' }}>
              <h3 style={{ fontSize: '1.2rem', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
                <MapPin size={18} color="var(--terracotta)" /> Location &amp; Agronomic Setup
              </h3>

              <div className="form-grid-2">
                <div className="form-group">
                  <label className="form-label" htmlFor="farmer-state">State / UT</label>
                  <select
                    id="farmer-state"
                    className="form-select"
                    value={farmerForm.state}
                    onChange={(e) => {
                      const nextState = e.target.value;
                      setFarmerForm({
                        ...farmerForm,
                        state: nextState,
                        district: resolveDistrictForState(nextState, ''),
                      });
                    }}
                    required
                  >
                    {INDIAN_STATES.map((st) => (
                      <option key={st} value={st}>{st}</option>
                    ))}
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label" htmlFor="farmer-district">District</label>
                  <select
                    id="farmer-district"
                    className="form-select"
                    value={farmerForm.district}
                    onChange={(e) => setFarmerForm({ ...farmerForm, district: e.target.value })}
                    required
                  >
                    {getDistrictsForState(farmerForm.state).map((dist) => (
                      <option key={dist} value={dist}>{dist}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="form-grid-2">
                <div className="form-group">
                  <label className="form-label" htmlFor="farmer-village">Village / Taluka</label>
                  <input
                    id="farmer-village"
                    type="text"
                    className="form-input"
                    value={farmerForm.village}
                    onChange={(e) => setFarmerForm({ ...farmerForm, village: e.target.value })}
                  />
                </div>
                <div className="form-group">
                  <label className="form-label" htmlFor="farmer-acres">Total Land (Acres)</label>
                  <input
                    id="farmer-acres"
                    type="number"
                    step="0.1"
                    min="0.1"
                    className="form-input"
                    value={farmerForm.total_land_acres}
                    onChange={(e) => setFarmerForm({ ...farmerForm, total_land_acres: e.target.value })}
                    required
                  />
                </div>
              </div>

              <div className="form-grid-2">
                <div className="form-group">
                  <label className="form-label" htmlFor="farmer-soil">
                    <Layers size={14} style={{ verticalAlign: 'middle', marginRight: '0.25rem' }} />
                    Soil Type
                  </label>
                  <select
                    id="farmer-soil"
                    className="form-select"
                    value={farmerForm.soil_type}
                    onChange={(e) => setFarmerForm({ ...farmerForm, soil_type: e.target.value })}
                  >
                    {SOIL_CHOICES.map((c) => (
                      <option key={c.value} value={c.value}>{c.label}</option>
                    ))}
                  </select>
                </div>

                <div className="form-group">
                  <label className="form-label" htmlFor="farmer-water">
                    <Droplets size={14} style={{ verticalAlign: 'middle', marginRight: '0.25rem' }} />
                    Water Source
                  </label>
                  <select
                    id="farmer-water"
                    className="form-select"
                    value={farmerForm.primary_water_source}
                    onChange={(e) => setFarmerForm({ ...farmerForm, primary_water_source: e.target.value })}
                  >
                    {WATER_SOURCE_CHOICES.map((c) => (
                      <option key={c.value} value={c.value}>{c.label}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="farmer-exp">Farming Experience (Years)</label>
                <input
                  id="farmer-exp"
                  type="number"
                  min="0"
                  className="form-input"
                  value={farmerForm.farming_experience_years}
                  onChange={(e) => setFarmerForm({ ...farmerForm, farming_experience_years: e.target.value })}
                />
              </div>
            </div>
          )}

          {/* Officer-Specific Fields */}
          {isOfficer && user?.officer_profile && (
            <div style={{ borderTop: '1px solid var(--border-color)', marginTop: '1.25rem', paddingTop: '1.25rem' }}>
              <h3 style={{ fontSize: '1.2rem', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
                <ShieldCheck size={18} color="var(--terracotta)" /> Officer Jurisdiction Details
              </h3>

              <div className="form-group">
                <label className="form-label" htmlFor="officer-designation">Designation</label>
                <input
                  id="officer-designation"
                  type="text"
                  className="form-input"
                  value={officerForm.designation}
                  onChange={(e) => setOfficerForm({ ...officerForm, designation: e.target.value })}
                />
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="officer-dept">Department</label>
                <input
                  id="officer-dept"
                  type="text"
                  className="form-input"
                  value={officerForm.department}
                  onChange={(e) => setOfficerForm({ ...officerForm, department: e.target.value })}
                />
              </div>

              <div className="form-grid-2">
                <div className="form-group">
                  <label className="form-label" htmlFor="officer-state">Jurisdiction State / UT</label>
                  <select
                    id="officer-state"
                    className="form-select"
                    value={officerForm.jurisdiction_state}
                    onChange={(e) => {
                      const nextState = e.target.value;
                      setOfficerForm({
                        ...officerForm,
                        jurisdiction_state: nextState,
                        jurisdiction_district: resolveDistrictForState(nextState, ''),
                      });
                    }}
                  >
                    {INDIAN_STATES.map((st) => (
                      <option key={st} value={st}>{st}</option>
                    ))}
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label" htmlFor="officer-district">Jurisdiction District</label>
                  <select
                    id="officer-district"
                    className="form-select"
                    value={officerForm.jurisdiction_district}
                    onChange={(e) => setOfficerForm({ ...officerForm, jurisdiction_district: e.target.value })}
                  >
                    {getDistrictsForState(officerForm.jurisdiction_state).map((dist) => (
                      <option key={dist} value={dist}>{dist}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="officer-badge">Badge / Employee ID</label>
                <input
                  id="officer-badge"
                  type="text"
                  className="form-input"
                  value={officerForm.badge_number}
                  onChange={(e) => setOfficerForm({ ...officerForm, badge_number: e.target.value })}
                />
              </div>
            </div>
          )}

          <button type="submit" disabled={savingProfile} className="btn btn-primary" style={{ marginTop: '0.5rem' }}>
            <Save size={16} />
            {savingProfile ? 'Saving Changes...' : 'Save Profile Changes'}
          </button>
        </form>

        {/* Security & Change Password Card */}
        <div className="card" style={{ padding: '2rem' }}>
          <h2 style={{ fontSize: '1.5rem', marginBottom: '0.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Lock size={22} color="var(--terracotta)" /> Security &amp; Password
          </h2>
          <p style={{ fontSize: '0.88rem', marginBottom: '1.5rem' }}>
            Update your account password periodically to keep your farm records and advisories secure.
          </p>

          {passwordError && (
            <div style={{
              backgroundColor: 'var(--error-bg)',
              color: 'var(--error)',
              padding: '0.85rem 1rem',
              borderRadius: 'var(--radius-md)',
              marginBottom: '1.25rem',
              fontSize: '0.85rem',
              display: 'flex',
              alignItems: 'center',
              gap: '0.5rem'
            }}>
              <AlertCircle size={16} />
              <span>{passwordError}</span>
            </div>
          )}

          <form onSubmit={handlePasswordChange}>
            <div className="form-group">
              <label className="form-label" htmlFor="old-password">Current Password</label>
              <input
                id="old-password"
                type="password"
                className="form-input"
                value={passwordForm.old_password}
                onChange={(e) => setPasswordForm({ ...passwordForm, old_password: e.target.value })}
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="new-password">New Password</label>
              <input
                id="new-password"
                type="password"
                className="form-input"
                value={passwordForm.new_password}
                onChange={(e) => setPasswordForm({ ...passwordForm, new_password: e.target.value })}
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="new-password-confirm">Confirm New Password</label>
              <input
                id="new-password-confirm"
                type="password"
                className="form-input"
                value={passwordForm.new_password_confirm}
                onChange={(e) => setPasswordForm({ ...passwordForm, new_password_confirm: e.target.value })}
                required
              />
            </div>

            {/* Password Strength Checklist */}
            <div style={{
              backgroundColor: 'var(--bg-muted)',
              padding: '0.9rem 1rem',
              borderRadius: 'var(--radius-md)',
              marginBottom: '1.5rem',
              fontSize: '0.8rem'
            }}>
              <div style={{ fontWeight: 700, marginBottom: '0.45rem', color: 'var(--earth-dark)' }}>
                Password Requirements:
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.3rem 0.75rem' }}>
                {[
                  { ok: hasMinLen, text: '8+ characters' },
                  { ok: hasUpper, text: 'Uppercase (A-Z)' },
                  { ok: hasLower, text: 'Lowercase (a-z)' },
                  { ok: hasDigit, text: 'Number (0-9)' },
                  { ok: hasSpecial, text: 'Special (@$!%*?&...)' },
                  {
                    ok: pwd.length > 0 && pwd === passwordForm.new_password_confirm,
                    text: 'Passwords match'
                  },
                ].map((rule, idx) => (
                  <div key={idx} style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.35rem',
                    color: rule.ok ? 'var(--success)' : 'var(--earth-muted)',
                    fontWeight: rule.ok ? 600 : 400
                  }}>
                    <Check size={13} />
                    <span>{rule.text}</span>
                  </div>
                ))}
              </div>
            </div>

            <button type="submit" disabled={savingPassword} className="btn btn-terracotta">
              <Lock size={15} />
              {savingPassword ? 'Updating Password...' : 'Change Password'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default Profile;
