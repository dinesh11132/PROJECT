import React, { useState, useEffect } from 'react';
import { Search, Plus, MoreVertical, Edit2, Eye, Trash2, X } from 'lucide-react';
import { dummyEmployees } from '../../services/dummyData';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';

const EmployeeManagement = () => {
  const { user, loginHistory } = useAuth();
  const [searchTerm, setSearchTerm] = useState('');
  
  const initialEmployees = [
    { id: 'EMP001', name: 'Madhu', department: 'Engineering', role: 'Developer', email: 'madhu@example.com', status: 'Active', phoneNumber: '9876543210', salary: '60000' },
    { id: 'EMP002', name: 'John Doe', department: 'Engineering', role: 'Senior Developer', email: 'john@example.com', status: 'Active', phoneNumber: '555-0191', salary: '80000' },
    { id: 'EMP003', name: 'Jane Smith', department: 'HR', role: 'HR Manager', email: 'jane@example.com', status: 'Active', phoneNumber: '555-0192', salary: '75000' },
    { id: 'EMP004', name: 'Robert Johnson', department: 'Sales', role: 'Sales Executive', email: 'robert@example.com', status: 'On Leave', phoneNumber: '555-0193', salary: '50000' },
    { id: 'EMP005', name: 'Emily Davis', department: 'Marketing', role: 'Marketing Lead', email: 'emily@example.com', status: 'Active', phoneNumber: '555-0194', salary: '65000' },
    { id: 'EMP006', name: 'Michael Brown', department: 'Finance', role: 'Accountant', email: 'michael@example.com', status: 'Inactive', phoneNumber: '555-0195', salary: '55000' },
    { id: 'EMP007', name: 'Peter Parker', department: 'Engineering', role: 'Developer', email: 'employee@cms.com', status: 'Active', phoneNumber: '555-0144', salary: '45000' }
  ];

  const [employees, setEmployees] = useState(() => {
    const saved = localStorage.getItem('employees_db');
    if (saved) return JSON.parse(saved);
    localStorage.setItem('employees_db', JSON.stringify(initialEmployees));
    return initialEmployees;
  });
  const [loading, setLoading] = useState(true);
  
  // Modal states
  const [showAddModal, setShowAddModal] = useState(false);
  const [selectedEmployee, setSelectedEmployee] = useState(null);
  const [showEditModal, setShowEditModal] = useState(false);
  const [editEmp, setEditEmp] = useState(null);
  const [newEmp, setNewEmp] = useState({
    name: '',
    email: '',
    department: 'Engineering',
    role: 'Developer',
    status: 'Active',
    salary: '',
    phoneNumber: ''
  });
  const [addedCredential, setAddedCredential] = useState(null); // { name, email, password }

  useEffect(() => {
    fetchEmployees();
  }, []);

  const fetchEmployees = async () => {
    try {
      const response = await api.get('/employees');
      setEmployees(response.data);
      localStorage.setItem('employees_db', JSON.stringify(response.data));
    } catch (error) {
      console.error('Error fetching employees:', error);
      console.warn('Backend unavailable. Falling back to simulated local database.');
      const saved = localStorage.getItem('employees_db');
      if (saved) {
        setEmployees(JSON.parse(saved));
      } else {
        setEmployees(initialEmployees);
        localStorage.setItem('employees_db', JSON.stringify(initialEmployees));
      }
    } finally {
      setLoading(false);
    }
  };

  const handleAddEmployee = async (e) => {
    e.preventDefault();

    // Generate a default password for admin-added employees
    const defaultPassword = newEmp.email.split('@')[0] + '@Emp123';

    const employeeData = {
      ...newEmp,
      designation: newEmp.role,
      salary: parseFloat(newEmp.salary || '0')
    };

    let savedEmp;
    try {
      const response = await api.post('/employees', employeeData);
      savedEmp = response.data;
      const updated = [...employees, savedEmp];
      setEmployees(updated);
      localStorage.setItem('employees_db', JSON.stringify(updated));

      // Also try to register the login account on backend
      try {
        await api.post('/auth/register', {
          name: newEmp.name,
          email: newEmp.email,
          password: defaultPassword,
          role: 'Employee'
        });
      } catch (regErr) {
        console.warn('Could not register login account on backend:', regErr?.response?.data || regErr.message);
      }
    } catch (error) {
      console.warn('Backend unavailable. Adding to local state (fallback).');

      savedEmp = {
        id: `EMP${Math.floor(Math.random() * 9000) + 1000}`,
        name: newEmp.name,
        email: newEmp.email,
        department: newEmp.department,
        role: newEmp.role,
        status: newEmp.status,
        phoneNumber: newEmp.phoneNumber,
        salary: newEmp.salary
      };
      const updated = [...employees, savedEmp];
      setEmployees(updated);
      localStorage.setItem('employees_db', JSON.stringify(updated));
    }

    // Always create a local login credential so employee can log in (persists across refresh/restart)
    const registeredUsers = JSON.parse(localStorage.getItem('registered_users') || '[]');
    const alreadyExists = registeredUsers.find(u => u.email.toLowerCase() === newEmp.email.toLowerCase());
    if (!alreadyExists) {
      const loginEntry = {
        name: newEmp.name,
        email: newEmp.email,
        password: defaultPassword,
        role: 'Employee',
        phoneNumber: newEmp.phoneNumber || '',
        status: newEmp.status === 'Active' ? 'Active' : 'Pending Approval'
      };
      localStorage.setItem('registered_users', JSON.stringify([...registeredUsers, loginEntry]));
    }

    // Show the credential to admin
    setAddedCredential({ name: newEmp.name, email: newEmp.email, password: defaultPassword });

    // Reset form
    setNewEmp({
      name: '',
      email: '',
      department: 'Engineering',
      role: 'Developer',
      status: 'Active',
      salary: '',
      phoneNumber: ''
    });
    setShowAddModal(false);
  };

  const handleDeleteEmployee = async (id) => {
    if (!window.confirm('Are you sure you want to remove this employee?')) return;
    
    try {
      await api.delete(`/employees/${id}`);
      const updated = employees.filter(emp => (emp.employeeId || emp.id) !== id);
      setEmployees(updated);
      localStorage.setItem('employees_db', JSON.stringify(updated));
    } catch (error) {
      console.error('Error deleting employee:', error);
      console.warn('Backend unavailable. Removing from local state (fallback).');
      const updated = employees.filter(emp => (emp.employeeId || emp.id) !== id);
      setEmployees(updated);
      localStorage.setItem('employees_db', JSON.stringify(updated));
    }
  };

  const handleApproveEmployee = (id) => {
    const updated = employees.map(emp => {
      const currentId = emp.employeeId || emp.id;
      if (currentId === id) {
        return { ...emp, status: 'Active' };
      }
      return emp;
    });
    setEmployees(updated);
    localStorage.setItem('employees_db', JSON.stringify(updated));

    // Also update in registered_users so that AuthContext matched login bypass allows it!
    const empRecord = employees.find(e => (e.employeeId || e.id) === id);
    if (empRecord && empRecord.email) {
      const savedReg = localStorage.getItem('registered_users');
      const registered = savedReg ? JSON.parse(savedReg) : [];
      const updatedReg = registered.map(r => {
        if (r.email.toLowerCase() === empRecord.email.toLowerCase()) {
          return { ...r, status: 'Active' };
        }
        return r;
      });
      localStorage.setItem('registered_users', JSON.stringify(updatedReg));
    }
  };

  const handleEditEmployeeSubmit = (e) => {
    e.preventDefault();
    if (!editEmp) return;
    const updated = employees.map(emp => {
      const id = emp.employeeId || emp.id;
      const editId = editEmp.employeeId || editEmp.id;
      if (id === editId) {
        return editEmp;
      }
      return emp;
    });
    setEmployees(updated);
    localStorage.setItem('employees_db', JSON.stringify(updated));

    // Sync status back to registered_users for login guards
    if (editEmp.email) {
      const savedReg = localStorage.getItem('registered_users');
      const registered = savedReg ? JSON.parse(savedReg) : [];
      const updatedReg = registered.map(r => {
        if (r.email.toLowerCase() === editEmp.email.toLowerCase()) {
          return { 
            ...r, 
            status: editEmp.status === 'Active' ? 'Active' : (editEmp.status === 'Terminated' ? 'Terminated' : r.status)
          };
        }
        return r;
      });
      localStorage.setItem('registered_users', JSON.stringify(updatedReg));
    }

    setShowEditModal(false);
    setEditEmp(null);
  };

  const getEmployeeHistory = (email) => {
    if (!email) return [];
    return (loginHistory || []).filter(h => h.email.toLowerCase() === email.toLowerCase());
  };
  
  const filteredEmployees = employees.filter(emp => {
    const empId = emp.employeeId ? emp.employeeId.toString() : emp.id;
    return emp.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
           (empId && empId.toString().toLowerCase().includes(searchTerm.toLowerCase()));
  });

  if (loading) {
    return <div className="text-center py-5">Loading employees...</div>;
  }

  return (
    <div className="container-fluid p-0 position-relative">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h2 className="fw-bold mb-0">Employee Management</h2>
        {user?.role === 'Admin' && (
          <button 
            className="btn btn-primary d-flex align-items-center gap-2"
            onClick={() => setShowAddModal(true)}
          >
            <Plus size={18} /> Add Employee
          </button>
        )}
      </div>

      <div className="card">
        <div className="card-body border-bottom p-4">
          <div className="row">
            <div className="col-md-6 col-lg-4">
              <div className="d-flex align-items-center bg-light rounded-pill px-3 py-2">
                <Search size={18} className="text-muted" />
                <input 
                  type="text" 
                  placeholder="Search employees by name or ID..." 
                  className="form-control border-0 bg-transparent shadow-none"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>
            </div>
          </div>
        </div>
        
        <div className="table-responsive">
          <table className="table table-hover mb-0">
            <thead className="table-light">
              <tr>
                <th className="px-4 py-3">Employee ID</th>
                <th className="px-4 py-3">Name</th>
                <th className="px-4 py-3">Department</th>
                <th className="px-4 py-3">Role</th>
                <th className="px-4 py-3">Email</th>
                <th className="px-4 py-3">Status</th>
                {user?.role === 'Admin' && <th className="px-4 py-3 text-end">Actions</th>}
              </tr>
            </thead>
            <tbody>
              {filteredEmployees.map((emp) => {
                const id = emp.employeeId || emp.id;
                const roleName = emp.designation || emp.role;
                return (
                <tr key={id}>
                  <td className="px-4 py-3 fw-medium text-muted-custom">{id}</td>
                  <td className="px-4 py-3 fw-medium">
                    <div className="d-flex align-items-center gap-2">
                      <div className="avatar" style={{width: 32, height: 32, fontSize: '0.8rem'}}>
                        {emp.name ? emp.name.charAt(0) : '?'}
                      </div>
                      {emp.name}
                    </div>
                  </td>
                  <td className="px-4 py-3">{emp.department}</td>
                  <td className="px-4 py-3">{roleName}</td>
                  <td className="px-4 py-3 text-muted-custom">{emp.email}</td>
                  <td className="px-4 py-3">
                    <span className={`badge ${
                      emp.status === 'Active' ? 'bg-success-subtle text-success' :
                      emp.status === 'On Leave' ? 'bg-warning-subtle text-warning' :
                      emp.status === 'Pending Approval' ? 'bg-warning-subtle text-warning border border-warning' :
                      'bg-danger-subtle text-danger'
                    }`}>
                      {emp.status}
                    </span>
                  </td>
                  {user?.role === 'Admin' && (
                    <td className="px-4 py-3 text-end">
                      <div className="d-flex gap-2 justify-content-end align-items-center">
                        {emp.status === 'Pending Approval' && (
                          <button 
                            className="btn btn-sm btn-success px-3 py-1 fw-semibold me-1"
                            onClick={() => handleApproveEmployee(id)}
                            style={{ borderRadius: '6px', fontSize: '0.8rem' }}
                          >
                            Approve
                          </button>
                        )}
                        <button 
                          className="btn btn-sm btn-light text-primary"
                          onClick={() => setSelectedEmployee(emp)}
                          title="View Details"
                        >
                          <Eye size={16}/>
                        </button>
                        <button 
                          className="btn btn-sm btn-light text-primary"
                          onClick={() => {
                            setEditEmp({
                              id,
                              name: emp.name,
                              email: emp.email,
                              department: emp.department,
                              role: roleName,
                              status: emp.status,
                              phoneNumber: emp.phoneNumber || '',
                              salary: emp.salary || ''
                            });
                            setShowEditModal(true);
                          }}
                          title="Edit Details"
                        >
                          <Edit2 size={16}/>
                        </button>
                        <button 
                          className="btn btn-sm btn-light text-danger"
                          onClick={() => handleDeleteEmployee(id)}
                        >
                          <Trash2 size={16}/>
                        </button>
                      </div>
                    </td>
                  )}
                </tr>
                );
              })}
            </tbody>
          </table>
          {filteredEmployees.length === 0 && (
            <div className="text-center py-5 text-muted">
              No employees found matching your search.
            </div>
          )}
        </div>
      </div>

      {/* Credential Info Modal shown after admin adds employee */}
      {addedCredential && (
        <>
          <div className="modal-backdrop fade show" style={{ zIndex: 1040 }}></div>
          <div className="modal fade show d-block" tabIndex="-1" role="dialog" style={{ zIndex: 1050 }}>
            <div className="modal-dialog modal-dialog-centered" role="document">
              <div className="modal-content shadow-lg border-0" style={{ borderRadius: '15px' }}>
                <div className="modal-header border-0 pt-4 px-4">
                  <h5 className="modal-title fw-bold fs-5">✅ Employee Added Successfully</h5>
                </div>
                <div className="modal-body px-4 pb-2">
                  <p className="text-muted mb-3">Share these login credentials with the employee:</p>
                  <div className="p-3 rounded-3" style={{ backgroundColor: '#f0f7ff', border: '1px solid #cce0ff' }}>
                    <div className="mb-2"><span className="fw-semibold">Name:</span> {addedCredential.name}</div>
                    <div className="mb-2"><span className="fw-semibold">Email:</span> {addedCredential.email}</div>
                    <div className="d-flex align-items-center gap-2">
                      <span className="fw-semibold">Password:</span>
                      <code className="bg-white px-2 py-1 rounded border">{addedCredential.password}</code>
                    </div>
                  </div>
                  <div className="alert alert-warning border-0 mt-3 mb-0 small" style={{ borderRadius: '10px' }}>
                    ⚠️ Please share this password with the employee. They can change it after logging in.
                  </div>
                </div>
                <div className="modal-footer border-0 px-4 pb-4">
                  <button
                    className="btn btn-primary px-4"
                    onClick={() => setAddedCredential(null)}
                  >
                    Got it
                  </button>
                </div>
              </div>
            </div>
          </div>
        </>
      )}

      {/* Add Employee Modal */}
      {showAddModal && (
        <div className="modal-backdrop fade show" style={{ zIndex: 1040 }}></div>
      )}
      
      {showAddModal && (
        <div className="modal fade show d-block" tabIndex="-1" role="dialog" style={{ zIndex: 1050 }}>
          <div className="modal-dialog modal-dialog-centered" role="document">
            <div className="modal-content shadow-lg border-0" style={{ borderRadius: '15px' }}>
              <div className="modal-header border-0 pb-0 pt-4 px-4 d-flex justify-content-between align-items-center">
                <h5 className="modal-title fw-bold fs-4">Add New Employee</h5>
                <button 
                  type="button" 
                  className="btn btn-sm btn-light rounded-circle p-2 border-0" 
                  onClick={() => setShowAddModal(false)}
                >
                  <X size={18} />
                </button>
              </div>
              <form onSubmit={handleAddEmployee}>
                <div className="modal-body p-4">
                  <div className="mb-3">
                    <label className="form-label fw-semibold text-muted small">Full Name</label>
                    <input 
                      type="text" 
                      className="form-control bg-light border-0"
                      value={newEmp.name}
                      onChange={(e) => setNewEmp({...newEmp, name: e.target.value})}
                      required 
                    />
                  </div>
                  <div className="mb-3">
                    <label className="form-label fw-semibold text-muted small">Email Address</label>
                    <input 
                      type="email" 
                      className="form-control bg-light border-0"
                      value={newEmp.email}
                      onChange={(e) => setNewEmp({...newEmp, email: e.target.value})}
                      required 
                    />
                  </div>
                  <div className="row mb-3">
                    <div className="col">
                      <label className="form-label fw-semibold text-muted small">Department</label>
                      <select 
                        className="form-select bg-light border-0"
                        value={newEmp.department}
                        onChange={(e) => setNewEmp({...newEmp, department: e.target.value})}
                      >
                        <option>Engineering</option>
                        <option>Marketing</option>
                        <option>Design</option>
                        <option>Sales</option>
                        <option>Finance</option>
                        <option>HR</option>
                      </select>
                    </div>
                    <div className="col">
                      <label className="form-label fw-semibold text-muted small">Role</label>
                      <select 
                        className="form-select bg-light border-0"
                        value={newEmp.role}
                        onChange={(e) => setNewEmp({...newEmp, role: e.target.value})}
                      >
                        <option>Developer</option>
                        <option>Manager</option>
                        <option>Designer</option>
                        <option>Analyst</option>
                        <option>HR Specialist</option>
                      </select>
                    </div>
                  </div>
                  <div className="row mb-3">
                    <div className="col">
                      <label className="form-label fw-semibold text-muted small">Phone Number</label>
                      <input 
                        type="text" 
                        className="form-control bg-light border-0"
                        value={newEmp.phoneNumber}
                        onChange={(e) => setNewEmp({...newEmp, phoneNumber: e.target.value})}
                      />
                    </div>
                    <div className="col">
                      <label className="form-label fw-semibold text-muted small">Salary</label>
                      <input 
                        type="number" 
                        className="form-control bg-light border-0"
                        value={newEmp.salary}
                        onChange={(e) => setNewEmp({...newEmp, salary: e.target.value})}
                      />
                    </div>
                  </div>
                  <div className="mb-3">
                    <label className="form-label fw-semibold text-muted small">Status</label>
                    <select 
                      className="form-select bg-light border-0"
                      value={newEmp.status}
                      onChange={(e) => setNewEmp({...newEmp, status: e.target.value})}
                    >
                      <option>Active</option>
                      <option>On Leave</option>
                      <option>Terminated</option>
                    </select>
                  </div>
                </div>
                <div className="modal-footer border-0 p-4 pt-0 d-flex gap-2 justify-content-end">
                  <button 
                    type="button" 
                    className="btn btn-light px-4" 
                    onClick={() => setShowAddModal(false)}
                  >
                    Cancel
                  </button>
                  <button type="submit" className="btn btn-primary px-4">
                    Save Employee
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* View Employee Details Modal */}
      {selectedEmployee && (
        <>
          <div className="modal-backdrop fade show" style={{ zIndex: 1040 }}></div>
          <div className="modal fade show d-block" tabIndex="-1" role="dialog" style={{ zIndex: 1050 }}>
            <div className="modal-dialog modal-dialog-centered modal-lg" role="document">
              <div className="modal-content shadow-lg border-0" style={{ borderRadius: '15px' }}>
                <div className="modal-header border-0 pb-0 pt-4 px-4 d-flex justify-content-between align-items-center">
                  <h5 className="modal-title fw-bold fs-4">Employee Details</h5>
                  <button 
                    type="button" 
                    className="btn btn-sm btn-light rounded-circle p-2 border-0" 
                    onClick={() => setSelectedEmployee(null)}
                  >
                    <X size={18} />
                  </button>
                </div>
                <div className="modal-body p-4">
                  <div className="row mb-4 align-items-center">
                    <div className="col-md-3 text-center mb-3 mb-md-0">
                      <div className="avatar mx-auto mb-2" style={{ width: 80, height: 80, fontSize: '2rem' }}>
                        {selectedEmployee.name ? selectedEmployee.name.charAt(0) : '?'}
                      </div>
                      <h5 className="fw-bold mb-1">{selectedEmployee.name}</h5>
                      <span className={`badge ${
                        selectedEmployee.status === 'Active' ? 'bg-success-subtle text-success' :
                        selectedEmployee.status === 'On Leave' ? 'bg-warning-subtle text-warning' :
                        selectedEmployee.status === 'Pending Approval' ? 'bg-warning-subtle text-warning border border-warning' :
                        'bg-danger-subtle text-danger'
                      }`}>
                        {selectedEmployee.status}
                      </span>
                    </div>
                    <div className="col-md-9">
                      <div className="row g-3">
                        <div className="col-sm-6">
                          <span className="text-muted small d-block">Employee ID</span>
                          <span className="fw-semibold">{selectedEmployee.employeeId || selectedEmployee.id}</span>
                        </div>
                        <div className="col-sm-6">
                          <span className="text-muted small d-block">Email Address</span>
                          <span className="fw-semibold">{selectedEmployee.email}</span>
                        </div>
                        <div className="col-sm-6">
                          <span className="text-muted small d-block">Department</span>
                          <span className="fw-semibold">{selectedEmployee.department}</span>
                        </div>
                        <div className="col-sm-6">
                          <span className="text-muted small d-block">Role</span>
                          <span className="fw-semibold">{selectedEmployee.designation || selectedEmployee.role}</span>
                        </div>
                        <div className="col-sm-6">
                          <span className="text-muted small d-block">Phone Number</span>
                          <span className="fw-semibold">{selectedEmployee.phoneNumber || 'N/A'}</span>
                        </div>
                        <div className="col-sm-6">
                          <span className="text-muted small d-block">Salary</span>
                          <span className="fw-semibold">${selectedEmployee.salary || '0'}</span>
                        </div>
                      </div>
                    </div>
                  </div>

                  <h5 className="fw-bold border-top pt-3 mb-3">Activity & Login History</h5>
                  <div className="table-responsive" style={{ maxHeight: '200px', overflowY: 'auto' }}>
                    <table className="table table-sm table-hover mb-0">
                      <thead className="table-light">
                        <tr>
                          <th>Login Time</th>
                          <th>Logout Time</th>
                          <th>Status</th>
                        </tr>
                      </thead>
                      <tbody>
                        {getEmployeeHistory(selectedEmployee.email).length === 0 ? (
                          <tr>
                            <td colSpan="3" className="text-center text-muted py-3">No login history recorded.</td>
                          </tr>
                        ) : (
                          getEmployeeHistory(selectedEmployee.email).map(h => (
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
                <div className="modal-footer border-0 p-4 pt-0">
                  <button 
                    type="button" 
                    className="btn btn-light px-4" 
                    onClick={() => setSelectedEmployee(null)}
                  >
                    Close
                  </button>
                </div>
              </div>
            </div>
          </div>
        </>
      )}

      {/* Edit Employee Modal */}
      {showEditModal && editEmp && (
        <>
          <div className="modal-backdrop fade show" style={{ zIndex: 1040 }}></div>
          <div className="modal fade show d-block" tabIndex="-1" role="dialog" style={{ zIndex: 1050 }}>
            <div className="modal-dialog modal-dialog-centered" role="document">
              <div className="modal-content shadow-lg border-0" style={{ borderRadius: '15px' }}>
                <div className="modal-header border-0 pb-0 pt-4 px-4 d-flex justify-content-between align-items-center">
                  <h5 className="modal-title fw-bold fs-4">Edit Employee</h5>
                  <button 
                    type="button" 
                    className="btn btn-sm btn-light rounded-circle p-2 border-0" 
                    onClick={() => {
                      setShowEditModal(false);
                      setEditEmp(null);
                    }}
                  >
                    <X size={18} />
                  </button>
                </div>
                <form onSubmit={handleEditEmployeeSubmit}>
                  <div className="modal-body p-4">
                    <div className="mb-3">
                      <label className="form-label fw-semibold text-muted small">Full Name</label>
                      <input 
                        type="text" 
                        className="form-control bg-light border-0"
                        value={editEmp.name}
                        onChange={(e) => setEditEmp({...editEmp, name: e.target.value})}
                        required 
                      />
                    </div>
                    <div className="mb-3">
                      <label className="form-label fw-semibold text-muted small">Email Address</label>
                      <input 
                        type="email" 
                        className="form-control bg-light border-0"
                        value={editEmp.email}
                        disabled
                      />
                      <small className="text-muted">Email address cannot be changed.</small>
                    </div>
                    <div className="row mb-3">
                      <div className="col">
                        <label className="form-label fw-semibold text-muted small">Department</label>
                        <select 
                          className="form-select bg-light border-0"
                          value={editEmp.department}
                          onChange={(e) => setEditEmp({...editEmp, department: e.target.value})}
                        >
                          <option>Engineering</option>
                          <option>Marketing</option>
                          <option>Design</option>
                          <option>Sales</option>
                          <option>Finance</option>
                          <option>HR</option>
                        </select>
                      </div>
                      <div className="col">
                        <label className="form-label fw-semibold text-muted small">Role</label>
                        <select 
                          className="form-select bg-light border-0"
                          value={editEmp.role}
                          onChange={(e) => setEditEmp({...editEmp, role: e.target.value})}
                        >
                          <option>Developer</option>
                          <option>Manager</option>
                          <option>Designer</option>
                          <option>Analyst</option>
                          <option>HR Specialist</option>
                        </select>
                      </div>
                    </div>
                    <div className="row mb-3">
                      <div className="col">
                        <label className="form-label fw-semibold text-muted small">Phone Number</label>
                        <input 
                          type="text" 
                          className="form-control bg-light border-0"
                          value={editEmp.phoneNumber}
                          onChange={(e) => setEditEmp({...editEmp, phoneNumber: e.target.value})}
                        />
                      </div>
                      <div className="col">
                        <label className="form-label fw-semibold text-muted small">Salary</label>
                        <input 
                          type="number" 
                          className="form-control bg-light border-0"
                          value={editEmp.salary}
                          onChange={(e) => setEditEmp({...editEmp, salary: e.target.value})}
                        />
                      </div>
                    </div>
                    <div className="mb-3">
                      <label className="form-label fw-semibold text-muted small">Status</label>
                      <select 
                        className="form-select bg-light border-0"
                        value={editEmp.status}
                        onChange={(e) => setEditEmp({...editEmp, status: e.target.value})}
                      >
                        <option>Active</option>
                        <option>On Leave</option>
                        <option>Pending Approval</option>
                        <option>Terminated</option>
                      </select>
                    </div>
                  </div>
                  <div className="modal-footer border-0 p-4 pt-0 d-flex gap-2 justify-content-end">
                    <button 
                      type="button" 
                      className="btn btn-light px-4" 
                      onClick={() => {
                        setShowEditModal(false);
                        setEditEmp(null);
                      }}
                    >
                      Cancel
                    </button>
                    <button type="submit" className="btn btn-primary px-4">
                      Save Changes
                    </button>
                  </div>
                </form>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export default EmployeeManagement;
