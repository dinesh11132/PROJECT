import React, { useState, useEffect } from 'react';
import { Plus, CheckCircle, Clock, Search, Trash2, X } from 'lucide-react';
import { dummyTasks, dummyEmployees } from '../../services/dummyData';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';

const TaskManagement = () => {
  const { user } = useAuth();
  const [tasks, setTasks] = useState(() => {
    const saved = localStorage.getItem('tasks_db');
    return saved ? JSON.parse(saved) : [];
  });
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('');

  // Get dynamically updated employees list (combining directory + newly registered employees)
  const getAssignableEmployees = () => {
    const localSignedUp = localStorage.getItem('registered_users');
    const signedUp = localSignedUp ? JSON.parse(localSignedUp) : [];
    const extraEmployees = signedUp.map((u, index) => ({
      id: `REG${100 + index}`,
      name: u.name,
      role: u.role,
      email: u.email
    }));

    const savedEmployees = localStorage.getItem('employees_db');
    const baseEmployees = savedEmployees ? JSON.parse(savedEmployees) : [
      { id: 'EMP001', name: 'Madhu', department: 'Engineering', role: 'Developer', email: 'madhu@example.com', status: 'Active' }
    ];
    return [...baseEmployees, ...extraEmployees];
  };

  const [employees] = useState(getAssignableEmployees());
  
  // Modal states
  const [showAddModal, setShowAddModal] = useState(false);
  const [newTask, setNewTask] = useState({
    title: '',
    assignee: '',
    project: 'N/A',
    deadline: '',
    status: 'Pending'
  });

  useEffect(() => {
    fetchTasks();
  }, []);

  const fetchTasks = async () => {
    try {
      const response = await api.get('/tasks');
      setTasks(response.data);
      localStorage.setItem('tasks_db', JSON.stringify(response.data));
    } catch (error) {
      console.error('Error fetching tasks:', error);
      console.warn('Backend unavailable. Falling back to simulated local database.');
      const saved = localStorage.getItem('tasks_db');
      if (saved) {
        setTasks(JSON.parse(saved));
      } else {
        setTasks(dummyTasks);
        localStorage.setItem('tasks_db', JSON.stringify(dummyTasks));
      }
    } finally {
      setLoading(false);
    }
  };

  const handleAddTask = async (e) => {
    e.preventDefault();
    const taskData = {
      taskName: newTask.title,
      assignedEmployee: parseInt(newTask.assignee) || null,
      deadline: newTask.deadline,
      status: newTask.status
    };

    try {
      const response = await api.post('/tasks', taskData);
      const updated = [...tasks, response.data];
      setTasks(updated);
      localStorage.setItem('tasks_db', JSON.stringify(updated));
    } catch (error) {
      console.error('Error adding task:', error);
      console.warn('Backend unavailable. Adding to local state (fallback).');
      
      const fallbackTask = {
        id: `TASK${Math.floor(Math.random() * 900) + 100}`,
        title: newTask.title,
        assignee: newTask.assignee || 'Unassigned',
        project: newTask.project,
        deadline: newTask.deadline || '2026-12-31',
        status: newTask.status
      };
      const updated = [...tasks, fallbackTask];
      setTasks(updated);
      localStorage.setItem('tasks_db', JSON.stringify(updated));
    }

    setNewTask({ title: '', assignee: '', project: 'N/A', deadline: '', status: 'Pending' });
    setShowAddModal(false);
  };

  const handleUpdateTaskStatus = (id, newStatus) => {
    const updated = tasks.map(t => {
      const taskId = t.taskId || t.id;
      if (taskId === id) {
        return { ...t, status: newStatus };
      }
      return t;
    });
    setTasks(updated);
    localStorage.setItem('tasks_db', JSON.stringify(updated));
  };

  const handleDeleteTask = async (id) => {
    if (!window.confirm('Are you sure you want to delete this task?')) return;

    try {
      await api.delete(`/tasks/${id}`);
      const updated = tasks.filter(task => (task.taskId || task.id) !== id);
      setTasks(updated);
      localStorage.setItem('tasks_db', JSON.stringify(updated));
    } catch (error) {
      console.error('Error deleting task:', error);
      console.warn('Backend unavailable. Removing from local state (fallback).');
      const updated = tasks.filter(task => (task.taskId || task.id) !== id);
      setTasks(updated);
      localStorage.setItem('tasks_db', JSON.stringify(updated));
    }
  };

  const filteredTasks = tasks.filter(task => {
    const title = task.taskName || task.title || '';
    const matchesSearch = title.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesStatus = statusFilter 
      ? (task.status || '').toLowerCase().replace(' ', '_') === statusFilter 
      : true;
      
    if (user?.role === 'Employee') {
      const assigneeName = (task.assignedEmployee ? `Emp ${task.assignedEmployee}` : task.assignee || '').toLowerCase();
      // Only show tasks strictly assigned to this employee by name
      return matchesSearch && matchesStatus && assigneeName === user.name.toLowerCase();
    }
    return matchesSearch && matchesStatus;
  });

  if (loading) {
    return <div className="text-center py-5">Loading tasks...</div>;
  }

  return (
    <div className="container-fluid p-0 position-relative">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h2 className="fw-bold mb-0">Task Management</h2>
        {user?.role !== 'Employee' && (
          <button 
            className="btn btn-primary d-flex align-items-center gap-2"
            onClick={() => setShowAddModal(true)}
          >
            <Plus size={18} /> Assign Task
          </button>
        )}
      </div>

      <div className="card mb-4">
        <div className="card-body p-3">
          <div className="d-flex gap-3 align-items-center">
            <div className="d-flex align-items-center bg-light rounded-pill px-3 py-2 flex-grow-1">
              <Search size={18} className="text-muted" />
              <input 
                type="text" 
                placeholder="Search tasks..." 
                className="form-control border-0 bg-transparent shadow-none"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
            <select 
              className="form-select w-auto bg-light border-0 rounded-pill px-4"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              <option value="">All Status</option>
              <option value="pending">Pending</option>
              <option value="in_progress">In Progress</option>
              <option value="completed">Completed</option>
            </select>
          </div>
        </div>
      </div>

      <div className="row">
        {filteredTasks.map((task) => {
          const id = task.taskId || task.id;
          const title = task.taskName || task.title;
          const status = task.status || 'Pending';
          const assignee = task.assignedEmployee ? `Emp ${task.assignedEmployee}` : task.assignee || 'Unassigned';
          const project = task.project || 'N/A';
          const deadline = task.deadline || '2024-12-31';

          return (
          <div key={id} className="col-12 mb-3">
            <div className="card text-decoration-none">
              <div className="card-body p-4">
                <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-center gap-3">
                  <div className="d-flex gap-3">
                    <div className="mt-1">
                      {status === 'Completed' ? (
                        <CheckCircle size={24} className="text-success" />
                      ) : (
                        <Clock size={24} className={status === 'Pending' ? 'text-warning' : 'text-primary'} />
                      )}
                    </div>
                    <div>
                      <h5 className="fw-bold mb-1">{title}</h5>
                      <div className="d-flex flex-wrap gap-3 text-muted small">
                        <span><strong>Assignee:</strong> {assignee}</span>
                        {project !== 'N/A' && <span><strong>Project:</strong> {project}</span>}
                        <span><strong>Deadline:</strong> {deadline}</span>
                      </div>
                    </div>
                  </div>
                  
                  <div className="d-flex gap-3 align-items-center">
                    <span className={`badge ${
                      status === 'Completed' ? 'bg-success-subtle text-success' : 
                      status === 'In Progress' ? 'bg-primary-subtle text-primary' : 'bg-warning-subtle text-warning'
                    } px-3 py-2 fs-6 d-flex align-items-center`}>
                      {status}
                    </span>
                    {user?.role !== 'Employee' ? (
                      <button 
                        className="btn btn-sm btn-light text-danger border-0 p-2"
                        onClick={() => handleDeleteTask(id)}
                      >
                        <Trash2 size={16} />
                      </button>
                    ) : (
                      <div className="d-flex gap-2">
                        {status === 'Pending' && (
                          <>
                            <button 
                              onClick={() => handleUpdateTaskStatus(id, 'In Progress')} 
                              className="btn btn-sm btn-outline-primary px-3 py-2 fw-medium"
                              style={{ borderRadius: '8px' }}
                            >
                              Start Work
                            </button>
                            <button 
                              onClick={() => handleUpdateTaskStatus(id, 'Completed')} 
                              className="btn btn-sm btn-success px-3 py-2 fw-medium"
                              style={{ borderRadius: '8px' }}
                            >
                              Complete
                            </button>
                          </>
                        )}
                        {status === 'In Progress' && (
                          <button 
                            onClick={() => handleUpdateTaskStatus(id, 'Completed')} 
                            className="btn btn-sm btn-success px-3 py-2 fw-medium"
                            style={{ borderRadius: '8px' }}
                          >
                            Complete
                          </button>
                        )}
                        {status === 'Completed' && (
                          <button 
                            onClick={() => handleUpdateTaskStatus(id, 'Pending')} 
                            className="btn btn-sm btn-outline-secondary px-3 py-2 fw-medium"
                            style={{ borderRadius: '8px' }}
                          >
                            Reopen
                          </button>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>
        )})}
      </div>

      {/* Add Task Modal */}
      {showAddModal && (
        <div className="modal-backdrop fade show" style={{ zIndex: 1040 }}></div>
      )}

      {showAddModal && (
        <div className="modal fade show d-block" tabIndex="-1" role="dialog" style={{ zIndex: 1050 }}>
          <div className="modal-dialog modal-dialog-centered" role="document">
            <div className="modal-content shadow-lg border-0" style={{ borderRadius: '15px' }}>
              <div className="modal-header border-0 pb-0 pt-4 px-4 d-flex justify-content-between align-items-center">
                <h5 className="modal-title fw-bold fs-4">Assign New Task</h5>
                <button 
                  type="button" 
                  className="btn btn-sm btn-light rounded-circle p-2 border-0" 
                  onClick={() => setShowAddModal(false)}
                >
                  <X size={18} />
                </button>
              </div>
              <form onSubmit={handleAddTask}>
                <div className="modal-body p-4">
                  <div className="mb-3">
                    <label className="form-label fw-semibold text-muted small">Task Title</label>
                    <input 
                      type="text" 
                      className="form-control bg-light border-0"
                      value={newTask.title}
                      onChange={(e) => setNewTask({...newTask, title: e.target.value})}
                      required 
                    />
                  </div>
                  <div className="row mb-3">
                    <div className="col">
                      <label className="form-label fw-semibold text-muted small">Assignee Employee</label>
                      <select 
                        className="form-select bg-light border-0"
                        value={newTask.assignee}
                        onChange={(e) => setNewTask({...newTask, assignee: e.target.value})}
                        required
                      >
                        <option value="">Select Employee...</option>
                        {employees.map(emp => (
                          <option key={emp.id} value={emp.name}>
                            {emp.name}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div className="col">
                      <label className="form-label fw-semibold text-muted small">Project</label>
                      <input 
                        type="text" 
                        className="form-control bg-light border-0"
                        value={newTask.project}
                        onChange={(e) => setNewTask({...newTask, project: e.target.value})}
                      />
                    </div>
                  </div>
                  <div className="row mb-3">
                    <div className="col">
                      <label className="form-label fw-semibold text-muted small">Deadline</label>
                      <input 
                        type="date" 
                        className="form-control bg-light border-0"
                        value={newTask.deadline}
                        onChange={(e) => setNewTask({...newTask, deadline: e.target.value})}
                        required
                      />
                    </div>
                    <div className="col">
                      <label className="form-label fw-semibold text-muted small">Status</label>
                      <select 
                        className="form-select bg-light border-0"
                        value={newTask.status}
                        onChange={(e) => setNewTask({...newTask, status: e.target.value})}
                      >
                        <option>Pending</option>
                        <option>In Progress</option>
                        <option>Completed</option>
                      </select>
                    </div>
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
                    Save Task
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

export default TaskManagement;
