import React, { useState, useEffect } from 'react';
import { Plus, Check, X } from 'lucide-react';
import { dummyLeaves } from '../../services/dummyData';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';

const LeaveManagement = () => {
  const { user } = useAuth();
  const [leaves, setLeaves] = useState(() => {
    const saved = localStorage.getItem('leaves_db');
    return saved ? JSON.parse(saved) : [];
  });
  const [loading, setLoading] = useState(true);
  const [showRequestModal, setShowRequestModal] = useState(false);
  const [newLeave, setNewLeave] = useState({
    type: 'Annual Leave',
    startDate: '',
    endDate: '',
    reason: ''
  });

  useEffect(() => {
    fetchLeaves();
  }, []);

  const fetchLeaves = async () => {
    try {
      const response = await api.get('/leaves');
      setLeaves(response.data);
      localStorage.setItem('leaves_db', JSON.stringify(response.data));
    } catch (error) {
      console.error('Error fetching leaves:', error);
      console.warn('Backend unavailable. Falling back to simulated local database.');
      const saved = localStorage.getItem('leaves_db');
      if (saved) {
        setLeaves(JSON.parse(saved));
      } else {
        setLeaves(dummyLeaves);
        localStorage.setItem('leaves_db', JSON.stringify(dummyLeaves));
      }
    } finally {
      setLoading(false);
    }
  };

  const handleRequestLeave = async (e) => {
    e.preventDefault();
    const leaveData = {
      type: newLeave.type,
      fromDate: newLeave.startDate,
      toDate: newLeave.endDate,
      reason: newLeave.reason,
      status: 'Pending'
    };

    try {
      const response = await api.post('/leaves', leaveData);
      const updated = [...leaves, response.data];
      setLeaves(updated);
      localStorage.setItem('leaves_db', JSON.stringify(updated));
    } catch (error) {
      console.error('Error submitting leave:', error);
      console.warn('Backend offline. Adding leave request to local state.');
      const fallbackLeave = {
        id: `LV${Math.floor(Math.random() * 900) + 100}`,
        employee: user?.name || 'Peter Parker',
        type: newLeave.type,
        fromDate: newLeave.startDate,
        toDate: newLeave.endDate,
        reason: newLeave.reason,
        status: 'Pending'
      };
      const updated = [...leaves, fallbackLeave];
      setLeaves(updated);
      localStorage.setItem('leaves_db', JSON.stringify(updated));
    }

    setNewLeave({ type: 'Annual Leave', startDate: '', endDate: '', reason: '' });
    setShowRequestModal(false);
  };

  const handleStatusUpdate = async (id, newStatus) => {
    try {
      await api.put(`/leaves/${id}`, { status: newStatus });
      fetchLeaves();
    } catch (error) {
      console.error('Error updating leave status:', error);
      const updatedLeaves = leaves.map(l => {
        const currentId = l.leaveId || l.id;
        if (currentId === id) {
          return { ...l, status: newStatus };
        }
        return l;
      });
      setLeaves(updatedLeaves);
      localStorage.setItem('leaves_db', JSON.stringify(updatedLeaves));
    }
  };

  const filteredLeaves = leaves.filter(leave => {
    if (user?.role === 'Employee') {
      const empName = (leave.employeeId ? `Emp ${leave.employeeId}` : leave.employee || '').toLowerCase();
      return empName === user.name.toLowerCase();
    }
    return true;
  });

  if (loading) {
    return <div className="text-center py-5">Loading leave requests...</div>;
  }

  return (
    <div className="container-fluid p-0 position-relative">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h2 className="fw-bold mb-0">Leave Management</h2>
        <button 
          className="btn btn-primary d-flex align-items-center gap-2"
          onClick={() => setShowRequestModal(true)}
        >
          <Plus size={18} /> Apply for Leave
        </button>
      </div>

      <div className="row">
        {filteredLeaves.map((leave) => {
          const id = leave.leaveId || leave.id;
          const employeeName = leave.employeeId ? `Emp ${leave.employeeId}` : leave.employee || 'Unknown';
          const type = leave.reason ? 'Leave Request' : leave.type || 'Annual Leave';
          const startDate = leave.fromDate || leave.startDate || '2026-05-18';
          const endDate = leave.toDate || leave.endDate || '2026-05-20';
          const status = leave.status || 'Pending';

          return (
          <div key={id} className="col-12 mb-3">
            <div className="card">
              <div className="card-body p-4">
                <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-center gap-4">
                  <div>
                    <h5 className="fw-bold mb-2">{employeeName} <span className="badge bg-light text-dark ms-2 fw-normal">{id}</span></h5>
                    <div className="d-flex flex-wrap gap-4 text-muted">
                      <div><strong>Type:</strong> {type}</div>
                      <div><strong>Dates:</strong> {startDate} to {endDate}</div>
                    </div>
                  </div>
                  
                  <div className="d-flex align-items-center gap-3">
                    <span className={`badge ${
                      status === 'Approved' ? 'bg-success-subtle text-success' : 
                      status === 'Pending' ? 'bg-warning-subtle text-warning' : 'bg-danger-subtle text-danger'
                    } px-3 py-2 fs-6`}>
                      {status}
                    </span>
                    
                    {status === 'Pending' && user?.role === 'Admin' && (
                      <div className="d-flex gap-2 ms-3 border-start ps-3">
                        <button onClick={() => handleStatusUpdate(id, 'Approved')} className="btn btn-success d-flex align-items-center justify-content-center" style={{width: 36, height: 36, padding: 0}}>
                          <Check size={18} />
                        </button>
                        <button onClick={() => handleStatusUpdate(id, 'Rejected')} className="btn btn-danger d-flex align-items-center justify-content-center" style={{width: 36, height: 36, padding: 0}}>
                          <X size={18} />
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>
        )})}
      </div>

      {/* Apply Leave Modal */}
      {showRequestModal && (
        <div className="modal-backdrop fade show" style={{ zIndex: 1040 }}></div>
      )}

      {showRequestModal && (
        <div className="modal fade show d-block" tabIndex="-1" role="dialog" style={{ zIndex: 1050 }}>
          <div className="modal-dialog modal-dialog-centered" role="document">
            <div className="modal-content shadow-lg border-0" style={{ borderRadius: '15px' }}>
              <div className="modal-header border-0 pb-0 pt-4 px-4 d-flex justify-content-between align-items-center">
                <h5 className="modal-title fw-bold fs-4">Submit Leave Request</h5>
                <button 
                  type="button" 
                  className="btn btn-sm btn-light rounded-circle p-2 border-0" 
                  onClick={() => setShowRequestModal(false)}
                >
                  <X size={18} />
                </button>
              </div>
              <form onSubmit={handleRequestLeave}>
                <div className="modal-body p-4">
                  <div className="mb-3">
                    <label className="form-label fw-semibold text-muted small">Leave Category</label>
                    <select 
                      className="form-select bg-light border-0"
                      value={newLeave.type}
                      onChange={(e) => setNewLeave({...newLeave, type: e.target.value})}
                    >
                      <option>Annual Leave</option>
                      <option>Sick Leave</option>
                      <option>Casual Leave</option>
                      <option>Maternity Leave</option>
                    </select>
                  </div>
                  <div className="row mb-3">
                    <div className="col">
                      <label className="form-label fw-semibold text-muted small">Start Date</label>
                      <input 
                        type="date" 
                        className="form-control bg-light border-0"
                        value={newLeave.startDate}
                        onChange={(e) => setNewLeave({...newLeave, startDate: e.target.value})}
                        required
                      />
                    </div>
                    <div className="col">
                      <label className="form-label fw-semibold text-muted small">End Date</label>
                      <input 
                        type="date" 
                        className="form-control bg-light border-0"
                        value={newLeave.endDate}
                        onChange={(e) => setNewLeave({...newLeave, endDate: e.target.value})}
                        required
                      />
                    </div>
                  </div>
                  <div className="mb-3">
                    <label className="form-label fw-semibold text-muted small">Reason / Remarks</label>
                    <textarea 
                      rows="3"
                      className="form-control bg-light border-0"
                      placeholder="Explain reason for leave..."
                      value={newLeave.reason}
                      onChange={(e) => setNewLeave({...newLeave, reason: e.target.value})}
                      required
                    ></textarea>
                  </div>
                </div>
                <div className="modal-footer border-0 p-4 pt-0 d-flex gap-2 justify-content-end">
                  <button 
                    type="button" 
                    className="btn btn-light px-4" 
                    onClick={() => setShowRequestModal(false)}
                  >
                    Cancel
                  </button>
                  <button type="submit" className="btn btn-primary px-4">
                    Submit Request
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

export default LeaveManagement;
