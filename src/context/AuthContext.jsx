import React, { createContext, useState, useContext } from 'react';
// AuthContext: manages login/logout/signup state with localStorage persistence
// and optional Spring Boot backend sync.
import api from '../services/api';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    const savedUser = localStorage.getItem('user');
    return savedUser ? JSON.parse(savedUser) : null;
  });

  const [registeredUsers, setRegisteredUsers] = useState(() => {
    const saved = localStorage.getItem('registered_users');
    return saved ? JSON.parse(saved) : [];
  });

  const [loginHistory, setLoginHistory] = useState(() => {
    const saved = localStorage.getItem('auth_history');
    return saved ? JSON.parse(saved) : [];
  });

  const recordLogin = (email, name) => {
    const cleanEmail = email.toLowerCase();
    const newEntry = {
      id: `AUTH_${Date.now()}`,
      email: cleanEmail,
      name: name,
      loginTime: new Date().toLocaleString(),
      logoutTime: 'Active'
    };
    setLoginHistory(prev => {
      // Close any previous open sessions for this email to be clean
      const closed = prev.map(h => {
        if (h.email.toLowerCase() === cleanEmail && h.logoutTime === 'Active') {
          return { ...h, logoutTime: new Date().toLocaleString() };
        }
        return h;
      });
      const updated = [newEntry, ...closed];
      localStorage.setItem('auth_history', JSON.stringify(updated));
      return updated;
    });
  };

  const recordLogout = (email) => {
    if (!email) return;
    setLoginHistory(prev => {
      const updated = prev.map(h => {
        if (h.email.toLowerCase() === email.toLowerCase() && h.logoutTime === 'Active') {
          return { ...h, logoutTime: new Date().toLocaleString() };
        }
        return h;
      });
      localStorage.setItem('auth_history', JSON.stringify(updated));
      return updated;
    });
  };

  const login = async (email, password, role) => {
    try {
      const response = await api.post('/auth/login', { email, password });
      const { token, name, role: backendRole } = response.data;
      localStorage.setItem('token', token);

      const userData = { email, role: backendRole, name, phoneNumber: '' };
      setUser(userData);
      localStorage.setItem('user', JSON.stringify(userData));
      recordLogin(email, name);
      return true;
    } catch (error) {
      console.error("Login failed:", error);
      console.warn("Backend unavailable. Checking local registered users.");

      // Enforce status checks for local simulation
      if (role === 'Employee') {
        const employeesSaved = localStorage.getItem('employees_db');
        const employeesList = employeesSaved ? JSON.parse(employeesSaved) : [];
        const empRecord = employeesList.find(e => e.email.toLowerCase() === email.toLowerCase());

        if (empRecord && empRecord.status === 'Pending Approval') {
          throw new Error("Your account is pending approval by the Admin. Please wait.");
        }
        if (empRecord && empRecord.status === 'Terminated') {
          throw new Error("Your account has been terminated. Please contact support.");
        }
      }

      // Get latest from localStorage to avoid stale state
      const currentRegisteredUsers = JSON.parse(localStorage.getItem('registered_users') || '[]');

      // Match from newly registered accounts
      const matched = currentRegisteredUsers.find(
        u => u.email.toLowerCase() === email.toLowerCase() && u.password === password
      );

      if (matched) {
        if (matched.status === 'Pending Approval') {
          throw new Error("Your account is pending approval by the Admin. Please wait.");
        }
        setUser(matched);
        localStorage.setItem('user', JSON.stringify(matched));
        recordLogin(matched.email, matched.name);
        return true;
      }

      // Default quick-login check
      if (email.toLowerCase() === 'admin@cms.com' && password === 'admin123' && role === 'Admin') {
        const userData = { email, role: 'Admin', name: 'Admin', phoneNumber: '555-0199' };
        setUser(userData);
        localStorage.setItem('user', JSON.stringify(userData));
        recordLogin(email, 'Admin');
        return true;
      }
      if (email.toLowerCase() === 'manager@cms.com' && password === 'manager123' && role === 'Manager') {
        const userData = { email, role: 'Manager', name: 'Manager', phoneNumber: '555-0100' };
        setUser(userData);
        localStorage.setItem('user', JSON.stringify(userData));
        recordLogin(email, 'Manager');
        return true;
      }
      if (email.toLowerCase() === 'employee@cms.com' && password === 'emp123' && role === 'Employee') {
        const userData = { email, role: 'Employee', name: 'Peter Parker', phoneNumber: '555-0144' };
        setUser(userData);
        localStorage.setItem('user', JSON.stringify(userData));
        recordLogin(email, 'Peter Parker');
        return true;
      }

      // Default initial employee "Madhu" login check
      if (email.toLowerCase() === 'madhu@example.com' && password === 'madhu123' && role === 'Employee') {
        const userData = { email, role: 'Employee', name: 'Madhu', phoneNumber: '9876543210' };
        setUser(userData);
        localStorage.setItem('user', JSON.stringify(userData));
        recordLogin(email, 'Madhu');
        return true;
      }

      throw new Error("Invalid email, password, or role selected.");
    }
  };

  const signup = async (name, email, password) => {
    // --- 1. Try the real backend first ---
    try {
      await api.post('/auth/register', { name, email, password, role: 'Employee' });
      // Backend accepted it — also keep a local copy so login fallback works
    } catch (backendErr) {
      // Backend unavailable or email already exists on backend — continue with local only
      console.warn('Backend register unavailable, using local fallback:', backendErr?.response?.data || backendErr.message);
    }

    // --- 2. Always keep a local credential entry so offline login works ---
    const newUser = {
      email,
      password,
      name,
      role: 'Employee',
      phoneNumber: '',
      status: 'Pending Approval'
    };

    const currentRegisteredUsers = JSON.parse(localStorage.getItem('registered_users') || '[]');
    // Avoid duplicates
    const alreadyExists = currentRegisteredUsers.find(u => u.email.toLowerCase() === email.toLowerCase());
    if (!alreadyExists) {
      const updated = [...currentRegisteredUsers, newUser];
      setRegisteredUsers(updated);
      localStorage.setItem('registered_users', JSON.stringify(updated));
    }

    // --- 3. Add to employees_db so Admin panel shows this person immediately ---
    const employeesSaved = localStorage.getItem('employees_db');
    const initialList = [
      { id: 'EMP001', name: 'Madhu', department: 'Engineering', role: 'Developer', email: 'madhu@example.com', status: 'Active', phoneNumber: '9876543210', salary: '60000' },
      { id: 'EMP002', name: 'John Doe', department: 'Engineering', role: 'Senior Developer', email: 'john@example.com', status: 'Active', phoneNumber: '555-0191', salary: '80000' },
      { id: 'EMP003', name: 'Jane Smith', department: 'HR', role: 'HR Manager', email: 'jane@example.com', status: 'Active', phoneNumber: '555-0192', salary: '75000' },
      { id: 'EMP004', name: 'Robert Johnson', department: 'Sales', role: 'Sales Executive', email: 'robert@example.com', status: 'On Leave', phoneNumber: '555-0193', salary: '50000' },
      { id: 'EMP005', name: 'Emily Davis', department: 'Marketing', role: 'Marketing Lead', email: 'emily@example.com', status: 'Active', phoneNumber: '555-0194', salary: '65000' },
      { id: 'EMP006', name: 'Michael Brown', department: 'Finance', role: 'Accountant', email: 'michael@example.com', status: 'Inactive', phoneNumber: '555-0195', salary: '55000' },
      { id: 'EMP007', name: 'Peter Parker', department: 'Engineering', role: 'Developer', email: 'employee@cms.com', status: 'Active', phoneNumber: '555-0144', salary: '45000' }
    ];
    const employeesList = employeesSaved ? JSON.parse(employeesSaved) : initialList;
    const alreadyInDb = employeesList.find(e => e.email && e.email.toLowerCase() === email.toLowerCase());
    if (!alreadyInDb) {
      const newEmpEntry = {
        id: `EMP${Math.floor(Math.random() * 9000) + 1000}`,
        name,
        email,
        department: 'Engineering',
        role: 'Developer',
        status: 'Pending Approval',
        phoneNumber: '',
        salary: '45000'
      };
      localStorage.setItem('employees_db', JSON.stringify([...employeesList, newEmpEntry]));
    }

    return true;
  };

  const logout = () => {
    if (user) {
      recordLogout(user.email);
    }
    setUser(null);
    localStorage.removeItem('user');
    localStorage.removeItem('token');
  };

  const updateProfile = (updatedUser) => {
    setUser(prev => {
      const nextUser = { ...prev, ...updatedUser };
      localStorage.setItem('user', JSON.stringify(nextUser));
      return nextUser;
    });
  };

  return (
    <AuthContext.Provider value={{ user, login, logout, signup, updateProfile, loginHistory }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
