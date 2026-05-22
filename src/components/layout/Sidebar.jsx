import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { 
  LayoutDashboard, 
  Users, 
  Building2, 
  FolderKanban, 
  CheckSquare, 
  CalendarDays, 
  Clock, 
  UserCircle,
  LogOut
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

const Sidebar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  
  const navItems = [
    { name: 'Dashboard', path: '/dashboard', icon: LayoutDashboard },
    { name: 'Employee Management', path: '/employees', icon: Users },
    { name: 'Department Management', path: '/departments', icon: Building2 },
    { name: 'Project Management', path: '/projects', icon: FolderKanban },
    { name: 'Task Management', path: '/tasks', icon: CheckSquare },
    { name: 'Attendance Management', path: '/attendance', icon: CalendarDays },
    { name: 'Leave Management', path: '/leave', icon: Clock },
    { name: 'Profile', path: '/profile', icon: UserCircle }
  ];

  const filteredNavItems = navItems.filter(item => {
    if (user?.role === 'Employee') {
      // Employees see only Dashboard, Tasks, Attendance, Leave, Profile
      return ['/dashboard', '/tasks', '/attendance', '/leave', '/profile'].includes(item.path);
    }
    if (user?.role === 'Manager') {
      // Managers do not see Employee Management
      return item.path !== '/employees';
    }
    // Admins see all sidebar modules
    return true;
  });

  return (
    <aside className="sidebar">
      <div className="sidebar-header" style={{ height: 'auto', minHeight: 'var(--header-height)', padding: '15px 20px', flexDirection: 'column', alignItems: 'flex-start', gap: '8px' }}>
        <div className="d-flex align-items-center">
          <Building2 className="me-2 text-primary" size={20} />
          <span className="fw-bold text-uppercase tracking-wider" style={{ fontSize: '0.8rem', letterSpacing: '0.5px', color: 'var(--primary-color)' }}>
            Integrated Corporate Workflow Platform
          </span>
        </div>
      </div>
      <nav className="sidebar-nav">
        <ul className="list-unstyled mb-0">
          {filteredNavItems.map((item) => {
            const Icon = item.icon;
            return (
              <li key={item.path} className="nav-item">
                <NavLink to={item.path} className="nav-link">
                  <Icon />
                  <span>{item.name}</span>
                </NavLink>
              </li>
            );
          })}
        </ul>
      </nav>
      <div className="p-3 mt-auto">
        <button 
          onClick={() => {
            logout();
            navigate('/login', { replace: true });
          }} 
          className="btn btn-outline-danger w-100 d-flex align-items-center justify-content-center gap-2"
        >
          <LogOut size={18} /> Logout
        </button>
      </div>
    </aside>
  );
};

export default Sidebar;
