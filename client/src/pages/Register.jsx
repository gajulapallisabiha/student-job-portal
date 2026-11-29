
import "./Register.css";
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import API_URL from "../api";

function Register() {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    role: "STUDENT",
  });

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));

    setError("");
  };

  const handleRoleChange = (role) => {
    setFormData((prev) => ({
      ...prev,
      role,
    }));
    setError("");
  };

  const handleRegister = async (e) => {
    e.preventDefault();

    if (loading) return;

    setError("");

    const name = formData.name.trim();
    const email = formData.email.trim().toLowerCase();
    const password = formData.password;

    if (!name || !email || !password.trim()) {
      setError("Please fill in all required fields.");
      return;
    }

    if (name.length < 2) {
      setError("Full name must contain at least 2 characters.");
      return;
    }

    if (!/^[\p{L}\p{M}]+(?:[ '-][\p{L}\p{M}]+)*$/u.test(name)) {
      setError("Please enter a valid name without numbers or special characters.");
      return;
    }

    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailPattern.test(email)) {
      setError("Please enter a valid email address.");
      return;
    }

    if (password.length < 6 || password.length > 128) {
      setError("Password must contain between 6 and 128 characters.");
      return;
    }

    if (password !== password.trim()) {
      setError("Password cannot begin or end with spaces.");
      return;
    }

    if (!/[A-Za-z]/.test(password) || !/[0-9]/.test(password)) {
      setError("Password must contain at least one letter and one number.");
      return;
    }

    if (!["STUDENT", "COMPANY"].includes(formData.role)) {
      setError("Please select a valid account type.");
      return;
    }

    setLoading(true);

    try {
      const response = await fetch(`${API_URL}/auth/register`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          name,
          email,
          password,
          role: formData.role,
        }),
      });

      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        setError(data.message || "Registration failed. Please try again.");
        return;
      }

      if (data.token) {
        localStorage.setItem("token", data.token);
      }

      if (data.user) {
        localStorage.setItem("user", JSON.stringify(data.user));
      }

      alert("Registration successful!");

      if (data.user?.role?.toUpperCase() === "COMPANY") {
        navigate("/company-dashboard");
      } else {
        navigate("/jobs");
      }
    } catch (error) {
      console.error("REGISTER ERROR:", error);
      setError("Unable to connect to server. Please check your backend.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="register-page">
      <div className="register-layout">
        <div className="register-welcome">
          <div className="register-brand">
            <span className="register-brand-icon">✦</span>
            <span>JobPortal</span>
          </div>

          <div className="register-welcome-content">
            <span className="register-eyebrow">START YOUR JOURNEY</span>

            <h1>
              Your next
              <span> opportunity </span>
              starts here.
            </h1>

            <p>
              Create your account and connect with opportunities,
              companies, and talented people.
            </p>

            <div className="register-benefits">
              <div className="register-benefit">
                <span className="benefit-symbol">01</span>
                <div>
                  <h3>Discover Opportunities</h3>
                  <p>Explore jobs and internships that match your goals.</p>
                </div>
              </div>

              <div className="register-benefit">
                <span className="benefit-symbol">02</span>
                <div>
                  <h3>Build Your Career</h3>
                  <p>Track applications and manage your career journey.</p>
                </div>
              </div>

              <div className="register-benefit">
                <span className="benefit-symbol">03</span>
                <div>
                  <h3>Connect with Talent</h3>
                  <p>Companies can find and connect with skilled students.</p>
                </div>
              </div>
            </div>
          </div>

          <p className="register-footer">
            Find opportunities. Create possibilities.
          </p>
        </div>

        <div className="register-form-section">
          <div className="register-card">
            <div className="register-card-heading">
              <span className="register-top-label">JOIN OUR COMMUNITY</span>
              <h2>Create Account</h2>
              <p>Fill in your details to get started.</p>
            </div>

            {error && (
              <div className="register-error" role="alert">
                {error}
              </div>
            )}

            <form onSubmit={handleRegister}>
              <div className="register-form-group">
                <label htmlFor="register-name">Full Name</label>
                <input
                  id="register-name"
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  placeholder="Enter your full name"
                  autoComplete="name"
                  maxLength={80}
                  required
                />
              </div>

              <div className="register-form-group">
                <label htmlFor="register-email">Email Address</label>
                <input
                  id="register-email"
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  placeholder="Enter your email"
                  autoComplete="email"
                  maxLength={254}
                  required
                />
              </div>

              <div className="register-form-group">
                <label htmlFor="register-password">Password</label>
                <div className="register-password-wrapper">
                  <input
                    id="register-password"
                    type={showPassword ? "text" : "password"}
                    name="password"
                    value={formData.password}
                    onChange={handleChange}
                    placeholder="Create a password (minimum 6 characters)"
                    autoComplete="new-password"
                    minLength={6}
                    maxLength={128}
                    required
                  />

                  <button
                    type="button"
                    className="register-password-toggle"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? "Hide password" : "Show password"}
                  >
                    {showPassword ? "Hide" : "Show"}
                  </button>
                </div>

                <small className="register-password-hint">
                  Use at least 6 characters with letters and numbers.
                </small>
              </div>

              <div className="register-form-group">
                <label>Register As</label>

                <div className="register-role-options">
                  <button
                    type="button"
                    className={`register-role-card ${
                      formData.role === "STUDENT" ? "selected" : ""
                    }`}
                    aria-pressed={formData.role === "STUDENT"}
                    onClick={() => handleRoleChange("STUDENT")}
                  >
                    <span className="register-role-letter">S</span>
                    <span className="register-role-name">Student</span>
                    <span className="register-role-description">
                      Find jobs & internships
                    </span>
                    {formData.role === "STUDENT" && (
                      <span className="register-role-check">✓</span>
                    )}
                  </button>

                  <button
                    type="button"
                    className={`register-role-card ${
                      formData.role === "COMPANY" ? "selected" : ""
                    }`}
                    aria-pressed={formData.role === "COMPANY"}
                    onClick={() => handleRoleChange("COMPANY")}
                  >
                    <span className="register-role-letter">C</span>
                    <span className="register-role-name">Company</span>
                    <span className="register-role-description">
                      Hire talented students
                    </span>
                    {formData.role === "COMPANY" && (
                      <span className="register-role-check">✓</span>
                    )}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                className="register-submit-button"
                disabled={loading}
              >
                {loading ? "Creating Account..." : "Create My Account"}
                {!loading && <span>→</span>}
              </button>
            </form>

            <div className="register-login-link">
              Already have an account?{" "}
              <Link to="/login">Login</Link>
            </div>

            <div className="register-secure-note">
              Your account details are used to create your portal profile.
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Register;
