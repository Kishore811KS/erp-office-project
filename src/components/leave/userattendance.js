import React, { useEffect, useState } from "react";
import "../../styles/userattendance.css";

const UserAttendance = () => {
  const userId = localStorage.getItem("user_id") || "";
  const userName = localStorage.getItem("user_name") || "";
  const userType = localStorage.getItem("user_type") || "Employee";

  const [dailyLog, setDailyLog] = useState([]);
  const [selectedAction, setSelectedAction] = useState("");
  const [isDisabled, setIsDisabled] = useState(false);
  const [workStatus, setWorkStatus] = useState("-");
  const [totalHours, setTotalHours] = useState("0.00");
  const [breakDurations, setBreakDurations] = useState([]);
  const [notification, setNotification] = useState({ type: "", message: "" });
  const [workMode, setWorkMode] = useState(""); // "In Office" or "Work From Home"

  const showNotification = (type, message) => {
    setNotification({ type, message });
    setTimeout(() => setNotification({ type: "", message: "" }), 3000);
  };

  const calculateWorkingHours = (logs) => {
    const workStartLog = logs.find(log => log.action === "In Office" || log.action === "Work From Home");
    const leavingLog = logs.find(log => log.action === "Leaving Office" || log.action === "Offline");

    if (workStartLog && leavingLog) {
      const inTime = new Date(workStartLog.timestamp);
      const outTime = new Date(leavingLog.timestamp);
      const totalTime = (outTime - inTime) / (1000 * 60 * 60);

      const breaks = [];
      let breakStart = null;

      logs.forEach(log => {
        if (log.action === "Break" || log.action === "Lunch Break") {
          breakStart = new Date(log.timestamp);
        } else if (log.action === "Online" && breakStart) {
          const breakEnd = new Date(log.timestamp);
          const duration = (breakEnd - breakStart) / (1000 * 60 * 60);
          breaks.push({
            type: logs.find(l => l.timestamp === breakStart.toISOString())?.action || "Break",
            duration: duration.toFixed(2),
          });
          breakStart = null;
        }
      });

      setBreakDurations(breaks);
      const totalBreakTime = breaks.reduce((sum, b) => sum + parseFloat(b.duration), 0);
      const netHoursWorked = totalTime - totalBreakTime;
      const roundedHours = netHoursWorked.toFixed(2);
      localStorage.setItem("work_hours", roundedHours);

      if (netHoursWorked < 4) {
        setWorkStatus("Half Day Leave");
      } else if (netHoursWorked < 6) {
        setWorkStatus("Permission");
      } else {
        setWorkStatus("Full Day");
      }

      return roundedHours;
    }

    setWorkStatus("-");
    localStorage.removeItem("work_hours");
    return "0.00";
  };

  const loadTodayAttendance = async () => {
    if (!userId) return;

    try {
      const res = await fetch(`http://localhost:5000/api/attendance/?user_id=${userId}`);
      const data = await res.json();

      if (Array.isArray(data)) {
        setDailyLog(data);

        const hasLeft = data.some((log) => log.action === "Leaving Office" || log.action === "Offline");
        setIsDisabled(hasLeft);

        const startLog = data.find(log => log.action === "In Office" || log.action === "Work From Home");
        if (startLog) {
          setWorkMode(startLog.action);
        }

        const hours = calculateWorkingHours(data);
        setTotalHours(hours);
      }
    } catch (err) {
      console.error("Failed to load attendance:", err);
      showNotification("error", "Failed to load attendance.");
    }
  };

  useEffect(() => {
    loadTodayAttendance();
  }, []);

  const validateAction = (action, logs) => {
    const hasWorkStarted = logs.some(log => log.action === "In Office" || log.action === "Work From Home");
    const isWFH = logs.some(log => log.action === "Work From Home");
    const isOffice = logs.some(log => log.action === "In Office");

    const hasOpenBreak = logs.some(log =>
      (log.action === "Break" || log.action === "Lunch Break") &&
      !logs.some(l => l.action === "Online" && new Date(l.timestamp) > new Date(log.timestamp))
    );

    if (!hasWorkStarted && action !== "In Office" && action !== "Work From Home") {
      return "Must mark 'In Office' or 'Work From Home' first.";
    }

    if ((action === "In Office" && isWFH) || (action === "Work From Home" && isOffice)) {
      return "Cannot mix 'In Office' and 'Work From Home' on the same day.";
    }

    if (hasOpenBreak && action !== "Online") {
      return "Must mark 'Online' after break/lunch.";
    }

    if (action === "Online" && !hasOpenBreak) {
      return "No break/lunch to return from.";
    }

    if ((action === "Leaving Office" || action === "Offline") && hasOpenBreak) {
      return "Cannot leave during break/lunch.";
    }

    return null;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const action = selectedAction;
    if (!userId || !userName || !userType) {
      showNotification("error", "User info missing. Please log in again.");
      return;
    }

    const validationError = validateAction(action, dailyLog);
    if (validationError) {
      showNotification("warning", validationError);
      return;
    }

    if (isDisabled) {
      showNotification("info", "You have already ended your day.");
      return;
    }

    let note = "";
    if (action === "Break") {
      const breakCount = dailyLog.filter(log => log.action === "Break").length;
      note = `Short Break ${breakCount + 1}`;
    } else if (action === "Lunch Break") {
      note = "Lunch Break";
    } else if (action === "Work From Home") {
      note = "Working Remotely";
    }

    const payload = {
      user_id: userId,
      username: userName,
      user_type: userType,
      action,
      note,
    };

    try {
      const res = await fetch("http://localhost:5000/api/attendance/", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const result = await res.json();

      if (res.ok) {
        await loadTodayAttendance();
        if (action === "Leaving Office" || action === "Offline") setIsDisabled(true);
        setSelectedAction("");
        showNotification("success", "Attendance updated successfully.");
      } else {
        showNotification("error", result.error || "Error submitting attendance.");
      }
    } catch (err) {
      console.error("Error submitting attendance:", err);
      showNotification("error", "Error submitting attendance.");
    }
  };

  return (
    <div className="attendance-container">
      {notification.message && (
        <div className={`notification ${notification.type}`}>
          {notification.message}
        </div>
      )}

      <h2>Give Your Attendance Here</h2>

      <div className="user-info-box">
        <p><strong>User ID:</strong> {userId}</p>
        <p><strong>User Name:</strong> {userName}</p>
        <p><strong>User Type:</strong> {userType}</p>
      </div>

      <form onSubmit={handleSubmit} className="attendance-form">
        <select
          value={selectedAction}
          onChange={(e) => setSelectedAction(e.target.value)}
          disabled={isDisabled}
        >
          <option value="">-- Select Attendance Action --</option>
          {!workMode && (
            <>
              <option value="In Office">In Office</option>
              <option value="Work From Home">Work From Home</option>
            </>
          )}
          {workMode && (
            <>
              <option value="Break">Break</option>
              <option value="Lunch Break">Lunch Break</option>
              <option value="Online">Online</option>
              {workMode === "In Office" && <option value="Leaving Office">Leaving Office</option>}
              {workMode === "Work From Home" && <option value="Offline">Offline</option>}
            </>
          )}
        </select>
        <button type="submit" disabled={isDisabled || !selectedAction}>Submit</button>
      </form>

      {breakDurations.length > 0 && (
        <div className="break-info">
          <h3>Break Durations:</h3>
          <ul>
            {breakDurations.map((breakItem, index) => (
              <li key={index}>
                {breakItem.type}: {breakItem.duration} hours
              </li>
            ))}
          </ul>
        </div>
      )}

      {dailyLog.length > 0 ? (
        <table className="attendance-table">
          <thead>
            <tr>
              <th>#</th>
              <th>User ID</th>
              <th>User Name</th>
              <th>Date</th>
              <th>Action</th>
              <th>Time</th>
              <th>Note</th>
              <th>Work Status</th>
              <th>Total Hours</th>
            </tr>
          </thead>
          <tbody>
            {dailyLog.map((entry, index) => {
              const isLast = index === dailyLog.length - 1;
              return (
                <tr key={entry.id}>
                  <td>{index + 1}</td>
                  <td>{entry.user_id}</td>
                  <td>{entry.username}</td>
                  <td>{new Date(entry.timestamp).toLocaleDateString()}</td>
                  <td>{entry.action}</td>
                  <td>{new Date(entry.timestamp).toLocaleTimeString()}</td>
                  <td>{entry.note || "-"}</td>
                  <td>{isLast && (entry.action === "Leaving Office" || entry.action === "Offline") ? workStatus : "-"}</td>
                  <td>{isLast && (entry.action === "Leaving Office" || entry.action === "Offline") ? totalHours : "-"}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      ) : (
        <p style={{ textAlign: "center" }}>No attendance yet.</p>
      )}
    </div>
  );
};

export default UserAttendance;
