import React, { useEffect, useState } from "react";
import axios from "axios";
import "../styles/Settings.css";
import { menuItems } from "./Sidebar"; // Ensure each has id and name

const Settings = () => {
  const [userTypes, setUserTypes] = useState([]);
  const [permissions, setPermissions] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchInitialData();
  }, []);

  const fetchInitialData = async () => {
    setLoading(true);
    await fetchUserTypes();
    await fetchPermissions();
    setLoading(false);
  };

  const fetchUserTypes = async () => {
    try {
      const res = await axios.get("http://localhost:5000/api/usertypes");
      setUserTypes(res.data);
    } catch (err) {
      alert("❌ Failed to fetch user types.");
    }
  };

  const fetchPermissions = async () => {
    try {
      const res = await axios.get("http://localhost:5000/api/permissions");
      setPermissions(res.data);
    } catch (err) {
      alert("❌ Failed to fetch permissions.");
    }
  };

  const getPermission = (userType, moduleId) => {
    return (
      permissions.find(
        (p) =>
          p.user_type === userType &&
          Number(p.module_id) === Number(moduleId)
      ) || {
        user_type: userType,
        module_id: moduleId,
        has_access: false,
      }
    );
  };

  const handleCheckboxChange = (userType, moduleId, value) => {
    setPermissions((prevPermissions) => {
      const updated = [...prevPermissions];
      const index = updated.findIndex(
        (p) =>
          p.user_type === userType &&
          Number(p.module_id) === Number(moduleId)
      );

      if (index !== -1) {
        updated[index] = {
          ...updated[index],
          has_access: value,
        };
      } else {
        updated.push({
          user_type: userType,
          module_id: moduleId,
          has_access: value,
        });
      }

      return updated;
    });
  };

  const handleSave = async () => {
    const fullPermissions = [];

    userTypes.forEach((typeObj) => {
      const userType = typeObj.type || typeObj.user_type;

      menuItems.forEach((mod) => {
        const perm = getPermission(userType, mod.id);
        fullPermissions.push({
          user_type: userType,
          module_id: mod.id,
          has_access: perm.has_access,
          show_action_column: false, // Ensure this is sent to match backend schema
        });
      });
    });

    try {
      await axios.post("http://localhost:5000/api/permissions", fullPermissions);
      alert("✅ Permissions saved to backend!");
      await fetchPermissions(); // Refresh after save
    } catch (err) {
      console.error(err);
      alert("❌ Failed to save permissions.");
    }
  };

  return (
    <div className="settings">
      <h2>Module Permissions by User Type</h2>

      {loading ? (
        <p>Loading...</p>
      ) : (
        <>
          <div className="table-wrapper">
            <table>
              <thead>
                <tr>
                  <th>User Type</th>
                  {menuItems.map((mod) => (
                    <th key={mod.id}>{mod.name}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {userTypes.map((typeObj) => {
                  const userType = typeObj.type || typeObj.user_type;

                  return (
                    <tr key={userType}>
                      <td>
                        <strong>{userType}</strong>
                      </td>
                      {menuItems.map((mod) => {
                        const perm = getPermission(userType, mod.id);
                        return (
                          <td key={mod.id}>
                            <input
                              type="checkbox"
                              checked={perm.has_access}
                              onChange={(e) =>
                                handleCheckboxChange(
                                  userType,
                                  mod.id,
                                  e.target.checked
                                )
                              }
                            />
                          </td>
                        );
                      })}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          <button
            onClick={handleSave}
            style={{ marginTop: "1rem", padding: "8px 16px" }}
          >
            💾 Save Permissions
          </button>
        </>
      )}
    </div>
  );
};

export default Settings;
