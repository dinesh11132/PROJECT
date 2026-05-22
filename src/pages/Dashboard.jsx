import React, { useState, useEffect } from 'react';
import { Users, Building2, FolderKanban, CheckSquare, CalendarClock, Clock as ClockIcon, Power, User, Briefcase, Mail } from 'lucide-react';
import { PieChart, Pie, Cell, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts';
import { Link } from 'react-router-dom';
import { dummyEmployees, dummyDepartments, dummyProjects, dummyTasks, dummyLeaves, dummyAttendance, employeeStatusData, projectStatsData } from '../services/dummyData';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';

const COLORS = ['#4f46e5', '#f59e0b', '#ef4444'];

const DashboardCard = ({ title, value, icon: Icon, colorClass }) => (
  <div className="col-md-6 col-xl-3 mb-4">
    <div className={`card h-100 stat-card`}>
      <div className="card-body d-flex align-items-center">
        <div className="me-3">
          <div className="stat-icon">
            <Icon size={24} />
          </div>
        </div>
        <div>
          <h6 className="text-muted-custom mb-1">{title}</h6>
          <h3 className="mb-0 fw-bold">{value}</h3>
        </div>
      </div>
    </div>
  </div>
);

const Dashboard = () => {
  const { user } = useAuth();
  
  // Admin/Manager Stats
  const [stats, setStats] = useState(() => {
    const saved = localStorage.getItem('employees_db');
    const list = saved ? JSON.parse(saved) : dummyEmployees;
    return {
      employees: list.length,
      departments: dummyDepartments.length,
      projects: dummyProjects.length,
      pendingTasks: dummyTasks.filter(t => t.status !== 'Completed').length,
      pendingLeaves: dummyLeaves.filter(l => l.status === 'Pending').length,
    };
  });

  // Employee-specific databases state
  const [tasks, setTasks] = useState(() => {
    const saved = localStorage.getItem('tasks_db');
    return saved ? JSON.parse(saved) : dummyTasks;
  });
  const [leaves, setLeaves] = useState(() => {
    const saved = localStorage.getItem('leaves_db');
    return saved ? JSON.parse(saved) : dummyLeaves;
  });
  const [attendance, setAttendance] = useState(() => {
    const saved = localStorage.getItem('attendance_db');
    return saved ? JSON.parse(saved) : dummyAttendance;
  });

  // Employee clock-in/out shift timers
  const [checkInState, setCheckInState] = useState(() => {
    const saved = localStorage.getItem(`checkin_${user?.email}`);
    return saved ? JSON.parse(saved) : null;
  });
  const [elapsed, setElapsed] = useState('');

  useEffect(() => {
    let interval;
    if (checkInState) {
      interval = setInterval(() => {
        const diffMs = Date.now() - checkInState.timestamp;
        const hours = Math.floor(diffMs / 3600000);
        const minutes = Math.floor((diffMs % 3600000) / 60000);
        const seconds = Math.floor((diffMs % 60000) / 1000);
        setElapsed(`${hours}h ${minutes}m ${seconds}s`);
      }, 1000);
    } else {
      setElapsed('');
    }
    return () => clearInterval(interval);
  }, [checkInState]);

  useEffect(() => {
    fetchDashboardStats();
  }, []);

  const fetchDashboardStats = async () => {
    try {
      const [employeesRes, deptsRes, projectsRes, tasksRes, leavesRes] = await Promise.all([
        api.get('/employees'),
        api.get('/departments'),
        api.get('/projects'),
        api.get('/tasks'),
        api.get('/leaves')
      ]);

      setStats({
        employees: employeesRes.data.length,
        departments: deptsRes.data.length,
        projects: projectsRes.data.length,
        pendingTasks: tasksRes.data.filter(t => t.status !== 'Completed').length,
        pendingLeaves: leavesRes.data.filter(l => l.status === 'Pending').length,
      });
      setTasks(tasksRes.data);
      localStorage.setItem('tasks_db', JSON.stringify(tasksRes.data));
      setLeaves(leavesRes.data);
      localStorage.setItem('leaves_db', JSON.stringify(leavesRes.data));
    } catch (error) {
      console.error('Error fetching dashboard stats:', error);
      console.warn('Backend unavailable. Falling back to local states.');
      const saved = localStorage.getItem('employees_db');
      const list = saved ? JSON.parse(saved) : dummyEmployees;
      setStats({
        employees: list.length,
        departments: dummyDepartments.length,
        projects: dummyProjects.length,
        pendingTasks: dummyTasks.filter(t => t.status !== 'Completed').length,
        pendingLeaves: dummyLeaves.filter(l => l.status === 'Pending').length,
      });

      // Synchronize database states from localStorage
      setTasks(JSON.parse(localStorage.getItem('tasks_db') || JSON.stringify(dummyTasks)));
      setLeaves(JSON.parse(localStorage.getItem('leaves_db') || JSON.stringify(dummyLeaves)));
      setAttendance(JSON.parse(localStorage.getItem('attendance_db') || JSON.stringify(dummyAttendance)));
    }
  };

  const handleClockIn = () => {
    const now = new Date();
    const timestamp = now.getTime();
    const timeStr = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    const dateStr = now.toISOString().split('T')[0];

    const state = { timestamp, timeStr, dateStr };
    setCheckInState(state);
    localStorage.setItem(`checkin_${user?.email}`, JSON.stringify(state));

    const newRecord = {
      attendanceId: `ATT${Math.floor(Math.random() * 900) + 100}`,
      date: dateStr,
      employee: user?.name || 'Peter Parker',
      status: 'Present',
      checkIn: timeStr,
      checkOut: '--'
    };
    const updated = [newRecord, ...attendance];
    setAttendance(updated);
    localStorage.setItem('attendance_db', JSON.stringify(updated));
  };

  const handleClockOut = () => {
    if (!checkInState) return;
    const now = new Date();
    const timeStr = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    
    const diffMs = now.getTime() - checkInState.timestamp;
    const totalMinutes = Math.floor(diffMs / 60000);

    const updated = attendance.map(rec => {
      const isToday = rec.date === checkInState.dateStr;
      const isMe = (rec.employeeId ? `Emp ${rec.employeeId}` : rec.employee || '').toLowerCase() === (user?.name || '').toLowerCase();
      if (isToday && isMe && rec.checkOut === '--') {
        return { 
          ...rec, 
          checkOut: timeStr,
          status: `Present (${totalMinutes}m logged)`
        };
      }
      return rec;
    });

    setAttendance(updated);
    localStorage.setItem('attendance_db', JSON.stringify(updated));
    setCheckInState(null);
    localStorage.removeItem(`checkin_${user?.email}`);
  };

  // Filtered lists for current employee
  const myTasks = tasks.filter(task => {
    const assigneeName = (task.assignedEmployee ? `Emp ${task.assignedEmployee}` : task.assignee || '').toLowerCase();
    return assigneeName === user?.name?.toLowerCase();
  });

  const myLeaves = leaves.filter(leave => {
    const empName = (leave.employeeId ? `Emp ${leave.employeeId}` : leave.employee || '').toLowerCase();
    return empName === user?.name?.toLowerCase();
  });
  return (
    <div className="container-fluid p-0">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h2 className="fw-bold mb-0">Dashboard Overview</h2>
      </div>

      {user?.role !== 'Employee' && (
        <>
          <div className="row">
            <DashboardCard title="Total Employees" value={stats.employees} icon={Users} />
            <DashboardCard title="Total Departments" value={stats.departments} icon={Building2} />
            <DashboardCard title="Total Projects" value={stats.projects} icon={FolderKanban} />
            <DashboardCard title="Pending Tasks" value={stats.pendingTasks} icon={CheckSquare} />
          </div>

          <div className="row mb-4">
            <div className="col-lg-8">
              <div className="card h-100">
                <div className="card-body">
                  <h5 className="card-title fw-bold mb-4">Project Statistics (Yearly)</h5>
                  <div style={{ height: '300px' }}>
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={projectStatsData}>
                        <CartesianGrid strokeDasharray="3 3" vertical={false} />
                        <XAxis dataKey="name" />
                        <YAxis />
                        <Tooltip cursor={{fill: 'transparent'}} />
                        <Bar dataKey="completed" name="Completed Projects" fill="#4f46e5" radius={[4, 4, 0, 0]} />
                        <Bar dataKey="new" name="Active Projects" fill="#14b8a6" radius={[4, 4, 0, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </div>
              </div>
            </div>
            
            <div className="col-lg-4 mt-4 mt-lg-0">
              <div className="card h-100">
                <div className="card-body d-flex flex-column">
                  <h5 className="card-title fw-bold mb-4">Employee Status</h5>
                  <div className="flex-grow-1" style={{ minHeight: '250px' }}>
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={employeeStatusData}
                          innerRadius={60}
                          outerRadius={80}
                          paddingAngle={5}
                          dataKey="value"
                        >
                          {employeeStatusData.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                          ))}
                        </Pie>
                        <Tooltip />
                      </PieChart>
                    </ResponsiveContainer>
                  </div>
                  <div className="d-flex justify-content-center gap-3 mt-3">
                    {employeeStatusData.map((entry, index) => (
                      <div key={entry.name} className="d-flex align-items-center gap-1">
                        <div style={{ width: 10, height: 10, backgroundColor: COLORS[index], borderRadius: 2 }}></div>
                        <small className="text-muted">{entry.name}</small>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="row">
            <div className="col-md-6 col-lg-3 mb-4">
              <div className="card bg-primary text-white h-100 border-0" style={{ backgroundImage: 'linear-gradient(45deg, #4f46e5, #3b82f6)' }}>
                <div className="card-body d-flex flex-column justify-content-center text-center">
                  <CalendarClock size={32} className="mx-auto mb-3 opacity-75" />
                  <h1 className="display-5 fw-bold mb-0">{stats.pendingLeaves}</h1>
                  <p className="mb-0 opacity-75">Pending Leave Requests</p>
                </div>
              </div>
            </div>
            
            <div className="col-md-6 col-lg-9 mb-4">
              <div className="card h-100">
                <div className="card-body">
                  <div className="d-flex justify-content-between align-items-center mb-3">
                    <h5 className="card-title fw-bold mb-0">Recent Activity</h5>
                    <a href="#" className="text-primary text-decoration-none small fw-medium">View All</a>
                  </div>
                  <div className="list-group list-group-flush border-0">
                    <div className="list-group-item px-0 border-light py-3 d-flex align-items-center gap-3">
                      <div className="avatar bg-success-subtle text-success" style={{ width: 36, height: 36 }}>+</div>
                      <div>
                        <h6 className="mb-0 fw-semibold">New employee added</h6>
                        <small className="text-muted">Emily Davis joined the Marketing department.</small>
                      </div>
                      <small className="ms-auto text-muted">2 hours ago</small>
                    </div>
                    <div className="list-group-item px-0 border-light py-3 d-flex align-items-center gap-3">
                      <div className="avatar bg-primary-subtle text-primary" style={{ width: 36, height: 36 }}>P</div>
                      <div>
                        <h6 className="mb-0 fw-semibold">Project Phase Completed</h6>
                        <small className="text-muted">Website Redesign phase 1 completed.</small>
                      </div>
                      <small className="ms-auto text-muted">5 hours ago</small>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </>
      )}

      {/* Employee Role-Tailored Dashboard Panel */}
      {user?.role === 'Employee' && (
        <div className="row">
          {/* Welcome Card & Shift Timer */}
          <div className="col-12 mb-4">
            <div className="card border-0 bg-dark text-white p-4 shadow-lg position-relative overflow-hidden" style={{ borderRadius: '16px', backgroundImage: 'linear-gradient(135deg, #1e1b4b 0%, #0f172a 100%)' }}>
              <div className="position-relative" style={{ zIndex: 2 }}>
                <h4 className="fw-bold mb-1">Welcome back, {user?.name}!</h4>
                <p className="text-white-50 mb-3">You are logged into the [Integrated Corporate Workflow Platform] as an Employee.</p>
                <div className="d-flex flex-wrap align-items-center gap-4">
                  <div className="d-flex align-items-center gap-2">
                    <span className={`d-inline-block rounded-circle ${checkInState ? 'bg-success' : 'bg-danger'} shadow`} style={{ width: 12, height: 12 }}></span>
                    <span className="fw-medium">{checkInState ? 'Shift Status: Clocked In' : 'Shift Status: Not Clocked In'}</span>
                  </div>
                  {checkInState && (
                    <div className="text-warning fw-bold d-flex align-items-center gap-2 fs-5">
                      <ClockIcon size={18} />
                      <span>Shift Duration: {elapsed || 'Calculating...'}</span>
                    </div>
                  )}
                  <div className="ms-md-auto mt-2 mt-md-0">
                    {!checkInState ? (
                      <button onClick={handleClockIn} className="btn btn-success fw-bold d-flex align-items-center gap-2 px-4 py-2" style={{ borderRadius: '8px' }}>
                        <Power size={18} /> Clock In Shift
                      </button>
                    ) : (
                      <button onClick={handleClockOut} className="btn btn-danger fw-bold d-flex align-items-center gap-2 px-4 py-2" style={{ borderRadius: '8px' }}>
                        <Power size={18} /> Clock Out Shift
                      </button>
                    )}
                  </div>
                </div>
              </div>
              <div className="position-absolute" style={{ right: '-30px', top: '-30px', width: '180px', height: '180px', background: 'radial-gradient(circle, rgba(255,255,255,0.06) 0%, rgba(255,255,255,0) 70%)', borderRadius: '50%' }}></div>
            </div>
          </div>

          {/* Quick Metrics */}
          <div className="col-md-4 mb-4">
            <div className="card h-100 border-start border-4 border-primary">
              <div className="card-body p-4">
                <div className="d-flex justify-content-between align-items-center mb-3">
                  <div>
                    <h6 className="text-muted-custom mb-1">My Active Tasks</h6>
                    <h3 className="mb-0 fw-bold">{myTasks.filter(t => t.status !== 'Completed').length} Pending</h3>
                  </div>
                  <div className="stat-icon bg-primary-subtle text-primary p-3 rounded-3">
                    <CheckSquare size={24} />
                  </div>
                </div>
                <div className="d-flex gap-3 text-muted small">
                  <span>Pending: {myTasks.filter(t => t.status === 'Pending').length}</span>
                  <span>In Progress: {myTasks.filter(t => t.status === 'In Progress').length}</span>
                  <span>Completed: {myTasks.filter(t => t.status === 'Completed').length}</span>
                </div>
                <Link to="/tasks" className="btn btn-link p-0 text-primary text-decoration-none small fw-medium mt-3 d-inline-block">View My Tasks →</Link>
              </div>
            </div>
          </div>

          <div className="col-md-4 mb-4">
            <div className="card h-100 border-start border-4 border-warning">
              <div className="card-body p-4">
                <div className="d-flex justify-content-between align-items-center mb-3">
                  <div>
                    <h6 className="text-muted-custom mb-1">My Leave Requests</h6>
                    <h3 className="mb-0 fw-bold">{myLeaves.filter(l => l.status === 'Pending').length} Pending</h3>
                  </div>
                  <div className="stat-icon bg-warning-subtle text-warning p-3 rounded-3">
                    <CalendarClock size={24} />
                  </div>
                </div>
                <div className="d-flex gap-3 text-muted small">
                  <span>Approved: {myLeaves.filter(l => l.status === 'Approved').length}</span>
                  <span>Rejected: {myLeaves.filter(l => l.status === 'Rejected').length}</span>
                </div>
                <Link to="/leave" className="btn btn-link p-0 text-warning text-decoration-none small fw-medium mt-3 d-inline-block">Request Leave →</Link>
              </div>
            </div>
          </div>

          <div className="col-md-4 mb-4">
            <div className="card h-100 border-start border-4 border-success">
              <div className="card-body p-4">
                <div className="d-flex justify-content-between align-items-center mb-3">
                  <div>
                    <h6 className="text-muted-custom mb-1">My Profile & Info</h6>
                    <h5 className="mb-0 fw-bold">{user?.name}</h5>
                  </div>
                  <div className="stat-icon bg-success-subtle text-success p-3 rounded-3">
                    <User size={24} />
                  </div>
                </div>
                <div className="text-muted small">
                  <div>Role: {user?.role}</div>
                  <div>Email: {user?.email}</div>
                </div>
                <Link to="/profile" className="btn btn-link p-0 text-success text-decoration-none small fw-medium mt-3 d-inline-block">Manage Profile →</Link>
              </div>
            </div>
          </div>

          {/* Detailed Lists */}
          <div className="col-lg-8 mb-4">
            <div className="card h-100">
              <div className="card-body">
                <div className="d-flex justify-content-between align-items-center mb-3">
                  <h5 className="card-title fw-bold mb-0">My Tasks</h5>
                  <Link to="/tasks" className="text-primary text-decoration-none small fw-medium">View All</Link>
                </div>
                <div className="table-responsive">
                  <table className="table table-hover align-middle mb-0">
                    <thead className="table-light">
                      <tr>
                        <th>Title</th>
                        <th>Deadline</th>
                        <th>Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {myTasks.length === 0 ? (
                        <tr>
                          <td colSpan="3" className="text-center text-muted py-4">No tasks assigned to you.</td>
                        </tr>
                      ) : (
                        myTasks.slice(0, 5).map(t => (
                          <tr key={t.taskId || t.id}>
                            <td className="fw-semibold">{t.taskName || t.title}</td>
                            <td className="text-muted-custom">{t.deadline || 'N/A'}</td>
                            <td>
                              <span className={`badge ${
                                t.status === 'Completed' ? 'bg-success-subtle text-success' : 
                                t.status === 'In Progress' ? 'bg-primary-subtle text-primary' : 'bg-warning-subtle text-warning'
                              }`}>
                                {t.status}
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
          </div>

          <div className="col-lg-4 mb-4">
            <div className="card h-100">
              <div className="card-body">
                <div className="d-flex justify-content-between align-items-center mb-3">
                  <h5 className="card-title fw-bold mb-0">My Attendance Logs</h5>
                  <Link to="/attendance" className="text-primary text-decoration-none small fw-medium">View Logs</Link>
                </div>
                <div className="list-group list-group-flush">
                  {attendance
                    .filter(rec => (rec.employeeId ? `Emp ${rec.employeeId}` : rec.employee || '').toLowerCase() === user?.name?.toLowerCase())
                    .slice(0, 4)
                    .map((rec, i) => (
                      <div key={rec.attendanceId || i} className="list-group-item px-0 py-2 d-flex justify-content-between align-items-center border-light">
                        <div>
                          <small className="text-muted d-block">{rec.date}</small>
                          <span className="fw-medium">In: {rec.checkIn} | Out: {rec.checkOut}</span>
                        </div>
                        <span className={`badge ${rec.status.includes('Present') ? 'bg-success-subtle text-success' : 'bg-danger-subtle text-danger'}`}>
                          {rec.status.includes('Present') ? 'Present' : rec.status}
                        </span>
                      </div>
                    ))}
                  {attendance.filter(rec => (rec.employeeId ? `Emp ${rec.employeeId}` : rec.employee || '').toLowerCase() === user?.name?.toLowerCase()).length === 0 && (
                    <div className="text-center text-muted py-4">No attendance logs found.</div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Dashboard;
