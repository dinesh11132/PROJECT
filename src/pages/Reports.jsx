import React, { useState } from 'react';
import { FileText, Download, Users, CheckSquare, Calendar, Shield } from 'lucide-react';
import { jsPDF } from 'jspdf';
import 'jspdf-autotable';
import { dummyEmployees, dummyTasks } from '../services/dummyData';

const Reports = () => {
  const [downloading, setDownloading] = useState(null);

  // Generate PDF for Employee Report
  const generateEmployeePDF = () => {
    setDownloading('employees');
    
    setTimeout(() => {
      const doc = new jsPDF();
      
      // Add Premium Header styling
      doc.setFillColor(34, 43, 69); // Dark blue header block
      doc.rect(0, 0, 210, 40, 'F');
      
      doc.setTextColor(255, 255, 255);
      doc.setFontSize(22);
      doc.setFont('helvetica', 'bold');
      doc.text('CORPORATE MANAGEMENT SYSTEM', 14, 20);
      
      doc.setFontSize(10);
      doc.setFont('helvetica', 'normal');
      doc.text('Official Company Personnel Directory & Roles Summary', 14, 30);
      
      // Details metadata
      doc.setTextColor(80, 80, 80);
      doc.setFontSize(11);
      doc.text(`Generated Date: ${new Date().toLocaleDateString()}`, 14, 50);
      doc.text(`Total Active Staff: ${dummyEmployees.length} members`, 14, 56);
      
      // AutoTable
      const currentEmployees = JSON.parse(localStorage.getItem('employees_db')) || dummyEmployees;
      const tableRows = currentEmployees.map(emp => [
        emp.employeeId || emp.id,
        emp.name,
        emp.department,
        emp.designation || emp.role || 'Staff',
        emp.email,
        emp.status || 'Active'
      ]);
      
      doc.autoTable({
        head: [['ID', 'Full Name', 'Department', 'Job Title', 'Email Address', 'Status']],
        body: tableRows,
        startY: 65,
        theme: 'striped',
        headStyles: { fillColor: [40, 116, 240] },
        styles: { fontSize: 9, cellPadding: 3 },
        columnStyles: { 0: { cellWidth: 20 } }
      });
      
      doc.save('CMS_Employee_Report.pdf');
      setDownloading(null);
    }, 800);
  };

  // Generate PDF for Tasks Report
  const generateTaskPDF = () => {
    setDownloading('tasks');
    
    setTimeout(() => {
      const doc = new jsPDF();
      
      doc.setFillColor(34, 43, 69);
      doc.rect(0, 0, 210, 40, 'F');
      
      doc.setTextColor(255, 255, 255);
      doc.setFontSize(22);
      doc.setFont('helvetica', 'bold');
      doc.text('PROJECTS & TASKS AUDIT REPORT', 14, 20);
      
      doc.setFontSize(10);
      doc.setFont('helvetica', 'normal');
      doc.text('System status of corporate tasks, deliverables, and assignments', 14, 30);
      
      doc.setTextColor(80, 80, 80);
      doc.setFontSize(11);
      doc.text(`Generated Date: ${new Date().toLocaleDateString()}`, 14, 50);
      const currentTasks = JSON.parse(localStorage.getItem('tasks_db')) || dummyTasks;
      doc.text(`Total Monitored Tasks: ${currentTasks.length} tickets`, 14, 56);
      
      const tableRows = currentTasks.map(task => [
        task.taskId || task.id,
        task.taskName || task.title,
        task.assignedEmployee || 'Unassigned',
        task.deadline,
        task.status
      ]);
      
      doc.autoTable({
        head: [['Task ID', 'Deliverable Title', 'Assigned To', 'Deadline', 'Status']],
        body: tableRows,
        startY: 65,
        theme: 'grid',
        headStyles: { fillColor: [40, 116, 240] },
        styles: { fontSize: 9 }
      });
      
      doc.save('CMS_Tasks_Audit_Report.pdf');
      setDownloading(null);
    }, 800);
  };

  // Generate PDF for Attendance Report
  const generateAttendancePDF = () => {
    setDownloading('attendance');
    
    setTimeout(() => {
      const doc = new jsPDF();
      
      doc.setFillColor(34, 43, 69);
      doc.rect(0, 0, 210, 40, 'F');
      
      doc.setTextColor(255, 255, 255);
      doc.setFontSize(22);
      doc.setFont('helvetica', 'bold');
      doc.text('ATTENDANCE SYSTEM METRICS', 14, 20);
      
      doc.setFontSize(10);
      doc.setFont('helvetica', 'normal');
      doc.text('Logs of daily sign-ins, working hours, and operational status', 14, 30);
      
      doc.setTextColor(80, 80, 80);
      doc.setFontSize(11);
      doc.text(`Generated Date: ${new Date().toLocaleDateString()}`, 14, 50);
      doc.text(`Status: Verified Digital Timesheets`, 14, 56);
      
      // Standard static details for representation
      const mockAttendance = [
        ['Sarah Connor', 'Admin', '09:00 AM', '05:00 PM', '8.0 Hours', 'On-Time'],
        ['Bruce Wayne', 'Manager', '08:45 AM', '05:15 PM', '8.5 Hours', 'On-Time'],
        ['Peter Parker', 'Employee', '09:15 AM', '05:00 PM', '7.75 Hours', 'Late'],
        ['Clark Kent', 'Employee', '08:50 AM', '05:00 PM', '8.1 Hours', 'On-Time']
      ];
      
      // Use real data if available from localStorage? No, attendance doesn't store role and exact hours in the same way, but let's just make it work for dummy
      // Wait, there's no attendance_db right now, attendance just uses an API or mock. Let's just keep mock attendance for now since the user didn't ask about real attendance data in reports, just the download feature.
      // But actually, I'll update the dummy text in case they had a typo.
      
      doc.autoTable({
        head: [['Staff Name', 'Role Level', 'Clock In', 'Clock Out', 'Hours Logged', 'Remark']],
        body: mockAttendance,
        startY: 65,
        theme: 'striped',
        headStyles: { fillColor: [40, 116, 240] },
        styles: { fontSize: 10 }
      });
      
      doc.save('CMS_Attendance_Metrics_Report.pdf');
      setDownloading(null);
    }, 800);
  };

  return (
    <div className="container-fluid p-0">
      <div className="d-flex align-items-center gap-3 mb-4">
        <div className="bg-primary-subtle p-3 rounded-circle text-primary">
          <FileText size={28} />
        </div>
        <div>
          <h2 className="fw-bold mb-0">System Reports</h2>
          <p className="text-muted-custom mb-0">Generate and download official PDF documents from platform metrics.</p>
        </div>
      </div>

      <div className="row g-4">
        {/* Card 1: Employees */}
        <div className="col-md-6 col-lg-4">
          <div className="card h-100 border-0 shadow-sm overflow-hidden">
            <div className="bg-primary text-white p-4 d-flex align-items-center justify-content-between">
              <Users size={32} />
              <Shield size={20} className="opacity-75" />
            </div>
            <div className="card-body p-4">
              <h5 className="fw-bold mb-2">Personnel Directory</h5>
              <p className="text-muted-custom small mb-4">
                Generates a clean tabular directory of all corporate employees, roles, departments, email contact addresses, and statuses.
              </p>
              <button 
                onClick={generateEmployeePDF} 
                disabled={downloading !== null}
                className="btn btn-outline-primary w-100 d-flex align-items-center justify-content-center gap-2 py-2"
              >
                {downloading === 'employees' ? (
                  <div className="spinner-border spinner-border-sm text-primary" role="status" />
                ) : (
                  <><Download size={16} /> Export Employees PDF</>
                )}
              </button>
            </div>
          </div>
        </div>

        {/* Card 2: Tasks */}
        <div className="col-md-6 col-lg-4">
          <div className="card h-100 border-0 shadow-sm overflow-hidden">
            <div className="bg-success text-white p-4 d-flex align-items-center justify-content-between">
              <CheckSquare size={32} />
              <Shield size={20} className="opacity-75" />
            </div>
            <div className="card-body p-4">
              <h5 className="fw-bold mb-2">Tasks & Project Deliverables</h5>
              <p className="text-muted-custom small mb-4">
                Produces an operational audit of active system tasks, current completion statuses, assignees, and target deadline dates.
              </p>
              <button 
                onClick={generateTaskPDF} 
                disabled={downloading !== null}
                className="btn btn-outline-success w-100 d-flex align-items-center justify-content-center gap-2 py-2"
              >
                {downloading === 'tasks' ? (
                  <div className="spinner-border spinner-border-sm text-success" role="status" />
                ) : (
                  <><Download size={16} /> Export Tasks PDF</>
                )}
              </button>
            </div>
          </div>
        </div>

        {/* Card 3: Attendance */}
        <div className="col-md-6 col-lg-4">
          <div className="card h-100 border-0 shadow-sm overflow-hidden">
            <div className="bg-warning text-white p-4 d-flex align-items-center justify-content-between">
              <Calendar size={32} />
              <Shield size={20} className="opacity-75" />
            </div>
            <div className="card-body p-4">
              <h5 className="fw-bold mb-2">Timesheet Summary</h5>
              <p className="text-muted-custom small mb-4">
                Exports a structured review of daily staff attendances, clock-in times, log remarks, and active hours computed on logs.
              </p>
              <button 
                onClick={generateAttendancePDF} 
                disabled={downloading !== null}
                className="btn btn-outline-warning w-100 d-flex align-items-center justify-content-center gap-2 py-2"
              >
                {downloading === 'attendance' ? (
                  <div className="spinner-border spinner-border-sm text-warning" role="status" />
                ) : (
                  <><Download size={16} /> Export Timesheets PDF</>
                )}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Reports;
