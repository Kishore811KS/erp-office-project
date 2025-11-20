import React, { useState, useEffect } from "react";
import { NavLink, useLocation } from "react-router-dom";
import {
  FaBars,
  FaHome,
  FaUsers,
  FaUserShield,
  FaClipboardList,
  FaUserFriends,
  FaMoneyBillWave,
  FaFileInvoiceDollar,
  FaQuestionCircle,
  FaTasks,
  FaCalendarTimes,
  FaProjectDiagram,
  FaUserCheck,
  FaUserClock,
  FaCogs
} from "react-icons/fa";
import axios from "axios";
import "../styles/Sidebar.css";

// ✅ Exported with ID for Settings.js & Sidebar logic
export const menuItems = [
  { id: 1, name: "Home", path: "/dashboard", icon: <FaHome /> },
  { id: 2, name: "Users", path: "/users", icon: <FaUsers /> },
  { id: 3, name: "User Type", path: "/user-type", icon: <FaUserShield /> },
  { id: 4, name: "Department", path: "/department", icon: <FaClipboardList /> },
  { id: 5, name: "Customer", path: "/customer", icon: <FaUserFriends /> },
  { id: 6, name: "Expenses", path: "/expenses", icon: <FaMoneyBillWave /> },
  { id: 7, name: "Expense Approval", path: "/adminexpense", icon: <FaFileInvoiceDollar /> },
  { id: 8, name: "Enquiry", path: "/enquiry", icon: <FaQuestionCircle /> },
  { id: 9, name: "Project", path: "/project", icon: <FaProjectDiagram /> },
  { id: 10, name: "Task", path: "/task", icon: <FaTasks /> },
  { id: 11, name: "User Attendance", path: "/userAttendance", icon: <FaUserCheck /> },
  { id: 12, name: "Admin Attendance", path: "/AdminAttendance", icon: <FaUserClock /> },
  { id: 13, name: "Permissions / Leave", path: "/permission", icon: <FaCalendarTimes /> },
  { id: 14, name: "permission_Approval", path: "/permission_Approval", icon: <FaCalendarTimes /> },
  { id: 15, name: "Settings", path: "/Settings", icon: <FaCogs /> },
  { id: 16, name: "Inventory", path: "/inventory", icon: <FaCogs /> },
  { id: 17, name: "Invoice", path: "/invoice", icon: <FaCogs /> },
  { id: 18, name: "Quatation", path: "/quatation", icon: <FaCogs /> },
];

const Sidebar = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [allowedModules, setAllowedModules] = useState([]);
  const location = useLocation();

  const toggleSidebar = () => {
    const newState = !isOpen;
    setIsOpen(newState);
    localStorage.setItem("sidebarOpen", newState);
    document.body.classList.toggle("sidebar-open", newState);
  };

  const userType = localStorage.getItem("user_type");

  useEffect(() => {
    const savedState = localStorage.getItem("sidebarOpen") === "true";
    setIsOpen(savedState);
    document.body.classList.toggle("sidebar-open", savedState);

    if (userType) {
      axios
        .get("http://localhost:5000/api/permissions")
        .then((res) => {
          const userPermissions = res.data.filter(
            (p) => p.user_type === userType && p.has_access
          );
          const moduleIds = userPermissions.map((p) => p.module_id);
          setAllowedModules(moduleIds);
        })
        .catch((err) => {
          console.error("Failed to fetch permissions:", err);
        });
    }
  }, [userType]);

  return (
    <div className={`sidebar ${isOpen ? "open" : "closed"}`}>
      <button className="toggle-btn" onClick={toggleSidebar}>
        <FaBars />
      </button>

      {isOpen && <h2 className="sidebar-title">Admin Panel</h2>}

      <ul className="menu-list">
        {menuItems
          .filter((item) => {
            if (allowedModules.length === 0) return true;
            return allowedModules.includes(item.id);
          })
          .map((item, index) => (
            <li key={index} className="menu-item">
              <NavLink
                to={item.path}
                className={({ isActive }) => `menu-link ${isActive ? "active-link" : ""}`}
              >
                {item.icon}
                {isOpen && <span className="menu-text">{item.name}</span>}
              </NavLink>
            </li>
          ))}
      </ul>
    </div>
  );
};

export default Sidebar;
