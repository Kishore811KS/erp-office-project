import axios from "axios";

const API_BASE_URL = "http://localhost:5000";

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    "Content-Type": "application/json",
  },
});

// No JWT interceptor needed now
// So remove the interceptor that adds the Authorization header

// Login
export const loginuser = async ({ email, password }) => {
  try {
    const response = await api.post("/api/users/login", {
      email,
      password
    });
    return response.data;
  } catch (error) {
    console.error("Login error:", error.response?.data || error.message);
    throw error.response?.data || { error: "Login failed" };
  }
};

// Logout (can clear user info if stored)
export const logoutUser = () => {
  // Optional: remove user data from localStorage
  localStorage.removeItem("user_id");
  localStorage.removeItem("user_name");
  localStorage.removeItem("user_type");
};

export default api;
