export const dummyEmployees = [
  { id: 'EMP001', name: 'John Doe', department: 'Engineering', role: 'Senior Developer', email: 'john@example.com', status: 'Active' },
  { id: 'EMP002', name: 'Jane Smith', department: 'HR', role: 'HR Manager', email: 'jane@example.com', status: 'Active' },
  { id: 'EMP003', name: 'Robert Johnson', department: 'Sales', role: 'Sales Executive', email: 'robert@example.com', status: 'On Leave' },
  { id: 'EMP004', name: 'Emily Davis', department: 'Marketing', role: 'Marketing Lead', email: 'emily@example.com', status: 'Active' },
  { id: 'EMP005', name: 'Michael Brown', department: 'Finance', role: 'Accountant', email: 'michael@example.com', status: 'Inactive' },
];

export const dummyDepartments = [
  { id: 'D01', name: 'Engineering', manager: 'John Doe', activeEmployees: 45, status: 'Active' },
  { id: 'D02', name: 'Human Resources', manager: 'Jane Smith', activeEmployees: 5, status: 'Active' },
  { id: 'D03', name: 'Sales', manager: 'Alice Walker', activeEmployees: 20, status: 'Active' },
  { id: 'D04', name: 'Marketing', manager: 'Emily Davis', activeEmployees: 12, status: 'Active' },
];

export const dummyProjects = [
  { id: 'P01', name: 'Website Redesign', status: 'In Progress', team: 'Engineering', deadline: '2026-08-15', progress: 60 },
  { id: 'P02', name: 'Q3 Marketing Campaign', status: 'Completed', team: 'Marketing', deadline: '2026-05-01', progress: 100 },
  { id: 'P03', name: 'New Payroll System', status: 'Planning', team: 'Finance, HR', deadline: '2026-11-01', progress: 10 },
];

export const dummyTasks = [
  { id: 'T01', title: 'Update homepage layout', assignee: 'John Doe', project: 'Website Redesign', status: 'In Progress', deadline: '2026-06-01' },
  { id: 'T02', title: 'Prepare sales report', assignee: 'Robert Johnson', project: 'N/A', status: 'Pending', deadline: '2026-05-20' },
  { id: 'T03', title: 'Interviews for frontend dev', assignee: 'Jane Smith', project: 'N/A', status: 'Completed', deadline: '2026-05-15' },
];

export const dummyAttendance = [
  { date: '2026-05-17', employee: 'John Doe', status: 'Present', checkIn: '09:00 AM', checkOut: '05:30 PM' },
  { date: '2026-05-17', employee: 'Jane Smith', status: 'Present', checkIn: '08:45 AM', checkOut: '05:00 PM' },
  { date: '2026-05-17', employee: 'Robert Johnson', status: 'Absent', checkIn: '-', checkOut: '-' },
];

export const dummyLeaves = [
  { id: 'L01', employee: 'Robert Johnson', type: 'Sick Leave', startDate: '2026-05-16', endDate: '2026-05-18', status: 'Approved' },
  { id: 'L02', employee: 'Emily Davis', type: 'Annual Leave', startDate: '2026-06-01', endDate: '2026-06-10', status: 'Pending' },
];

// Dashboard chart dummy data
export const employeeStatusData = [
  { name: 'Active', value: 120 },
  { name: 'On Leave', value: 15 },
  { name: 'Inactive', value: 5 },
];

export const projectStatsData = [
  { name: 'Jan', completed: 4, new: 2 },
  { name: 'Feb', completed: 3, new: 5 },
  { name: 'Mar', completed: 5, new: 1 },
  { name: 'Apr', completed: 2, new: 4 },
  { name: 'May', completed: 6, new: 3 },
];
