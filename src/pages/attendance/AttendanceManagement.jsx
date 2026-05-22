import React, { useState, useEffect } from 'react';
import { Calendar, Download, Clock as ClockIcon, Power } from 'lucide-react';
import { dummyAttendance } from '../../services/dummyData';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { jsPDF } from 'jspdf';

const AttendanceManagement = () => {
  const { user } = useAuth();
  const [attendance, setAttendance] = useState([]);
  const [loading, setLoading] = useState(true);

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
    fetchAttendance();
  }, []);

  const fetchAttendance = async () => {
    try {
      const response = await api.get('/attendance');
      setAttendance(response.data);
      localStorage.setItem('attendance_db', JSON.stringify(response.data));
    } catch (error) {
      console.error('Error fetching attendance:', error);
      console.warn('Backend unavailable. Falling back to dummy data.');
      const saved = localStorage.getItem('attendance_db');
      if (saved) {
        setAttendance(JSON.parse(saved));
      } else {
        setAttendance(dummyAttendance);
        localStorage.setItem('attendance_db', JSON.stringify(dummyAttendance));
      }
    } finally {
      setLoading(false);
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

  const generateAttendancePDF = () => {
    const doc = new jsPDF();
    
    // Header banner
    doc.setFillColor(34, 43, 69);
    doc.rect(0, 0, 210, 40, 'F');
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(18);
    doc.setFont('helvetica', 'bold');
    doc.text('INTEGRATED CORPORATE WORKFLOW PLATFORM', 14, 20);
    doc.setFontSize(14);
    doc.setFont('helvetica', 'normal');
    doc.text('Attendance Management Report', 14, 30);

    // Metadata
    doc.setTextColor(0, 0, 0);
    doc.setFontSize(10);
    doc.text(`Report Date: ${new Date().toLocaleDateString()}`, 14, 50);
    doc.text(`Role: ${user?.role || 'User'}`, 14, 56);
    doc.text(`Name: ${user?.name || 'User'}`, 14, 62);

    // Table headers
    let startY = 75;
    doc.setFont('helvetica', 'bold');
    doc.text('Date', 14, startY);
    doc.text('Employee', 50, startY);
    doc.text('Status', 100, startY);
    doc.text('Check In', 140, startY);
    doc.text('Check Out', 175, startY);
    
    // Draw line
    doc.setDrawColor(200, 200, 200);
    doc.line(14, startY + 2, 196, startY + 2);
    
    // Rows
    doc.setFont('helvetica', 'normal');
    let currentY = startY + 10;
    
    const records = attendance.filter(record => {
      if (user?.role === 'Employee' || user?.role === 'Manager') {
        const empName = (record.employeeId ? `Emp ${record.employeeId}` : record.employee || '').toLowerCase();
        return empName === user.name.toLowerCase();
      }
      return true;
    });

    records.forEach(rec => {
      if (currentY > 275) {
        doc.addPage();
        currentY = 20;
        // Repeat headers
        doc.setFont('helvetica', 'bold');
        doc.text('Date', 14, currentY);
        doc.text('Employee', 50, currentY);
        doc.text('Status', 100, currentY);
        doc.text('Check In', 140, currentY);
        doc.text('Check Out', 175, currentY);
        doc.line(14, currentY + 2, 196, currentY + 2);
        doc.setFont('helvetica', 'normal');
        currentY += 10;
      }
      
      const date = rec.date || '2026-05-17';
      const employeeName = rec.employeeId ? `Emp ${rec.employeeId}` : rec.employee || 'Unknown';
      const status = rec.status || 'Present';
      const checkIn = rec.checkIn || '--';
      const checkOut = rec.checkOut || '--';
      
      doc.text(date, 14, currentY);
      doc.text(employeeName, 50, currentY);
      doc.text(status, 100, currentY);
      doc.text(checkIn, 140, currentY);
      doc.text(checkOut, 175, currentY);
      
      currentY += 8;
    });

    doc.save(`Attendance_Report_${new Date().toISOString().split('T')[0]}.pdf`);
  };

  if (loading) {
    return <div className="text-center py-5">Loading attendance records...</div>;
  }

  return (
    <div className="container-fluid p-0">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <div>
          <h2 className="fw-bold mb-1">Attendance Management</h2>
          <p className="text-muted mb-0">Daily attendance records and reports.</p>
        </div>
        <button 
          onClick={generateAttendancePDF} 
          className="btn btn-outline-primary d-flex align-items-center gap-2"
        >
          <Download size={18} /> Generate PDF Report
        </button>
      </div>

      {/* Clock In / Out Premium Widget Card */}
      <div className="card mb-4 shadow-sm border-0 bg-dark text-white position-relative overflow-hidden" style={{ borderRadius: '15px' }}>
        <div className="card-body p-4 position-relative" style={{ zIndex: 1 }}>
          <div className="row align-items-center">
            <div className="col-md-8 mb-3 mb-md-0">
              <div className="d-flex align-items-center gap-3 mb-2">
                <span className={`d-inline-block rounded-circle ${checkInState ? 'bg-success' : 'bg-danger'} shadow`} style={{ width: '12px', height: '12px' }}></span>
                <h4 className="fw-bold mb-0">
                  {checkInState ? 'Active Shift Started' : 'Not Clocked In'}
                </h4>
              </div>
              <p className="text-light-50 mb-0 opacity-75">
                {checkInState 
                  ? `Clocked In at: ${checkInState.timeStr} (Today: ${checkInState.dateStr})` 
                  : 'Start your shift now to record daily work attendance logs.'
                }
              </p>
              {checkInState && (
                <div className="mt-3 d-flex align-items-center gap-2 text-warning fw-semibold fs-5">
                  <ClockIcon size={20} />
                  <span>Logged Time: {elapsed || 'Calculating...'}</span>
                </div>
              )}
            </div>
            <div className="col-md-4 text-md-end">
              {!checkInState ? (
                <button 
                  onClick={handleClockIn} 
                  className="btn btn-success btn-lg px-4 fw-bold shadow d-inline-flex align-items-center gap-2"
                  style={{ borderRadius: '10px' }}
                >
                  <Power size={20} /> Clock In Shift
                </button>
              ) : (
                <button 
                  onClick={handleClockOut} 
                  className="btn btn-danger btn-lg px-4 fw-bold shadow d-inline-flex align-items-center gap-2"
                  style={{ borderRadius: '10px' }}
                >
                  <Power size={20} /> Clock Out Shift
                </button>
              )}
            </div>
          </div>
        </div>
        {/* Subtle decorative background gradient */}
        <div className="position-absolute" style={{ right: '-50px', top: '-50px', width: '200px', height: '200px', background: 'radial-gradient(circle, rgba(255,255,255,0.08) 0%, rgba(255,255,255,0) 70%)', borderRadius: '50%' }}></div>
      </div>

      <div className="card mb-4">
        <div className="card-body p-3">
          <div className="d-flex align-items-center gap-3">
            <Calendar size={20} className="text-primary" />
            <input type="date" className="form-control w-auto border-0 bg-light fw-medium" defaultValue="2026-05-17" />
          </div>
        </div>
      </div>

      <div className="card">
        <div className="table-responsive">
          <table className="table table-hover mb-0">
            <thead className="table-light">
              <tr>
                <th className="px-4 py-3">Date</th>
                <th className="px-4 py-3">Employee</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Check In</th>
                <th className="px-4 py-3">Check Out</th>
              </tr>
            </thead>
            <tbody>
              {(() => {
                const filteredAttendance = attendance.filter(record => {
                  if (user?.role === 'Employee' || user?.role === 'Manager') {
                    const empName = (record.employeeId ? `Emp ${record.employeeId}` : record.employee || '').toLowerCase();
                    return empName === user.name.toLowerCase();
                  }
                  return true;
                });

                return filteredAttendance.map((record, index) => {
                  const date = record.date || '2026-05-17';
                  const employeeName = record.employeeId ? `Emp ${record.employeeId}` : record.employee || 'Unknown';
                  const status = record.status || 'Present';
                  const checkIn = record.checkIn || '09:00 AM';
                  const checkOut = record.checkOut || '05:00 PM';

                  return (
                    <tr key={record.attendanceId || index}>
                      <td className="px-4 py-3 text-muted-custom">{date}</td>
                      <td className="px-4 py-3 fw-medium">{employeeName}</td>
                      <td className="px-4 py-3">
                        <span className={`badge ${status === 'Present' ? 'bg-success-subtle text-success' : 'bg-danger-subtle text-danger'}`}>
                          {status}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-muted-custom">{checkIn}</td>
                      <td className="px-4 py-3 text-muted-custom">{checkOut}</td>
                    </tr>
                  );
                });
              })()}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default AttendanceManagement;
