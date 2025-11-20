import React, { useState, useEffect } from "react";
import { 
  FaIdCard, FaUser, FaCalendarAlt, FaSignInAlt, FaSignOutAlt, 
  FaCheckCircle, FaPlus, FaTimes, FaSearch, FaEdit, FaTrash,
  FaHome, FaBuilding, FaUtensils, FaCoffee
} from "react-icons/fa";
import { Typography, CircularProgress, Snackbar, Alert } from "@mui/material";
import "../../styles/Attendance.css";

const AttendanceForm = () => {
  const [formData, setFormData] = useState({
    id: "",
    employee_id: "",
    employee_name: "",
    date: new Date().toISOString().split('T')[0],
    work_mode: "office", // 'office' or 'wfh'
    check_in: "",
    check_out: "",
    status: "Present",
    breaks: [],
    current_break: null,
    lunch_start: null,
    lunch_end: null,
    total_break_time: 0,
    total_work_time: 0
  });

  const [showPopup, setShowPopup] = useState(false);
  const [attendances, setAttendances] = useState([]);
  const [editIndex, setEditIndex] = useState(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [snackbarOpen, setSnackbarOpen] = useState(false);
  const [snackbarMessage, setSnackbarMessage] = useState("");
  const [snackbarSeverity, setSnackbarSeverity] = useState("success");
  const [isLoading, setIsLoading] = useState(true);
  const [currentMode, setCurrentMode] = useState(null); // 'working', 'break', 'lunch'

  const API_BASE_URL = "http://localhost:5000/api/attendances";

  // Fetch all attendance records
  const fetchAttendance = async () => {
    setIsLoading(true);
    try {
      const response = await fetch(API_BASE_URL, {
        credentials: 'include'
      });
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to fetch attendance');
      }
      const data = await response.json();
      setAttendances(data);
    } catch (error) {
      showErrorMessage(error.message);
    } finally {
      setIsLoading(false);
    }
  };

  // Fetch employee name when ID changes
  const fetchEmployeeName = async (employeeId) => {
    if (!employeeId) return;
    
    try {
      const response = await fetch(`http://localhost:5000/api/employees/${employeeId}`, {
        credentials: 'include'
      });
      if (response.ok) {
        const employee = await response.json();
        setFormData(prev => ({
          ...prev,
          employee_name: `${employee.first_name} ${employee.last_name}`
        }));
      }
    } catch (error) {
      console.error("Couldn't fetch employee", error);
    }
  };

  useEffect(() => {
    const testConnection = async () => {
      try {
        const response = await fetch(API_BASE_URL, {
          credentials: 'include'
        });
        if (!response.ok) throw new Error('Backend connection failed');
        console.log('Backend connection successful');
      } catch (error) {
        console.error('Connection test failed:', error);
        showErrorMessage('Cannot connect to backend server');
      }
    };
    
    testConnection();
    fetchAttendance();
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    
    if (name === 'employee_id') {
      fetchEmployeeName(value);
    }
  };

  const calculateWorkTime = (checkIn, checkOut, breaks = [], lunchStart, lunchEnd) => {
    if (!checkIn || !checkOut) return 0;
    
    const parseTime = (timeStr) => {
      const [hours, minutes] = timeStr.split(':').map(Number);
      return hours * 60 + minutes;
    };
    
    const formatTime = (minutes) => {
      const hours = Math.floor(minutes / 60);
      const mins = minutes % 60;
      return `${hours.toString().padStart(2, '0')}:${mins.toString().padStart(2, '0')}`;
    };
    
    const totalMinutesInDay = 24 * 60;
    const checkInMinutes = parseTime(checkIn);
    const checkOutMinutes = parseTime(checkOut);
    
    let totalMinutes = checkOutMinutes - checkInMinutes;
    if (totalMinutes < 0) {
      totalMinutes += totalMinutesInDay;
    }
    
    // Subtract lunch time if exists
    if (lunchStart && lunchEnd) {
      const lunchStartMinutes = parseTime(lunchStart);
      const lunchEndMinutes = parseTime(lunchEnd);
      let lunchDuration = lunchEndMinutes - lunchStartMinutes;
      if (lunchDuration < 0) lunchDuration += totalMinutesInDay;
      totalMinutes -= lunchDuration;
    }
    
    // Subtract break times
    let totalBreakMinutes = 0;
    breaks.forEach(breakItem => {
      if (breakItem.start && breakItem.end) {
        const breakStart = parseTime(breakItem.start);
        const breakEnd = parseTime(breakItem.end);
        let breakDuration = breakEnd - breakStart;
        if (breakDuration < 0) breakDuration += totalMinutesInDay;
        totalBreakMinutes += breakDuration;
      }
    });
    
    totalMinutes -= totalBreakMinutes;
    
    return {
      totalMinutes,
      formatted: formatTime(totalMinutes),
      breakMinutes: totalBreakMinutes,
      breakFormatted: formatTime(totalBreakMinutes)
    };
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    
    try {
      // Calculate work time before submitting
      const workTimeData = calculateWorkTime(
        formData.check_in,
        formData.check_out,
        formData.breaks,
        formData.lunch_start,
        formData.lunch_end
      );

      const attendanceData = {
        employee_id: formData.employee_id,
        date: formData.date,
        work_mode: formData.work_mode,
        check_in: formData.check_in || null,
        check_out: formData.check_out || null,
        status: formData.status,
        breaks: formData.breaks,
        lunch_start: formData.lunch_start || null,
        lunch_end: formData.lunch_end || null,
        total_break_time: workTimeData.breakFormatted,
        total_work_time: workTimeData.formatted
      };

      if (editIndex !== null) {
        Object.keys(attendanceData).forEach(key => {
          if (attendanceData[key] === null || attendanceData[key] === undefined) {
            delete attendanceData[key];
          }
        });
      }

      const url = editIndex !== null 
        ? `${API_BASE_URL}/${formData.id}`
        : API_BASE_URL;

      const method = editIndex !== null ? 'PUT' : 'POST';

      const response = await fetch(url, {
        method,
        headers: { 
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(attendanceData),
        credentials: 'include'
      });

      const responseData = await response.json();

      if (!response.ok) {
        throw new Error(responseData.error || `Request failed with status ${response.status}`);
      }

      showSuccessMessage(
        editIndex !== null 
          ? "Attendance updated successfully!" 
          : "Attendance marked successfully!"
      );
      
      await fetchAttendance();
      handleCancel();
    } catch (error) {
      console.error('API Error:', error);
      showErrorMessage(error.message || 'Failed to process request');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCancel = () => {
    setFormData({
      id: "",
      employee_id: "",
      employee_name: "",
      date: new Date().toISOString().split('T')[0],
      work_mode: "office",
      check_in: "",
      check_out: "",
      status: "Present",
      breaks: [],
      current_break: null,
      lunch_start: null,
      lunch_end: null,
      total_break_time: 0,
      total_work_time: 0
    });
    setShowPopup(false);
    setEditIndex(null);
    setCurrentMode(null);
  };

  const handleEdit = (index) => {
    const record = filteredAttendances[index];
    setFormData({
      id: record.id,
      employee_id: record.employee_id,
      employee_name: record.employee_name || "",
      date: record.date,
      work_mode: record.work_mode || "office",
      check_in: record.check_in || "",
      check_out: record.check_out || "",
      status: record.status,
      breaks: record.breaks || [],
      lunch_start: record.lunch_start || null,
      lunch_end: record.lunch_end || null,
      total_break_time: record.total_break_time || 0,
      total_work_time: record.total_work_time || 0
    });
    setEditIndex(index);
    setShowPopup(true);
  };

  const handleDelete = async (index) => {
    if (window.confirm("Are you sure you want to delete this attendance record?")) {
      try {
        const recordId = filteredAttendances[index].id;
        const response = await fetch(`${API_BASE_URL}/${recordId}`, {
          method: 'DELETE',
          credentials: 'include'
        });

        if (!response.ok) {
          const errorData = await response.json();
          throw new Error(errorData.error || 'Failed to delete record');
        }

        showSuccessMessage("Attendance record deleted successfully!");
        await fetchAttendance();
      } catch (error) {
        showErrorMessage(error.message);
      }
    }
  };

  // Handle work mode changes (office/WFH)
  const handleWorkModeChange = (mode) => {
    setFormData(prev => ({ ...prev, work_mode: mode }));
  };

  // Handle check in/out
  const handleCheckInOut = () => {
    const now = new Date();
    const timeStr = now.toTimeString().substring(0, 5);
    
    if (!formData.check_in) {
      // First check-in
      setFormData(prev => ({
        ...prev,
        check_in: timeStr,
        status: "Present"
      }));
      setCurrentMode("working");
    } else if (!formData.check_out) {
      // Check-out
      setFormData(prev => ({
        ...prev,
        check_out: timeStr
      }));
      setCurrentMode(null);
    }
  };

  // Handle break start/end
  const handleBreak = () => {
    const now = new Date();
    const timeStr = now.toTimeString().substring(0, 5);
    
    if (currentMode !== "break") {
      // Starting a break
      setCurrentMode("break");
      setFormData(prev => ({
        ...prev,
        current_break: { start: timeStr, end: null },
        breaks: [...prev.breaks, { start: timeStr, end: null }]
      }));
    } else {
      // Ending a break
      const updatedBreaks = [...formData.breaks];
      const currentBreakIndex = updatedBreaks.findIndex(b => b.end === null);
      
      if (currentBreakIndex !== -1) {
        updatedBreaks[currentBreakIndex].end = timeStr;
        setFormData(prev => ({
          ...prev,
          current_break: null,
          breaks: updatedBreaks
        }));
        setCurrentMode("working");
      }
    }
  };

  // Handle lunch start/end
  const handleLunch = () => {
    const now = new Date();
    const timeStr = now.toTimeString().substring(0, 5);
    
    if (currentMode !== "lunch") {
      // Starting lunch
      setCurrentMode("lunch");
      setFormData(prev => ({
        ...prev,
        lunch_start: timeStr
      }));
    } else {
      // Ending lunch
      setFormData(prev => ({
        ...prev,
        lunch_end: timeStr
      }));
      setCurrentMode("working");
    }
  };

  const filteredAttendances = attendances.filter(attendance =>
    (attendance.employee_id && attendance.employee_id.toString().includes(searchQuery)) ||
    (attendance.employee_name && attendance.employee_name.toLowerCase().includes(searchQuery.toLowerCase())) ||
    (attendance.date && attendance.date.includes(searchQuery))
  );

  const showSuccessMessage = (message) => {
    setSnackbarMessage(message);
    setSnackbarSeverity("success");
    setSnackbarOpen(true);
  };

  const showErrorMessage = (message) => {
    setSnackbarMessage(message);
    setSnackbarSeverity("error");
    setSnackbarOpen(true);
  };

  // Calculate statistics
  const presentCount = attendances.filter(a => a.status === "Present").length;
  const absentCount = attendances.filter(a => a.status === "Absent").length;
  const lateCount = attendances.filter(a => a.status === "Late").length;
  const wfhCount = attendances.filter(a => a.work_mode === "wfh").length;

  return (
    <div className="attendance-container">
      <Snackbar
        open={snackbarOpen}
        autoHideDuration={6000}
        onClose={() => setSnackbarOpen(false)}
        anchorOrigin={{ vertical: 'top', horizontal: 'right' }}
      >
        <Alert 
          onClose={() => setSnackbarOpen(false)} 
          severity={snackbarSeverity}
          sx={{ width: '100%' }}
        >
          {snackbarMessage}
        </Alert>
      </Snackbar>

      {/* Header Section */}
      <div className="attendance-header-container">
        <Typography variant="h4" className="attendance-topic">
          Attendance Management
        </Typography>
      </div>

      {/* Stats Container */}
      <div className="attendance-stats-container">
        <StatCard 
          value={attendances.length} 
          label="Total Records" 
          icon={<FaCalendarAlt />}
          gradient="linear-gradient(135deg, #E0F7FA 0%, #80DEEA 100%)"
        />
        <StatCard 
          value={presentCount} 
          label="Present Today" 
          icon={<FaCheckCircle />}
          gradient="linear-gradient(135deg, #E1F5FE 0%, #4FC3F7 100%)"
        />
        <StatCard 
          value={absentCount} 
          label="Absent Today" 
          icon={<FaTimes />}
          gradient="linear-gradient(135deg, #E3F2FD 0%, #64B5F6 100%)"
        />
        <StatCard 
          value={wfhCount} 
          label="WFH Today" 
          icon={<FaHome />}
          gradient="linear-gradient(135deg, #EDE7F6 0%, #9575CD 100%)"
        />
      </div>

      {/* Controls Container */}
      <div className="attendance-controls-container">
        <button className="attendance-add-button" onClick={() => setShowPopup(true)}>
          <FaPlus /> Add Record
        </button>
        
        <div className="attendance-search-container">
          <div className="attendance-search-input-container">
            <FaSearch className="attendance-search-icon" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by Employee ID, Name or Date"
              className="attendance-search-input"
            />
          </div>
        </div>
      </div>

      {/* Attendance Records Table */}
      <div className="attendance-table-container">
        {isLoading ? (
          <div className="attendance-loading">
            <CircularProgress />
            <Typography variant="h6">Loading attendance records...</Typography>
          </div>
        ) : attendances.length === 0 ? (
          <div className="attendance-no-results">
            <Typography variant="h6" className="attendance-no-results-text">
              {searchQuery 
                ? "No matching records found" 
                : "No attendance records yet. Click 'Add Record' to get started."}
            </Typography>
          </div>
        ) : (
          <div className="attendance-table-wrapper">
            <table className="attendance-table">
              <thead>
                <tr className="attendance-table-header">
                  <th className="attendance-table-header-cell">ID</th>
                  <th className="attendance-table-header-cell">Employee ID</th>
                  <th className="attendance-table-header-cell">Employee Name</th>
                  <th className="attendance-table-header-cell">Date</th>
                  <th className="attendance-table-header-cell">Work Mode</th>
                  <th className="attendance-table-header-cell">Check-In</th>
                  <th className="attendance-table-header-cell">Check-Out</th>
                  <th className="attendance-table-header-cell">Status</th>
                  <th className="attendance-table-header-cell">Work Time</th>
                  <th className="attendance-table-header-cell">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredAttendances.map((attendance, index) => (
                  <tr key={attendance.id} className="attendance-table-row">
                    <td className="attendance-table-cell">{attendance.id}</td>
                    <td className="attendance-table-cell">{attendance.employee_id}</td>
                    <td className="attendance-table-cell">{attendance.employee_name || '-'}</td>
                    <td className="attendance-table-cell">{attendance.date}</td>
                    <td className="attendance-table-cell">
                      <span className={`attendance-mode-badge attendance-mode-${attendance.work_mode}`}>
                        {attendance.work_mode === 'wfh' ? 'WFH' : 'Office'}
                      </span>
                    </td>
                    <td className="attendance-table-cell">{attendance.check_in || "-"}</td>
                    <td className="attendance-table-cell">{attendance.check_out || "-"}</td>
                    <td className="attendance-table-cell">
                      <span className={`attendance-status-badge attendance-status-${attendance.status.toLowerCase().replace(' ', '-')}`}>
                        {attendance.status}
                      </span>
                    </td>
                    <td className="attendance-table-cell">{attendance.total_work_time || "-"}</td>
                    <td className="attendance-table-cell">
                      <div className="attendance-action-buttons">
                        <button 
                          onClick={() => handleEdit(index)}
                          className="attendance-action-button-edit"
                        >
                          <FaEdit />
                        </button>
                        <button 
                          onClick={() => handleDelete(index)}
                          className="attendance-action-button-delete"
                        >
                          <FaTrash />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Popup Form */}
      {showPopup && (
        <div className="attendance-popup-overlay">
          <div className="attendance-popup">
            <div className="attendance-popup-header">
              <Typography variant="h5" className="attendance-popup-title">
                {editIndex !== null ? "Edit Attendance" : "Add Attendance"}
              </Typography>
              <button className="attendance-icon-button" onClick={handleCancel}>
                <FaTimes />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="attendance-form">
              <div className="attendance-two-column-grid">
                {/* Employee ID */}
                <div className="attendance-form-group">
                  <label className="attendance-label">
                    Employee ID <span className="attendance-required">*</span>
                  </label>
                  <div className="attendance-input-group">
                    <span className="attendance-icon"><FaUser /></span>
                    <input
                      type="text"
                      name="employee_id"
                      value={formData.employee_id}
                      onChange={handleChange}
                      required
                      className="attendance-input"
                      placeholder="EMP-001"
                    />
                  </div>
                </div>

                {/* Employee Name */}
                {formData.employee_name && (
                  <div className="attendance-form-group">
                    <label className="attendance-label">
                      Employee Name
                    </label>
                    <div className="attendance-input-group">
                      <span className="attendance-icon"><FaUser /></span>
                      <input
                        type="text"
                        value={formData.employee_name}
                        readOnly
                        className="attendance-input"
                      />
                    </div>
                  </div>
                )}

                {/* Date */}
                <div className="attendance-form-group">
                  <label className="attendance-label">
                    Date <span className="attendance-required">*</span>
                  </label>
                  <div className="attendance-input-group">
                    <span className="attendance-icon"><FaCalendarAlt /></span>
                    <input
                      type="date"
                      name="date"
                      value={formData.date}
                      onChange={handleChange}
                      required
                      className="attendance-input"
                    />
                  </div>
                </div>

                {/* Work Mode */}
                <div className="attendance-form-group">
                  <label className="attendance-label">Work Mode</label>
                  <div className="attendance-mode-toggle">
                    <button
                      type="button"
                      className={`attendance-mode-button ${formData.work_mode === 'office' ? 'active' : ''}`}
                      onClick={() => handleWorkModeChange('office')}
                    >
                      <FaBuilding /> Office
                    </button>
                    <button
                      type="button"
                      className={`attendance-mode-button ${formData.work_mode === 'wfh' ? 'active' : ''}`}
                      onClick={() => handleWorkModeChange('wfh')}
                    >
                      <FaHome /> WFH
                    </button>
                  </div>
                </div>

                {/* Check-In/Out Buttons */}
                <div className="attendance-form-group">
                  <label className="attendance-label">Check-In/Out</label>
                  <div className="attendance-action-buttons">
                    <button
                      type="button"
                      className={`attendance-action-button ${!formData.check_in ? 'primary' : formData.check_out ? 'disabled' : 'secondary'}`}
                      onClick={handleCheckInOut}
                      disabled={formData.check_out}
                    >
                      {!formData.check_in ? (
                        <>
                          <FaSignInAlt /> Check In
                        </>
                      ) : formData.check_out ? (
                        <>
                          <FaCheckCircle /> Completed
                        </>
                      ) : (
                        <>
                          <FaSignOutAlt /> Check Out
                        </>
                      )}
                    </button>
                  </div>
                </div>

                {/* Break Button */}
                <div className="attendance-form-group">
                  <label className="attendance-label">Break</label>
                  <div className="attendance-action-buttons">
                    <button
                      type="button"
                      className={`attendance-action-button ${currentMode === 'break' ? 'active' : ''}`}
                      onClick={handleBreak}
                      disabled={!formData.check_in || formData.check_out}
                    >
                      <FaCoffee /> {currentMode === 'break' ? 'End Break' : 'Start Break'}
                    </button>
                  </div>
                </div>

                {/* Lunch Button */}
                <div className="attendance-form-group">
                  <label className="attendance-label">Lunch</label>
                  <div className="attendance-action-buttons">
                    <button
                      type="button"
                      className={`attendance-action-button ${currentMode === 'lunch' ? 'active' : ''}`}
                      onClick={handleLunch}
                      disabled={!formData.check_in || formData.check_out}
                    >
                      <FaUtensils /> {currentMode === 'lunch' ? 'End Lunch' : 'Start Lunch'}
                    </button>
                  </div>
                </div>

                {/* Display Times */}
                <div className="attendance-form-group">
                  <label className="attendance-label">Check-In Time</label>
                  <div className="attendance-input-group">
                    <span className="attendance-icon"><FaSignInAlt /></span>
                    <input
                      type="text"
                      value={formData.check_in || "-"}
                      readOnly
                      className="attendance-input"
                    />
                  </div>
                </div>

                <div className="attendance-form-group">
                  <label className="attendance-label">Check-Out Time</label>
                  <div className="attendance-input-group">
                    <span className="attendance-icon"><FaSignOutAlt /></span>
                    <input
                      type="text"
                      value={formData.check_out || "-"}
                      readOnly
                      className="attendance-input"
                    />
                  </div>
                </div>

                {formData.lunch_start && (
                  <div className="attendance-form-group">
                    <label className="attendance-label">Lunch Time</label>
                    <div className="attendance-input-group">
                      <span className="attendance-icon"><FaUtensils /></span>
                      <input
                        type="text"
                        value={`${formData.lunch_start} - ${formData.lunch_end || '...'}`}
                        readOnly
                        className="attendance-input"
                      />
                    </div>
                  </div>
                )}

                {/* Breaks List */}
                {formData.breaks.length > 0 && (
                  <div className="attendance-form-group full-width">
                    <label className="attendance-label">Breaks</label>
                    <div className="attendance-breaks-list">
                      {formData.breaks.map((breakItem, index) => (
                        <div key={index} className="attendance-break-item">
                          <FaCoffee className="attendance-break-icon" />
                          <span className="attendance-break-time">
                            {breakItem.start} - {breakItem.end || '...'}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Status */}
                <div className="attendance-form-group">
                  <label className="attendance-label">Status</label>
                  <div className="attendance-input-group">
                    <span className="attendance-icon"><FaCheckCircle /></span>
                    <select
                      name="status"
                      value={formData.status}
                      onChange={handleChange}
                      className="attendance-input"
                    >
                      <option value="Present">Present</option>
                      <option value="Absent">Absent</option>
                      <option value="Late">Late</option>
                      <option value="Half Day">Half Day</option>
                      <option value="Holiday">Holiday</option>
                      <option value="Leave">Leave</option>
                      <option value="Working">Working</option>
                    </select>
                  </div>
                </div>
              </div>

              {/* Submit and Cancel Buttons */}
              <div className="attendance-button-group">
                <button
                  type="submit"
                  className="attendance-submit-button"
                  disabled={isSubmitting}
                >
                  {isSubmitting ? (
                    <CircularProgress size={20} style={{ color: 'white' }} />
                  ) : editIndex !== null ? (
                    <>
                      <FaEdit style={{ marginRight: 8 }} /> 
                      Update
                    </>
                  ) : (
                    <>
                      <FaPlus style={{ marginRight: 8 }} /> 
                      Submit
                    </>
                  )}
                </button>
                
                <button
                  type="button"
                  className="attendance-cancel-button"
                  onClick={handleCancel}
                  disabled={isSubmitting}
                >
                  <FaTimes style={{ marginRight: 8 }} /> 
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

const StatCard = ({ value, label, icon, gradient }) => (
  <div className="attendance-stat-card" style={{ background: gradient }}>
    <div className="attendance-stat-icon">{icon}</div>
    <div className="attendance-stat-value">{value}</div>
    <div className="attendance-stat-label">{label}</div>
  </div>
);

export default AttendanceForm;