import React, { useState, useEffect } from 'react';
import { Plus, Edit2, Trash2, X } from 'lucide-react';
import { dummyDepartments } from '../../services/dummyData';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';

const DepartmentManagement = () => {
  const { user } = useAuth();
  const [departments, setDepartments] = useState(() => {
    const saved = localStorage.getItem('departments_db');
    return saved ? JSON.parse(saved) : [];
  });
  const [employees] = useState(() => {
    const saved = localStorage.getItem('employees_db');
    return saved ? JSON.parse(saved) : [];
  });
  const [loading, setLoading] = useState(true);
  
  // Modal states
  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [newDept, setNewDept] = useState({
    name: '',
    manager: '',
    status: 'Active'
  });
  const [editDept, setEditDept] = useState(null);

  useEffect(() => {
    fetchDepartments();
  }, []);

  const getEmployeeCount = (deptName) => {
    if (!deptName) return 0;
    const nameNorm = deptName.toLowerCase().trim();
    return employees.filter(emp => {
      const empDeptNorm = (emp.department || '').toLowerCase().trim();
      if (empDeptNorm === nameNorm) return true;
      // Map HR/Human Resources
      if ((nameNorm === 'hr' || nameNorm === 'human resources') && (empDeptNorm === 'hr' || empDeptNorm === 'human resources')) return true;
      return false;
    }).length;
  };

  const fetchDepartments = async () => {
    try {
      const response = await api.get('/departments');
      setDepartments(response.data);
      localStorage.setItem('departments_db', JSON.stringify(response.data));
    } catch (error) {
      console.error('Error fetching departments:', error);
      console.warn('Backend unavailable. Falling back to local data.');
      const saved = localStorage.getItem('departments_db');
      if (saved) {
        setDepartments(JSON.parse(saved));
      } else {
        setDepartments(dummyDepartments);
        localStorage.setItem('departments_db', JSON.stringify(dummyDepartments));
      }
    } finally {
      setLoading(false);
    }
  };

  const handleAddDepartment = async (e) => {
    e.preventDefault();
    const departmentData = {
      departmentName: newDept.name,
      managerName: newDept.manager
    };

    try {
      const response = await api.post('/departments', departmentData);
      const updated = [...departments, response.data];
      setDepartments(updated);
      localStorage.setItem('departments_db', JSON.stringify(updated));
    } catch (error) {
      console.error('Error adding department:', error);
      console.warn('Backend unavailable. Adding to local state (fallback).');
      
      const fallbackDept = {
        id: `DEPT${Math.floor(Math.random() * 900) + 100}`,
        name: newDept.name,
        manager: newDept.manager || 'Unassigned',
        status: newDept.status
      };
      const updated = [...departments, fallbackDept];
      setDepartments(updated);
      localStorage.setItem('departments_db', JSON.stringify(updated));
    }

    setNewDept({ name: '', manager: '', status: 'Active' });
    setShowAddModal(false);
  };

  const handleEditDepartment = (dept) => {
    setEditDept({
      id: dept.departmentId || dept.id,
      name: dept.departmentName || dept.name,
      manager: dept.managerName || dept.manager || 'Unassigned',
      status: dept.status || 'Active'
    });
    setShowEditModal(true);
  };

  const handleEditSubmit = (e) => {
    e.preventDefault();
    if (!editDept) return;

    const updated = departments.map(d => {
      const id = d.departmentId || d.id;
      if (id === editDept.id) {
        return {
          ...d,
          departmentName: editDept.name,
          name: editDept.name,
          managerName: editDept.manager,
          manager: editDept.manager,
          status: editDept.status
        };
      }
      return d;
    });

    setDepartments(updated);
    localStorage.setItem('departments_db', JSON.stringify(updated));
    setShowEditModal(false);
    setEditDept(null);
  };

  const handleDeleteDepartment = async (id) => {
    if (!window.confirm('Are you sure you want to delete this department?')) return;

    try {
      await api.delete(`/departments/${id}`);
      const updated = departments.filter(dept => (dept.departmentId || dept.id) !== id);
      setDepartments(updated);
      localStorage.setItem('departments_db', JSON.stringify(updated));
    } catch (error) {
      console.error('Error deleting department:', error);
      console.warn('Backend unavailable. Removing from local state (fallback).');
      const updated = departments.filter(dept => (dept.departmentId || dept.id) !== id);
      setDepartments(updated);
      localStorage.setItem('departments_db', JSON.stringify(updated));
    }
  };

  if (loading) {
    return <div className="text-center py-5">Loading departments...</div>;
  }

  return (
    <div className="container-fluid p-0 position-relative">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h2 className="fw-bold mb-0">Department Management</h2>
        {(user?.role === 'Admin' || user?.role === 'Manager') && (
          <button 
            className="btn btn-primary d-flex align-items-center gap-2"
            onClick={() => setShowAddModal(true)}
          >
            <Plus size={18} /> Add Department
          </button>
        )}
      </div>

      <div className="row">
        {departments.map((dept) => {
          const id = dept.departmentId || dept.id;
          const name = dept.departmentName || dept.name;
          const manager = dept.managerName || dept.manager || 'Unassigned';
          const activeEmployees = getEmployeeCount(name);
          const status = dept.status || 'Active';

          return (
          <div key={id} className="col-md-6 col-lg-4 mb-4">
            <div className="card h-100">
              <div className="card-body">
                <div className="d-flex justify-content-between align-items-start mb-3">
                  <div>
                    <h5 className="card-title fw-bold mb-1">{name}</h5>
                    <span className="badge bg-light text-dark">{id}</span>
                  </div>
                  {(user?.role === 'Admin' || user?.role === 'Manager') && (
                    <div className="d-flex gap-2">
                      <button 
                        className="btn btn-sm btn-light text-muted border-0"
                        onClick={() => handleEditDepartment(dept)}
                      >
                        <Edit2 size={15} />
                      </button>
                      <button 
                        className="btn btn-sm btn-light text-danger border-0"
                        onClick={() => handleDeleteDepartment(id)}
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>
                  )}
                </div>
                
                <div className="mb-3">
                  <small className="text-muted d-block mb-1">Department Manager</small>
                  <div className="d-flex align-items-center gap-2">
                    <div className="avatar" style={{width: 28, height: 28, fontSize: '0.75rem'}}>
                      {manager.charAt(0)}
                    </div>
                    <span className="fw-medium">{manager}</span>
                  </div>
                </div>
                
                <hr className="text-muted opacity-25" />
                
                <div className="d-flex justify-content-between align-items-center">
                  <div>
                    <h3 className="mb-0 fw-bold">{activeEmployees}</h3>
                    <small className="text-muted">Active Employees</small>
                  </div>
                  <span className={`badge ${status === 'Active' ? 'bg-success-subtle text-success' : 'bg-secondary-subtle text-secondary'}`}>
                    {status}
                  </span>
                </div>
              </div>
            </div>
          </div>
        )})}
      </div>

      {/* Add Department Modal */}
      {showAddModal && (
        <div className="modal-backdrop fade show" style={{ zIndex: 1040 }}></div>
      )}

      {showAddModal && (
        <div className="modal fade show d-block" tabIndex="-1" role="dialog" style={{ zIndex: 1050 }}>
          <div className="modal-dialog modal-dialog-centered" role="document">
            <div className="modal-content shadow-lg border-0" style={{ borderRadius: '15px' }}>
              <div className="modal-header border-0 pb-0 pt-4 px-4 d-flex justify-content-between align-items-center">
                <h5 className="modal-title fw-bold fs-4">Add Department</h5>
                <button 
                  type="button" 
                  className="btn btn-sm btn-light rounded-circle p-2 border-0" 
                  onClick={() => setShowAddModal(false)}
                >
                  <X size={18} />
                </button>
              </div>
              <form onSubmit={handleAddDepartment}>
                <div className="modal-body p-4">
                  <div className="mb-3">
                    <label className="form-label fw-semibold text-muted small">Department Name</label>
                    <input 
                      type="text" 
                      className="form-control bg-light border-0"
                      value={newDept.name}
                      onChange={(e) => setNewDept({...newDept, name: e.target.value})}
                      required 
                    />
                  </div>
                  <div className="mb-3">
                    <label className="form-label fw-semibold text-muted small">Manager Name</label>
                    <input 
                      type="text" 
                      className="form-control bg-light border-0"
                      value={newDept.manager}
                      onChange={(e) => setNewDept({...newDept, manager: e.target.value})}
                      required
                    />
                  </div>
                  <div className="mb-3">
                    <label className="form-label fw-semibold text-muted small">Status</label>
                    <select 
                      className="form-select bg-light border-0"
                      value={newDept.status}
                      onChange={(e) => setNewDept({...newDept, status: e.target.value})}
                    >
                      <option>Active</option>
                      <option>Inactive</option>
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
                    Save Department
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* Edit Department Modal */}
      {showEditModal && editDept && (
        <div className="modal-backdrop fade show" style={{ zIndex: 1040 }}></div>
      )}

      {showEditModal && editDept && (
        <div className="modal fade show d-block" tabIndex="-1" role="dialog" style={{ zIndex: 1050 }}>
          <div className="modal-dialog modal-dialog-centered" role="document">
            <div className="modal-content shadow-lg border-0" style={{ borderRadius: '15px' }}>
              <div className="modal-header border-0 pb-0 pt-4 px-4 d-flex justify-content-between align-items-center">
                <h5 className="modal-title fw-bold fs-4">Edit Department</h5>
                <button 
                  type="button" 
                  className="btn btn-sm btn-light rounded-circle p-2 border-0" 
                  onClick={() => { setShowEditModal(false); setEditDept(null); }}
                >
                  <X size={18} />
                </button>
              </div>
              <form onSubmit={handleEditSubmit}>
                <div className="modal-body p-4">
                  <div className="mb-3">
                    <label className="form-label fw-semibold text-muted small">Department Name</label>
                    <input 
                      type="text" 
                      className="form-control bg-light border-0"
                      value={editDept.name}
                      onChange={(e) => setEditDept({...editDept, name: e.target.value})}
                      required 
                    />
                  </div>
                  <div className="mb-3">
                    <label className="form-label fw-semibold text-muted small">Manager Name</label>
                    <input 
                      type="text" 
                      className="form-control bg-light border-0"
                      value={editDept.manager}
                      onChange={(e) => setEditDept({...editDept, manager: e.target.value})}
                      required
                    />
                  </div>
                  <div className="mb-3">
                    <label className="form-label fw-semibold text-muted small">Status</label>
                    <select 
                      className="form-select bg-light border-0"
                      value={editDept.status}
                      onChange={(e) => setEditDept({...editDept, status: e.target.value})}
                    >
                      <option>Active</option>
                      <option>Inactive</option>
                    </select>
                  </div>
                </div>
                <div className="modal-footer border-0 p-4 pt-0 d-flex gap-2 justify-content-end">
                  <button 
                    type="button" 
                    className="btn btn-light px-4" 
                    onClick={() => { setShowEditModal(false); setEditDept(null); }}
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
      )}
    </div>
  );
};

export default DepartmentManagement;


