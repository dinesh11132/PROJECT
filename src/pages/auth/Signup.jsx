import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { Building2 } from 'lucide-react';

const Signup = () => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { signup } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await signup(name, email, password);
      setSuccess(true);
      setTimeout(() => {
        navigate('/login');
      }, 1800);
    } catch (err) {
      setError(err?.response?.data || err.message || 'Registration failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-wrapper">
      <div className="card auth-card">
        <div className="text-center mb-4">
          <div className="d-inline-flex align-items-center justify-content-center bg-primary text-white p-3 rounded-circle mb-3">
            <Building2 size={32} />
          </div>
          <h4 className="fw-bold text-dark px-2" style={{ lineHeight: '1.3', letterSpacing: '-0.3px' }}>
            Integrated Corporate Workflow Platform
          </h4>
          <p className="text-muted small mt-2">Create Employee Account</p>
        </div>

        {success && (
          <div className="alert alert-success border-0 text-center py-2 mb-3" style={{ borderRadius: '10px' }}>
            ✅ Account created! Redirecting to login...
          </div>
        )}

        {error && (
          <div className="alert alert-danger border-0 py-2 mb-3" style={{ borderRadius: '10px' }}>
            ⚠️ {error}
          </div>
        )}
        
        <form onSubmit={handleSubmit}>
          <div className="mb-3">
            <label className="form-label fw-medium">Full Name</label>
            <input 
              type="text" 
              className="form-control form-control-lg bg-light border-0" 
              placeholder="e.g. Peter Parker"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
          </div>

          <div className="mb-3">
            <label className="form-label fw-medium">Email address</label>
            <input 
              type="email" 
              className="form-control form-control-lg bg-light border-0" 
              placeholder="name@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>
          
          <div className="mb-4">
            <label className="form-label fw-medium">Password</label>
            <input 
              type="password" 
              className="form-control form-control-lg bg-light border-0" 
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>

          <div className="alert alert-info border-0 p-3 mb-4 small text-primary" style={{ borderRadius: '10px', backgroundColor: '#eef6ff' }}>
            ℹ️ <strong>Note:</strong> All credentials registered here will be created with the <strong>Employee Role</strong>.
          </div>
          
          <button type="submit" className="btn btn-primary btn-lg w-100 fw-medium mb-3" disabled={loading}>
            {loading ? (
              <><span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>Registering...</>
            ) : 'Register Account'}
          </button>

          <button 
            type="button" 
            className="btn btn-light btn-lg w-100 fw-medium"
            onClick={() => navigate('/login')}
          >
            Cancel & Back
          </button>
        </form>
      </div>
    </div>
  );
};

export default Signup;
