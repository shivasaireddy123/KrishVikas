import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  Sprout,
  CloudSun,
  ScanSearch,
  FlaskConical,
  TrendingUp,
  Landmark,
  Calculator,
  Sparkles,
  LayoutDashboard,
  ShieldCheck,
  User,
  LogOut,
  Menu,
  X,
  ChevronDown
} from 'lucide-react';

const Navbar = () => {
  const { user, isAuthenticated, isFarmer, isOfficer, logout } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [userDropdownOpen, setUserDropdownOpen] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = async () => {
    await logout();
    setUserDropdownOpen(false);
    setMobileMenuOpen(false);
    navigate('/login');
  };

  const navLinks = [
    { name: 'Crops Guide', path: '/crops', icon: Sprout },
    { name: 'Weather', path: '/weather', icon: CloudSun },
    { name: 'Disease AI', path: '/disease-detection', icon: ScanSearch },
    { name: 'Fertilizers', path: '/fertilizers', icon: FlaskConical },
    { name: 'Mandi Prices', path: '/market-prices', icon: TrendingUp },
    { name: 'Govt Schemes', path: '/schemes', icon: Landmark },
    { name: 'Profit Calc', path: '/calculator', icon: Calculator },
    { name: 'Smart Advisory', path: '/recommendations', icon: Sparkles, badge: 'Unique' },
  ];

  const isActive = (path) => location.pathname === path;

  return (
    <header className="navbar-header navbar-glass" style={{
      position: 'sticky',
      top: 0,
      zIndex: 1000,
      borderBottom: '1px solid var(--border-color)',
      boxShadow: '0 4px 20px rgba(35, 78, 50, 0.06)'
    }}>
      <div className="container" style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: '1rem',
        height: '72px'
      }}>
        {/* Brand Logo */}
        <Link to="/" style={{
          display: 'flex',
          alignItems: 'center',
          gap: '0.65rem',
          textDecoration: 'none',
          color: 'var(--earth-dark)',
          flexShrink: 0,
          whiteSpace: 'nowrap'
        }}>
          <div style={{
            width: '42px',
            height: '42px',
            borderRadius: '12px',
            backgroundColor: 'var(--forest-green)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: '#FFFFFF',
            boxShadow: '0 4px 10px rgba(35, 78, 50, 0.25)'
          }}>
            <Sprout size={24} />
          </div>
          <div>
            <div style={{
              fontWeight: 800,
              fontSize: '1.25rem',
              letterSpacing: '-0.02em',
              color: 'var(--forest-green)',
              lineHeight: 1.1
            }}>
              Krishi<span style={{ color: 'var(--terracotta)' }}>Vikas</span>
            </div>
            <div className="brand-subtitle" style={{
              fontSize: '0.7rem',
              color: 'var(--earth-muted)',
              fontWeight: 500,
              textTransform: 'uppercase',
              letterSpacing: '0.05em'
            }}>
              Smart Agriculture Hub
            </div>
          </div>
        </Link>

        {/* Desktop Navigation Links */}
        <nav className="desktop-nav" style={{
          display: 'none',
          alignItems: 'center',
          justifyContent: 'center',
          gap: '0.2rem',
          flexWrap: 'nowrap'
        }}>
          {navLinks.map((link) => {
            const Icon = link.icon;
            const active = isActive(link.path);
            return (
              <Link
                key={link.path}
                to={link.path}
                className={`nav-link-item ${active ? 'is-active' : ''}`}
                style={{
                  fontWeight: active ? 700 : 500,
                  color: active ? 'var(--forest-green)' : 'var(--earth-dark)',
                  backgroundColor: active ? 'var(--forest-light)' : 'transparent',
                }}
              >
                <Icon size={15} style={{ flexShrink: 0 }} />
                <span>{link.name}</span>
                {link.badge && (
                  <span className="shimmer-badge" style={{
                    fontSize: '0.6rem',
                    color: '#FFF',
                    padding: '0.12rem 0.42rem',
                    borderRadius: '999px',
                    fontWeight: 800,
                    textTransform: 'uppercase',
                    letterSpacing: '0.03em'
                  }}>
                    {link.badge}
                  </span>
                )}
              </Link>
            );
          })}
        </nav>

        {/* Right CTA / Auth controls */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', flexShrink: 0 }}>
          {isAuthenticated ? (
            <div style={{ position: 'relative' }}>
              <button
                onClick={() => setUserDropdownOpen(!userDropdownOpen)}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.5rem',
                  padding: '0.4rem 0.75rem',
                  borderRadius: 'var(--radius-full)',
                  border: '1px solid var(--border-color)',
                  backgroundColor: 'var(--bg-muted)',
                  cursor: 'pointer',
                  transition: 'var(--transition)'
                }}
              >
                <div style={{
                  width: '30px',
                  height: '30px',
                  borderRadius: '50%',
                  backgroundColor: isOfficer ? 'var(--info)' : 'var(--forest-green)',
                  color: '#FFFFFF',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontWeight: 700,
                  fontSize: '0.85rem'
                }}>
                  {user?.first_name ? user.first_name[0] : (user?.username ? user.username[0].toUpperCase() : 'U')}
                </div>
                <div style={{ textAlign: 'left', lineHeight: 1.2 }}>
                  <div style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--earth-dark)' }}>
                    {user?.first_name || user?.username}
                  </div>
                  <div style={{ fontSize: '0.65rem', color: isOfficer ? 'var(--info)' : 'var(--forest-green)', fontWeight: 700 }}>
                    {user?.role}
                  </div>
                </div>
                <ChevronDown size={14} color="var(--earth-muted)" />
              </button>

              {/* User Dropdown */}
              {userDropdownOpen && (
                <div className="dropdown-animated" style={{
                  position: 'absolute',
                  right: 0,
                  top: '120%',
                  width: '220px',
                  backgroundColor: '#FFFFFF',
                  borderRadius: 'var(--radius-lg)',
                  border: '1px solid var(--border-color)',
                  boxShadow: 'var(--shadow-lg)',
                  padding: '0.5rem',
                  zIndex: 1050
                }}>
                  {isFarmer && (
                    <>
                      <Link
                        to="/dashboard"
                        onClick={() => setUserDropdownOpen(false)}
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: '0.6rem',
                          padding: '0.6rem 0.8rem',
                          textDecoration: 'none',
                          color: 'var(--earth-dark)',
                          fontSize: '0.88rem',
                          borderRadius: 'var(--radius-md)'
                        }}
                      >
                        <LayoutDashboard size={16} /> Farmer Dashboard
                      </Link>
                      <Link
                        to="/my-crops"
                        onClick={() => setUserDropdownOpen(false)}
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: '0.6rem',
                          padding: '0.6rem 0.8rem',
                          textDecoration: 'none',
                          color: 'var(--earth-dark)',
                          fontSize: '0.88rem',
                          borderRadius: 'var(--radius-md)'
                        }}
                      >
                        <Sprout size={16} /> My Standing Crops
                      </Link>
                    </>
                  )}

                  {isOfficer && (
                    <Link
                      to="/admin-dashboard"
                      onClick={() => setUserDropdownOpen(false)}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '0.6rem',
                        padding: '0.6rem 0.8rem',
                        textDecoration: 'none',
                        color: 'var(--earth-dark)',
                        fontSize: '0.88rem',
                        borderRadius: 'var(--radius-md)'
                      }}
                    >
                      <ShieldCheck size={16} /> Officer Management
                    </Link>
                  )}

                  <Link
                    to="/profile"
                    onClick={() => setUserDropdownOpen(false)}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '0.6rem',
                      padding: '0.6rem 0.8rem',
                      textDecoration: 'none',
                      color: 'var(--earth-dark)',
                      fontSize: '0.88rem',
                      borderRadius: 'var(--radius-md)'
                    }}
                  >
                    <User size={16} /> My Farm Profile
                  </Link>

                  <div style={{ height: '1px', backgroundColor: 'var(--border-color)', margin: '0.4rem 0' }} />

                  <button
                    onClick={handleLogout}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '0.6rem',
                      width: '100%',
                      padding: '0.6rem 0.8rem',
                      background: 'none',
                      border: 'none',
                      color: 'var(--error)',
                      fontSize: '0.88rem',
                      fontWeight: 600,
                      cursor: 'pointer',
                      borderRadius: 'var(--radius-md)',
                      textAlign: 'left'
                    }}
                  >
                    <LogOut size={16} /> Logout
                  </button>
                </div>
              )}
            </div>
          ) : (
            <div className="desktop-auth-btns" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <Link to="/login" className="btn btn-outline" style={{ padding: '0.45rem 0.9rem', fontSize: '0.85rem' }}>
                Login
              </Link>
              <Link to="/register" className="btn btn-primary" style={{ padding: '0.45rem 1rem', fontSize: '0.85rem' }}>
                Register Farmer
              </Link>
            </div>
          )}

          {/* Mobile menu toggle */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="mobile-menu-btn"
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              width: '40px',
              height: '40px',
              borderRadius: 'var(--radius-md)',
              border: '1px solid var(--border-color)',
              background: '#FFF',
              cursor: 'pointer'
            }}
            aria-label="Toggle Navigation Menu"
          >
            {mobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="dropdown-animated" style={{
          backgroundColor: '#FFFFFF',
          borderTop: '1px solid var(--border-color)',
          padding: '1rem 1.25rem 1.5rem',
          boxShadow: 'var(--shadow-lg)'
        }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
            {navLinks.map((link) => {
              const Icon = link.icon;
              return (
                <Link
                  key={link.path}
                  to={link.path}
                  onClick={() => setMobileMenuOpen(false)}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '0.65rem 0.75rem',
                    borderRadius: 'var(--radius-md)',
                    textDecoration: 'none',
                    color: 'var(--earth-dark)',
                    fontSize: '0.95rem',
                    fontWeight: 500,
                    backgroundColor: isActive(link.path) ? 'var(--forest-light)' : 'transparent'
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
                    <Icon size={18} color="var(--forest-green)" />
                    <span>{link.name}</span>
                  </div>
                  {link.badge && (
                    <span style={{
                      fontSize: '0.65rem',
                      backgroundColor: 'var(--accent-gold)',
                      color: '#FFF',
                      padding: '0.15rem 0.4rem',
                      borderRadius: '4px',
                      fontWeight: 700
                    }}>
                      {link.badge}
                    </span>
                  )}
                </Link>
              );
            })}

            {!isAuthenticated && (
              <div className="mobile-auth-actions" style={{
                display: 'flex',
                gap: '0.6rem',
                paddingTop: '0.75rem',
                marginTop: '0.5rem',
                borderTop: '1px solid var(--border-color)'
              }}>
                <Link
                  to="/login"
                  onClick={() => setMobileMenuOpen(false)}
                  className="btn btn-outline"
                  style={{ flex: 1, padding: '0.6rem', fontSize: '0.88rem' }}
                >
                  Login
                </Link>
                <Link
                  to="/register"
                  onClick={() => setMobileMenuOpen(false)}
                  className="btn btn-primary"
                  style={{ flex: 1, padding: '0.6rem', fontSize: '0.88rem' }}
                >
                  Register Farmer
                </Link>
              </div>
            )}
          </div>
        </div>
      )}

      <style>{`
        @media (min-width: 1220px) {
          .desktop-nav {
            display: flex !important;
          }
          .mobile-menu-btn {
            display: none !important;
          }
        }
        @media (max-width: 560px) {
          .brand-subtitle {
            display: none !important;
          }
          .desktop-auth-btns {
            display: none !important;
          }
        }
      `}</style>
    </header>
  );
};

export default Navbar;
