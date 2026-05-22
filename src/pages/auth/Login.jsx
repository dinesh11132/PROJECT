import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { Building2 } from 'lucide-react';

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('Employee');
  const { login } = useAuth();
  const navigate = useNavigate();
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      const success = await login(email, password, role);
      if (success) {
        navigate('/dashboard');
      }
    } catch (err) {
      setError(err.message || 'Invalid email or password.');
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
          <p className="text-muted small mt-2">Sign in to your account</p>
        </div>

        {error && (
          <div className="alert alert-danger border-0 text-center py-2 mb-3 small fw-medium" style={{ borderRadius: '10px' }}>
            ⚠️ {error}
          </div>
        )}
        
        <form onSubmit={handleSubmit}>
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
          
          <div className="mb-3">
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

          <div className="mb-4">
            <label className="form-label fw-medium">Role</label>
            <select 
              className="form-select form-select-lg bg-light border-0"
              value={role}
              onChange={(e) => setRole(e.target.value)}
            >
              <option value="Admin">Admin</option>
              <option value="Manager">Manager</option>
              <option value="Employee">Employee</option>
            </select>
          </div>
          
          <div className="d-flex justify-content-between align-items-center mb-4">
            <div className="form-check">
              <input type="checkbox" className="form-check-input" id="remember" />
              <label className="form-check-label text-muted" htmlFor="remember">Remember me</label>
            </div>
            <a href="#" className="text-primary text-decoration-none fw-medium" onClick={(e) => { e.preventDefault(); navigate('/signup'); }}>Forgot password? / Sign Up</a>
          </div>
          
          <button type="submit" className="btn btn-primary btn-lg w-100 fw-medium">
            Sign In
          </button>
        </form>
        
        <div className="mt-4 border-top pt-3">
          <p className="text-center text-muted small mb-2">Or select a role to auto-fill:</p>
          <div className="d-flex justify-content-center gap-2">
            <button 
              type="button" 
              className="btn btn-sm btn-outline-primary"
              onClick={() => {
                setEmail('admin@cms.com');
                setPassword('admin123');
                setRole('Admin');
              }}
            >
              Admin
            </button>
            <button 
              type="button" 
              className="btn btn-sm btn-outline-primary"
              onClick={() => {
                setEmail('manager@cms.com');
                setPassword('manager123');
                setRole('Manager');
              }}
            >
              Manager
            </button>
            <button 
              type="button" 
              className="btn btn-sm btn-outline-primary"
              onClick={() => {
                setEmail('employee@cms.com');
                setPassword('emp123');
                setRole('Employee');
              }}
            >
              Employee
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;
