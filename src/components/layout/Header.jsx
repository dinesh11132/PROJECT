import React from 'react';
import { useAuth } from '../../context/AuthContext';
import { Bell } from 'lucide-react';

const Header = () => {
  const { user } = useAuth();
  
  return (
    <header className="top-header justify-content-end">
      <div className="d-flex align-items-center gap-4">
        <button className="btn btn-link text-dark p-0 position-relative">
          <Bell size={22} />
          <span className="position-absolute top-0 start-100 translate-middle p-1 bg-danger border border-light rounded-circle">
            <span className="visually-hidden">New alerts</span>
          </span>
        </button>
        
        <div className="d-flex align-items-center gap-2">
          <div className="text-end d-none d-md-block">
            <div className="fw-semibold lh-1">{user?.name || 'User'}</div>
            <small className="text-muted-custom">{user?.role || 'Role'}</small>
          </div>
          <div className="avatar">
            {user?.name ? user.name.charAt(0) : 'U'}
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;
