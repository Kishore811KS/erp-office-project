import { BrowserRouter as Router, Routes, Route, Navigate, useLocation } from "react-router-dom";
import { useState, useEffect } from "react";

// Components
import Login from "./components/Login";
import Register from "./components/Register";
import Dashboard from "./components/Dashboard";
import Sidebar from "./components/Sidebar";
import Header from "./components/Header";
import Footer from "./components/Footer";

// Pages
import Employee from './components/Employee/EmployeeForm';
import Department from './Pages/DepartmentForm';
import LeadsHistory from './components/LeadsHistory/LeadsHistory';
import Expenses from './components/Expenses/ExpensesForm';
import Customer from "./Pages/CustomersForm"; 
import User from './components/User/UserForm'; 
import UserType from './components/UserType/UserTypeForm';
import PermissionForm from "./components/leave/permission";
import AttendanceForm from "./components/leave/attendance";
import LeaveForm from "./components/leave/leave";
import UserOfficeHours from "./components/leave/officehours";
import Task from "./components/Leads/Task";
import EnquiryForm from "./components/Leads/enquiry";
import PermissionLeaveForm from "./components/leave/permissionleaveform";
import ProjectDetailsForm from "./components/leave/project";
import UserAttendance from "./components/leave/userattendance";
import Users from './components/User/user'; 
import AdminAttendance from "./components/leave/AdminAttendance";
import Settings from "./components/Settings";
import NewProjectPage from "./components/Leads/newproject";
import AdminExpenses from "./components/Expenses/AdminExpense";
import PermissionApproval from "./components/leave/permission_approval";
import Inventory from "./components/Inventory";
import Invoice from "./components/Invoice";
import Quotation from "./components/Quatation";
const App = () => {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isCheckingAuth, setIsCheckingAuth] = useState(true);

  useEffect(() => {
    const storedAuth = localStorage.getItem("isAuthenticated");
    const storedSidebar = localStorage.getItem("sidebarOpen");

    setIsAuthenticated(storedAuth === "true");
    setIsSidebarOpen(storedSidebar === "true");
    setIsCheckingAuth(false);
  }, []);

  if (isCheckingAuth) return <div>Loading...</div>;

  return (
    <Router>
      <Routes>
        {/* Public Routes */}
        <Route path="/login" element={<Login setIsAuthenticated={setIsAuthenticated} />} />
        <Route path="/register" element={<Register />} />

        {/* Protected Routes */}
        {isAuthenticated ? (
          <>
            <Route path="/" element={<Navigate to="/dashboard" />} />
            <Route element={<ProtectedLayout isSidebarOpen={isSidebarOpen} setIsSidebarOpen={setIsSidebarOpen} />}>
              <Route path="/dashboard" element={<Dashboard />} />
              <Route path="/user" element={<User />} />
              <Route path="/user-type" element={<UserType />} />
              <Route path="/employee" element={<Employee />} />
              <Route path="/department" element={<Department />} />
              <Route path="/newproject" element={<NewProjectPage />} />
              <Route path="/leads-history" element={<LeadsHistory />} />
              <Route path="/customer" element={<Customer />} />
              <Route path="/expenses" element={<Expenses />} />
              <Route path="/adminexpense" element={<AdminExpenses />} />
              <Route path="/attendance" element={<AttendanceForm />} />
              <Route path="/leave" element={<LeaveForm />} />
              <Route path="/permission" element={<PermissionForm />} />
              <Route path="/office-hours" element={<UserOfficeHours />} />
              <Route path="/task" element={<Task />} />
              <Route path="/enquiry" element={<EnquiryForm />} />
              <Route path="/permission-leave" element={<PermissionLeaveForm />} />
              <Route path="/userAttendance" element={<UserAttendance />} />
              <Route path="/project" element={<ProjectDetailsForm />} />
              <Route path="/users" element={<Users />} />
              <Route path="/AdminAttendance" element={<AdminAttendance />} />
              <Route path="/Settings" element={<Settings />} />
              <Route path="/permission_approval" element={<PermissionApproval />} />
              <Route path="/inventory" element={<Inventory />} />
              <Route path="/invoice" element={<Invoice />} />
              <Route path="/quatation" element={<Quotation />} />
            </Route>
          </>
        ) : (
          <Route path="*" element={<Navigate to="/login" />} />
        )}
      </Routes>
    </Router>
  );
};

// Wrapper layout for protected pages
import { Outlet } from "react-router-dom";
const ProtectedLayout = ({ isSidebarOpen, setIsSidebarOpen }) => {
  return (
    <div className={`app-container ${isSidebarOpen ? "sidebar-open" : "sidebar-closed"}`}>
      <Header />
      <div className="content-container">
        <Sidebar isSidebarOpen={isSidebarOpen} setIsSidebarOpen={setIsSidebarOpen} />
        <main className={`main-content ${isSidebarOpen ? "shifted" : ""}`}>
          <Outlet />
        </main>
      </div>
      <Footer />
    </div>
  );
};

export default App;
