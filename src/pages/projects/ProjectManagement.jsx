import React, { useState, useEffect } from 'react';
import { Plus, Clock, Users, Trash2, X } from 'lucide-react';
import { dummyProjects } from '../../services/dummyData';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';

const ProjectManagement = () => {
  const { user } = useAuth();
  const [projects, setProjects] = useState(() => {
    const saved = localStorage.getItem('projects_db');
    return saved ? JSON.parse(saved) : [];
  });
  const [loading, setLoading] = useState(true);
  
  const handleUpdateProgress = (id, newProgress) => {
    const progressVal = Math.max(0, Math.min(100, newProgress));
    
    const updated = projects.map(proj => {
      const projId = proj.projectId || proj.id;
      if (projId === id) {
        let status = proj.status || 'In Progress';
        if (progressVal === 100) {
          status = 'Completed';
        } else if (progressVal > 0 && status === 'Planning') {
          status = 'In Progress';
        } else if (progressVal < 100 && status === 'Completed') {
          status = 'In Progress';
        }
        return { 
          ...proj, 
          progress: progressVal,
          status: status
        };
      }
      return proj;
    });

    setProjects(updated);
    localStorage.setItem('projects_db', JSON.stringify(updated));
  };
  
  // Modal states
  const [showAddModal, setShowAddModal] = useState(false);
  const [newProj, setNewProj] = useState({
    name: '',
    deadline: '',
    status: 'In Progress',
    progress: 0,
    team: 'Development'
  });

  useEffect(() => {
    fetchProjects();
  }, []);

  const fetchProjects = async () => {
    try {
      const response = await api.get('/projects');
      setProjects(response.data);
      localStorage.setItem('projects_db', JSON.stringify(response.data));
    } catch (error) {
      console.warn('Backend unavailable. Falling back to local/dummy data.');
      const saved = localStorage.getItem('projects_db');
      if (saved) {
        setProjects(JSON.parse(saved));
      } else {
        setProjects(dummyProjects);
        localStorage.setItem('projects_db', JSON.stringify(dummyProjects));
      }
    } finally {
      setLoading(false);
    }
  };

  const handleAddProject = async (e) => {
    e.preventDefault();
    const projectData = {
      projectName: newProj.name,
      deadline: newProj.deadline,
      status: newProj.status
    };

    try {
      const response = await api.post('/projects', projectData);
      setProjects([...projects, response.data]);
    } catch (error) {
      console.error('Error adding project:', error);
      console.warn('Backend unavailable. Adding to local state (fallback).');
      
      const fallbackProj = {
        id: `PROJ${Math.floor(Math.random() * 900) + 100}`,
        name: newProj.name,
        progress: parseInt(newProj.progress || '0'),
        status: newProj.status,
        team: newProj.team,
        deadline: newProj.deadline || '2024-12-31'
      };
      const updated = [...projects, fallbackProj];
      setProjects(updated);
      localStorage.setItem('projects_db', JSON.stringify(updated));
    }

    setNewProj({ name: '', deadline: '', status: 'In Progress', progress: 0, team: 'Development' });
    setShowAddModal(false);
  };

  const handleDeleteProject = async (id) => {
    if (!window.confirm('Are you sure you want to delete this project?')) return;

    try {
      await api.delete(`/projects/${id}`);
      const updated = projects.filter(proj => (proj.projectId || proj.id) !== id);
      setProjects(updated);
      localStorage.setItem('projects_db', JSON.stringify(updated));
    } catch (error) {
      console.warn('Backend unavailable. Removing from local state (fallback).');
      const updated = projects.filter(proj => (proj.projectId || proj.id) !== id);
      setProjects(updated);
      localStorage.setItem('projects_db', JSON.stringify(updated));
    }
  };

  if (loading) {
    return <div className="text-center py-5">Loading projects...</div>;
  }

  return (
    <div className="container-fluid p-0 position-relative">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h2 className="fw-bold mb-0">Project Management</h2>
        <button 
          className="btn btn-primary d-flex align-items-center gap-2"
          onClick={() => setShowAddModal(true)}
        >
          <Plus size={18} /> Create Project
        </button>
      </div>

      <div className="row">
        {projects.map((project) => {
          const id = project.projectId || project.id;
          const name = project.projectName || project.name;
          const status = project.status || 'In Progress';
          const progress = project.progress || Math.floor(Math.random() * 100);
          const team = project.team || 'Development';
          const deadline = project.deadline || '2024-12-31';

          return (
          <div key={id} className="col-md-6 mb-4">
            <div className="card h-100">
              <div className="card-body">
                <div className="d-flex justify-content-between align-items-start mb-3">
                  <div>
                    <h5 className="card-title fw-bold mb-1">{name}</h5>
                    <span className="badge bg-light text-dark">{id}</span>
                  </div>
                  <div className="d-flex align-items-center gap-2">
                    <span className={`badge ${
                      status === 'Completed' ? 'bg-success' : 
                      status === 'In Progress' ? 'bg-primary' : 'bg-warning text-dark'
                    }`}>
                      {status}
                    </span>
                    <button 
                      className="btn btn-sm btn-light text-danger border-0 p-1"
                      onClick={() => handleDeleteProject(id)}
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                </div>
                
                <div className="mb-4">
                  <div className="d-flex justify-content-between align-items-center mb-1">
                    <small className="text-muted fw-medium">Progress</small>
                    <div className="d-flex align-items-center gap-2">
                      <button 
                        type="button"
                        className="btn btn-sm btn-outline-secondary p-0 fw-bold d-flex align-items-center justify-content-center"
                        onClick={() => handleUpdateProgress(id, progress - 5)}
                        style={{ fontSize: '0.75rem', width: 22, height: 20 }}
                        title="Decrease Progress"
                      >
                        -
                      </button>
                      <small className="fw-bold" style={{ minWidth: '35px', textAlign: 'center' }}>{progress}%</small>
                      <button 
                        type="button"
                        className="btn btn-sm btn-outline-secondary p-0 fw-bold d-flex align-items-center justify-content-center"
                        onClick={() => handleUpdateProgress(id, progress + 5)}
                        style={{ fontSize: '0.75rem', width: 22, height: 20 }}
                        title="Increase Progress"
                      >
                        +
                      </button>
                    </div>
                  </div>
                  <div className="progress" style={{ height: '8px' }}>
                    <div 
                      className={`progress-bar ${progress === 100 ? 'bg-success' : 'bg-primary'}`}
                      role="progressbar" 
                      style={{ width: `${progress}%` }} 
                      aria-valuenow={progress} 
                      aria-valuemin="0" 
                      aria-valuemax="100"
                    ></div>
                  </div>
                </div>

                <div className="d-flex justify-content-between align-items-center bg-light p-3 rounded">
                  <div className="d-flex align-items-center gap-2 text-muted">
                    <Users size={18} />
                    <small className="fw-medium">{team}</small>
                  </div>
                  <div className="d-flex align-items-center gap-2 text-muted">
                    <Clock size={18} />
                    <small className="fw-medium">{deadline}</small>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )})}
      </div>

      {/* Add Project Modal */}
      {showAddModal && (
        <div className="modal-backdrop fade show" style={{ zIndex: 1040 }}></div>
      )}

      {showAddModal && (
        <div className="modal fade show d-block" tabIndex="-1" role="dialog" style={{ zIndex: 1050 }}>
          <div className="modal-dialog modal-dialog-centered" role="document">
            <div className="modal-content shadow-lg border-0" style={{ borderRadius: '15px' }}>
              <div className="modal-header border-0 pb-0 pt-4 px-4 d-flex justify-content-between align-items-center">
                <h5 className="modal-title fw-bold fs-4">Create New Project</h5>
                <button 
                  type="button" 
                  className="btn btn-sm btn-light rounded-circle p-2 border-0" 
                  onClick={() => setShowAddModal(false)}
                >
                  <X size={18} />
                </button>
              </div>
              <form onSubmit={handleAddProject}>
                <div className="modal-body p-4">
                  <div className="mb-3">
                    <label className="form-label fw-semibold text-muted small">Project Name</label>
                    <input 
                      type="text" 
                      className="form-control bg-light border-0"
                      value={newProj.name}
                      onChange={(e) => setNewProj({...newProj, name: e.target.value})}
                      required 
                    />
                  </div>
                  <div className="row mb-3">
                    <div className="col">
                      <label className="form-label fw-semibold text-muted small">Deadline</label>
                      <input 
                        type="date" 
                        className="form-control bg-light border-0"
                        value={newProj.deadline}
                        onChange={(e) => setNewProj({...newProj, deadline: e.target.value})}
                        required
                      />
                    </div>
                    <div className="col">
                      <label className="form-label fw-semibold text-muted small">Team Name</label>
                      <input 
                        type="text" 
                        className="form-control bg-light border-0"
                        value={newProj.team}
                        onChange={(e) => setNewProj({...newProj, team: e.target.value})}
                      />
                    </div>
                  </div>
                  <div className="row mb-3">
                    <div className="col">
                      <label className="form-label fw-semibold text-muted small">Initial Progress (%)</label>
                      <input 
                        type="number" 
                        className="form-control bg-light border-0"
                        value={newProj.progress}
                        onChange={(e) => setNewProj({...newProj, progress: e.target.value})}
                        min="0"
                        max="100"
                      />
                    </div>
                    <div className="col">
                      <label className="form-label fw-semibold text-muted small">Status</label>
                      <select 
                        className="form-select bg-light border-0"
                        value={newProj.status}
                        onChange={(e) => setNewProj({...newProj, status: e.target.value})}
                      >
                        <option>In Progress</option>
                        <option>Completed</option>
                        <option>Planning</option>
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
                    Save Project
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

export default ProjectManagement;
