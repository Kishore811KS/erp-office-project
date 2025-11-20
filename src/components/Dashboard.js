import React from "react";
import "../styles/dashboard.css";
import { FaUsers, FaProjectDiagram, FaCheckCircle, FaBuilding } from "react-icons/fa";

const Dashboard = () => {
  const cards = [
    { color: "green", icon: <FaUsers />, label: "People Count", value: 500 },
    { color: "yellow", icon: <FaProjectDiagram />, label: "Running Projects", value: 30 },
    { color: "red", icon: <FaCheckCircle />, label: "Completed Projects", value: 120 },
    { color: "blue", icon: <FaBuilding />, label: "People Inside", value: 250 }
  ];

  return (
    <div className="dashboard-container">
      <h2 className="dashboard-title">Dashboard Overview</h2>

      <div className="dashboard-boxes">
        {cards.map((card, idx) => (
          <div key={idx} className={`box ${card.color}`}>
            <div className="icon">{card.icon}</div>
            <p>{card.label}</p>
            <h2>{card.value}</h2>
          </div>
        ))}
      </div>
    </div>
  );
};

export default Dashboard;
