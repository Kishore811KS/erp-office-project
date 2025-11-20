import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import "bootstrap/dist/css/bootstrap.min.css";
import "../styles/Register.css"; // Custom styles
import "bootstrap-icons/font/bootstrap-icons.css";


const Register = () => {
  const navigate = useNavigate();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");

  const handleSubmit = (e) => {
    e.preventDefault();

    if (!name || !email || !password || !confirmPassword) {
      setError("All fields are required!");
      return;
    }

    if (password !== confirmPassword) {
      setError("Passwords do not match!");
      return;
    }

    console.log("User Registered:", { name, email, password });
    alert("Registration successful!");
    navigate("/"); // Redirect to Login Page
  };

  return (
    <div className="register-container d-flex justify-content-center align-items-center">
      <div className="card register-card animate__animated animate__fadeInDown">
        <div className="card-body">
          <h2 className="text-center">
            <i className="bi bi-person-plus-fill text-primary"></i> Create Account
          </h2>

          {error && <div className="alert alert-danger">{error}</div>}

          <form onSubmit={handleSubmit}>
            <div className="mb-3 input-group">
              <span className="input-group-text"><i className="bi bi-person-fill"></i></span>
              <input
                type="text"
                className="form-control"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Full Name"
                required
              />
            </div>

            <div className="mb-3 input-group">
              <span className="input-group-text"><i className="bi bi-envelope-fill"></i></span>
              <input
                type="email"
                className="form-control"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Email Address"
                required
              />
            </div>

            <div className="mb-3 input-group">
              <span className="input-group-text"><i className="bi bi-lock-fill"></i></span>
              <input
                type="password"
                className="form-control"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Password"
                required
              />
            </div>

            <div className="mb-3 input-group">
              <span className="input-group-text"><i className="bi bi-lock-fill"></i></span>
              <input
                type="password"
                className="form-control"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Confirm Password"
                required
              />
            </div>

            <button type="submit" className="btn btn-primary w-100 btn-animate">
              <i className="bi bi-person-check-fill"></i> Register
            </button>
          </form>

          <p className="mt-3 text-center">
            Already have an account?{" "}
            <span className="login-link" onClick={() => navigate("/")}>
              Login here
            </span>
          </p>
        </div>
      </div>
    </div>
  );
};

export default Register;
