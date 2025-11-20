import React, { useEffect, useState } from "react";
import axios from "axios";

const AdminAttendance = () => {
  const [attendanceData, setAttendanceData] = useState([]);
  const [filteredData, setFilteredData] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [departmentMap, setDepartmentMap] = useState({});
  const [userTypes, setUserTypes] = useState([]);
  const [filters, setFilters] = useState({
    department: "",
    userType: "",
    date: ""
  });
  const [searchTerm, setSearchTerm] = useState("");

  useEffect(() => {
    fetchDropdowns();
    fetchAttendance();
  }, []);

  useEffect(() => {
    fetchAttendance();
  }, [filters]);

  useEffect(() => {
    filterSearch();
  }, [searchTerm, attendanceData]);

  const fetchDropdowns = async () => {
    try {
      const [deptRes, typeRes] = await Promise.all([
        axios.get("http://localhost:5000/api/departments"),
        axios.get("http://localhost:5000/api/usertypes")
      ]);
      setDepartments(deptRes.data);
      setUserTypes(typeRes.data);

      const deptMap = {};
      deptRes.data.forEach(dept => {
        deptMap[dept.dept_id] = dept.dept_name;
      });
      setDepartmentMap(deptMap);
    } catch (err) {
      alert("❌ Failed to fetch filters.");
    }
  };

  const fetchAttendance = async () => {
    try {
      const params = {};
      if (filters.department) params.department = filters.department;
      if (filters.userType) params.user_type = filters.userType;
      if (filters.date) params.date = filters.date;

      const res = await axios.get("http://localhost:5000/api/admin/attendance", { params });

      const grouped = groupByUserDate(res.data);
      setAttendanceData(grouped);
      localStorage.setItem("working_hours", JSON.stringify(grouped));
    } catch (err) {
      alert("❌ Failed to fetch attendance.");
    }
  };

  const groupByUserDate = (data) => {
    const grouped = {};

    data.forEach((entry) => {
      const key = `${entry.user_id}-${entry.attendance_date.split(" ")[0]}`;

      if (!grouped[key]) {
        grouped[key] = {
          user_id: entry.user_id,
          user_name: entry.user_name,
          department: entry.department,
          user_type: entry.user_type,
          date: entry.attendance_date.split(" ")[0],
          in_time: null,
          out_time: null,
          total_hours: null,
          total_break_time: 0,
          note: entry.note || "",
          break_durations: []
        };
      }

      const time = new Date(entry.attendance_date);

      if (entry.attendance_status === "In Office" || entry.attendance_status === "Work From Home") {
        if (!grouped[key].in_time || time < new Date(grouped[key].in_time)) {
          grouped[key].in_time = entry.attendance_date;
        }
      }

      if (entry.attendance_status === "Leaving Office" || entry.attendance_status === "Offline") {
        if (!grouped[key].out_time || time > new Date(grouped[key].out_time)) {
          grouped[key].out_time = entry.attendance_date;
        }
      }

      if (entry.attendance_status === "Break" || entry.attendance_status === "Lunch Break") {
        grouped[key].break_durations.push({
          break_start: entry.attendance_date,
          type: entry.attendance_status,
          break_end: null
        });
      } else if (entry.attendance_status === "Online") {
        const openBreak = grouped[key].break_durations.find(b => b.break_end === null);
        if (openBreak) {
          openBreak.break_end = entry.attendance_date;

          // Calculate break duration in minutes
          const start = new Date(openBreak.break_start);
          const end = new Date(openBreak.break_end);
          const duration = (end - start) / (1000 * 60); // in minutes
          grouped[key].total_break_time += duration;
        }
      }
    });

    Object.values(grouped).forEach((entry) => {
      if (entry.in_time && entry.out_time) {
        const inTime = new Date(entry.in_time);
        const outTime = new Date(entry.out_time);
        const diffMs = outTime - inTime;
        const hours = Math.floor(diffMs / (1000 * 60 * 60));
        const mins = Math.floor((diffMs % (1000 * 60 * 60)) / (1000 * 60));
        entry.total_hours = `${hours}h ${mins}m`;
      } else {
        entry.total_hours = "-";
      }

      // Format total break time
      const breakHours = Math.floor(entry.total_break_time / 60);
      const breakMins = Math.round(entry.total_break_time % 60);
      entry.total_break_display = `${breakHours}h ${breakMins}m`;
    });

    return Object.values(grouped);
  };

  const handleFilterChange = (e) => {
    setFilters({ ...filters, [e.target.name]: e.target.value });
  };

  const filterSearch = () => {
    const lowerSearch = searchTerm.toLowerCase();
    const results = attendanceData.filter((item) =>
      item.user_id.toString().includes(lowerSearch) ||
      item.user_name.toLowerCase().includes(lowerSearch) ||
      item.department.toString().includes(lowerSearch) ||
      (departmentMap[item.department] || "").toLowerCase().includes(lowerSearch)
    );
    setFilteredData(results);
  };

  return (
    <div style={{ padding: "2rem" }}>
      <h2>Admin Attendance View</h2>

      <div style={{ marginBottom: "1rem", display: "flex", gap: "1rem", flexWrap: "wrap" }}>
        <select name="department" value={filters.department} onChange={handleFilterChange}>
          <option value="">All Departments</option>
          {departments.map((dept) => (
            <option key={dept.dept_id} value={dept.dept_id}>
              {dept.dept_name}
            </option>
          ))}
        </select>

        <select name="userType" value={filters.userType} onChange={handleFilterChange}>
          <option value="">All User Types</option>
          {userTypes.map((type) => (
            <option key={type.id} value={type.type}>
              {type.type}
            </option>
          ))}
        </select>

        <input type="date" name="date" value={filters.date} onChange={handleFilterChange} />

        <input
          type="text"
          placeholder="🔍 Search by ID, Name, Dept"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          style={{ padding: "0.5rem", minWidth: "200px" }}
        />
      </div>

      <table style={{ width: "100%", borderCollapse: "collapse", border: "1px solid #ccc" }}>
        <thead style={{ background: "#f1f1f1" }}>
          <tr>
            <th>User ID</th>
            <th>Name</th>
            <th>Department</th>
            <th>User Type</th>
            <th>Date</th>
            <th>In-Time</th>
            <th>Out-Time</th>
            <th>Total Hours</th>
            <th>Note</th>
            <th>Breaks</th>
            <th>Total Break Time</th>
          </tr>
        </thead>
        <tbody>
          {(searchTerm ? filteredData : attendanceData).length === 0 ? (
            <tr>
              <td colSpan="11" style={{ textAlign: "center", padding: "1rem" }}>
                No attendance found
              </td>
            </tr>
          ) : (
            (searchTerm ? filteredData : attendanceData).map((record, index) => (
              <tr key={index}>
                <td>{record.user_id}</td>
                <td>{record.user_name}</td>
                <td>{departmentMap[record.department] || record.department}</td>
                <td>{record.user_type}</td>
                <td>{record.date}</td>
                <td>{record.in_time?.split(" ")[1] || "-"}</td>
                <td>{record.out_time?.split(" ")[1] || "-"}</td>
                <td>{record.total_hours}</td>
                <td>{record.note}</td>
                <td>
                  {record.break_durations?.length > 0 ? (
                    <ul style={{ paddingLeft: "1rem", margin: 0 }}>
                      {record.break_durations.map((b, i) => (
                        <li key={i}>
                          <strong>{b.type}:</strong>{" "}
                          {b.break_start
                            ? new Date(b.break_start).toLocaleTimeString([], {
                                hour: "2-digit",
                                minute: "2-digit",
                                hour12: true
                              })
                            : "-"}{" "}
                          to{" "}
                          {b.break_end
                            ? new Date(b.break_end).toLocaleTimeString([], {
                                hour: "2-digit",
                                minute: "2-digit",
                                hour12: true
                              })
                            : "-"}
                        </li>
                      ))}
                    </ul>
                  ) : (
                    "-"
                  )}
                </td>
                <td>{record.total_break_display || "-"}</td>
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
};

export default AdminAttendance;
