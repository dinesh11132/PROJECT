import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { User, Mail, Briefcase, Shield, Key, Phone, Save, Edit3, X } from 'lucide-react';

const Profile = () => {
  const { user, updateProfile, loginHistory } = useAuth();
  const myHistory = (loginHistory || []).filter(h => h.email.toLowerCase() === user?.email?.toLowerCase());
  const [isEditing, setIsEditing] = useState(false);
  const [name, setName] = useState(user?.name || '');
  const [email, setEmail] = useState(user?.email || '');
  const [phone, setPhone] = useState(user?.phoneNumber || '');
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [message, setMessage] = useState('');

  const handleUpdateProfile = (e) => {
    e.preventDefault();
    updateProfile({ name, email, phoneNumber: phone });
    setMessage('Profile updated successfully!');
    setIsEditing(false);
    setTimeout(() => setMessage(''), 3000);
  };

  const handlePasswordChange = (e) => {
    e.preventDefault();
    if (newPassword !== confirmPassword) {
      alert('Passwords do not match!');
      return;
    }
    setMessage('Password changed successfully (simulated)!');
    setCurrentPassword('');
    setNewPassword('');
    setConfirmPassword('');
    setTimeout(() => setMessage(''), 3000);
  };
  
  return (
    <div className="container-fluid p-0">
      <h2 className="fw-bold mb-4">My Profile</h2>
      
      {message && (
        <div className="alert alert-success alert-dismissible fade show rounded-3 mb-4" role="alert">
          {message}
        </div>
      )}

      <div className="row">
        <div className="col-lg-4 mb-4 mb-lg-0">
          <div className="card text-center">
            <div className="card-body py-5">
              <div className="avatar mx-auto mb-4" style={{width: 100, height: 100, fontSize: '2.5rem'}}>
                {user?.name ? user.name.charAt(0) : 'U'}
              </div>
              <h4 className="fw-bold mb-1">{user?.name || 'User Name'}</h4>
              <p className="text-muted mb-3">{user?.role || 'Employee'}</p>
              <button 
                className="btn btn-outline-primary w-100 d-flex align-items-center justify-content-center gap-2"
                onClick={() => setIsEditing(!isEditing)}
              >
                {isEditing ? <><X size={16}/> Cancel Edit</> : <><Edit3 size={16}/> Edit Profile</>}
              </button>
            </div>
          </div>
        </div>
        
        <div className="col-lg-8">
          <div className="card mb-4">
            <div className="card-body p-4">
              <h5 className="fw-bold border-bottom pb-3 mb-4">Personal Information</h5>
              
              {isEditing ? (
                <form onSubmit={handleUpdateProfile}>
                  <div className="row mb-3">
                    <div className="col-md-6 mb-3 mb-md-0">
                      <label className="form-label fw-semibold text-muted small"><User size={14} className="me-1"/> Full Name</label>
                      <input 
                        type="text" 
                        className="form-control bg-light border-0" 
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        required
                      />
                    </div>
                    <div className="col-md-6">
                      <label className="form-label fw-semibold text-muted small"><Mail size={14} className="me-1"/> Email Address</label>
                      <input 
                        type="email" 
                        className="form-control bg-light border-0" 
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        required
                      />
                    </div>
                  </div>
                  
                  <div className="row mb-3">
                    <div className="col-md-6">
                      <label className="form-label fw-semibold text-muted small"><Phone size={14} className="me-1"/> Phone Number</label>
                      <input 
                        type="text" 
                        className="form-control bg-light border-0" 
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                      />
                    </div>
                    <div className="col-md-6">
                      <label className="text-muted small mb-1 d-block"><Shield size={14} className="me-1"/> Role</label>
                      <div className="fw-medium text-muted mt-2">{user?.role || 'Employee'}</div>
                    </div>
                  </div>
                  
                  <button type="submit" className="btn btn-primary d-flex align-items-center gap-2 mt-2">
                    <Save size={16} /> Save Changes
                  </button>
                </form>
              ) : (
                <>
                  <div className="row mb-4">
                    <div className="col-md-6 mb-3 mb-md-0">
                      <label className="text-muted small mb-1 d-block"><User size={14} className="me-1"/> Full Name</label>
                      <div className="fw-medium">{user?.name || 'User Name'}</div>
                    </div>
                    <div className="col-md-6">
                      <label className="text-muted small mb-1 d-block"><Mail size={14} className="me-1"/> Email Address</label>
                      <div className="fw-medium">{user?.email || 'user@example.com'}</div>
                    </div>
                  </div>
                  
                  <div className="row">
                    <div className="col-md-6 mb-3 mb-md-0">
                      <label className="text-muted small mb-1 d-block"><Phone size={14} className="me-1"/> Phone Number</label>
                      <div className="fw-medium">{user?.phoneNumber || '555-0100'}</div>
                    </div>
                    <div className="col-md-6">
                      <label className="text-muted small mb-1 d-block"><Shield size={14} className="me-1"/> Role/Permission Level</label>
                      <div className="fw-medium">{user?.role || 'Employee'}</div>
                    </div>
                  </div>
                </>
              )}
            </div>
          </div>

          <div className="card mb-4">
            <div className="card-body p-4">
              <h5 className="fw-bold border-bottom pb-3 mb-4">Login & Logout History</h5>
              <div className="table-responsive" style={{ maxHeight: '300px', overflowY: 'auto' }}>
                <table className="table table-hover mb-0">
                  <thead className="table-light">
                    <tr>
                      <th>Login Time</th>
                      <th>Logout Time</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {myHistory.length === 0 ? (
                      <tr>
                        <td colSpan="3" className="text-center text-muted py-3">No login history found.</td>
                      </tr>
                    ) : (
                      myHistory.map(h => (
                        <tr key={h.id}>
                          <td>{h.loginTime}</td>
                          <td>{h.logoutTime}</td>
                          <td>
                            <span className={`badge ${h.logoutTime === 'Active' ? 'bg-success-subtle text-success' : 'bg-secondary-subtle text-secondary'}`}>
                              {h.logoutTime === 'Active' ? 'Active' : 'Logged Out'}
                            </span>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
          
          <div className="card border-0 bg-light">
            <div className="card-body p-4">
              <div className="d-flex align-items-center gap-3 mb-3">
                <div className="bg-white p-2 rounded-circle shadow-sm">
                  <Key size={20} className="text-primary" />
                </div>
                <h5 className="fw-bold mb-0">Change Password</h5>
              </div>
              <p className="text-muted small mb-3">Update your password regularly to keep your account secure.</p>
              <form onSubmit={handlePasswordChange}>
                <div className="mb-3">
                  <input 
                    type="password" 
                    placeholder="Current Password" 
                    className="form-control bg-white border-0" 
                    value={currentPassword}
                    onChange={(e) => setCurrentPassword(e.target.value)}
                    required
                  />
                </div>
                <div className="row mb-3">
                  <div className="col-6">
                    <input 
                      type="password" 
                      placeholder="New Password" 
                      className="form-control bg-white border-0" 
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      required
                    />
                  </div>
                  <div className="col-6">
                    <input 
                      type="password" 
                      placeholder="Confirm New Password" 
                      className="form-control bg-white border-0" 
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      required
                    />
                  </div>
                </div>
                <button type="submit" className="btn btn-primary">Update Password</button>
              </form>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Profile;
