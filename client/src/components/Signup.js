import React, { useState } from 'react';
import { useAuth } from '../AuthContext';
import './Signup.css';

const ORIGINS = [
  {
    key: 'heiress',
    name: 'The Heiress',
    desc: '£10,000 a year and the expectations of all of society. Everyone wants your fortune; who wants you?',
    stats: { Reputation: 5, Fortune: 8, Prudence: 4, Sensibility: 5, Wit: 3 },
  },
  {
    key: 'companion',
    name: 'The Companion',
    desc: 'Employed to be agreeable, you accompany a lady of means through the Season. You see everything, know everyone\'s secrets, and are presumed to have no ambitions of your own.',
    stats: { Reputation: 4, Fortune: 2, Prudence: 3, Sensibility: 4, Wit: 7 },
  },
  {
    key: 'poor_relation',
    name: 'The Poor Relation',
    desc: 'Dependent on the goodwill of others, you must navigate society with nothing but your sensibility and quiet cunning.',
    stats: { Reputation: 3, Fortune: 1, Prudence: 6, Sensibility: 7, Wit: 4 },
  },
  {
    key: 'newcomer',
    name: 'The Newcomer',
    desc: 'Newly arrived in Hartfield, your past is unknown. A blank slate — or a carefully guarded secret?',
    stats: { Reputation: 3, Fortune: 3, Prudence: 5, Sensibility: 5, Wit: 5 },
  },
];

function Signup({ onSwitchToLogin }) {
  const { signup } = useAuth();
  const [origin, setOrigin] = useState('');
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!origin) {
      setError('Please choose your origin.');
      return;
    }
    setError('');
    setSubmitting(true);
    try {
      await signup({ username, email, password, displayName, origin });
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to create account. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="signup-container">
      <div className="signup-card">
        <h1 className="signup-title">The Season</h1>
        <p className="signup-subtitle">Choose your place in society</p>

        {error && <div className="signup-error">{error}</div>}

        <h2 className="signup-section-label">Your Origin</h2>
        <div className="origin-grid">
          {ORIGINS.map((o) => (
            <div
              key={o.key}
              className={`origin-card${origin === o.key ? ' selected' : ''}`}
              onClick={() => setOrigin(o.key)}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => e.key === 'Enter' && setOrigin(o.key)}
            >
              <div className="origin-card-name">{o.name}</div>
              <div className="origin-card-desc">{o.desc}</div>
              <div className="origin-stats">
                {Object.entries(o.stats).map(([k, v]) => (
                  <span key={k} className="origin-stat">{k} {v}</span>
                ))}
              </div>
            </div>
          ))}
        </div>

        <form className="signup-form" onSubmit={handleSubmit}>
          <div className="signup-form-row">
            <div className="form-group">
              <label htmlFor="signup-username">Username</label>
              <input
                id="signup-username"
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="darcy1813"
                required
              />
            </div>
            <div className="form-group">
              <label htmlFor="signup-displayName">Display Name</label>
              <input
                id="signup-displayName"
                type="text"
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                placeholder="Mr. Fitzwilliam Darcy"
                required
              />
            </div>
          </div>
          <div className="signup-form-row">
            <div className="form-group">
              <label htmlFor="signup-email">Email</label>
              <input
                id="signup-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="your@email.com"
                required
              />
            </div>
            <div className="form-group">
              <label htmlFor="signup-password">Password</label>
              <input
                id="signup-password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                required
              />
            </div>
          </div>
          <button className="signup-button" type="submit" disabled={submitting}>
            {submitting ? 'Entering Society...' : 'Begin the Season'}
          </button>
        </form>

        <div className="signup-switch">
          Already have an account?{' '}
          <button onClick={onSwitchToLogin}>Sign in</button>
        </div>
      </div>
    </div>
  );
}

export default Signup;
