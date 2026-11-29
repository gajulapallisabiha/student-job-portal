
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import API_URL from "../api";
import "./Login.css";

function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState("STUDENT");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();

    if (loading) return;

    setError("");

    const trimmedEmail = email.trim().toLowerCase();
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!trimmedEmail || !password) {
      setError("Please enter email and password.");
      return;
    }

    if (trimmedEmail.length > 254 || !emailPattern.test(trimmedEmail)) {
      setError("Please enter a valid email address.");
      return;
    }

    if (password.length < 6 || password.length > 128) {
      setError("Password must contain between 6 and 128 characters.");
      return;
    }

    if (!["STUDENT", "COMPANY"].includes(role)) {
      setError("Please select a valid account type.");
      return;
    }

    setLoading(true);

    try {
      const response = await fetch(`${API_URL}/auth/login`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email: trimmedEmail,
          password,
          role,
        }),
      });

      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        setError(data.message || "Invalid email or password.");
        return;
      }

      if (!data.token || !data.user) {
        setError("Invalid server response. Please try again.");
        return;
      }

      const userRole = data.user.role?.toUpperCase();

      if (!["STUDENT", "COMPANY", "ADMIN"].includes(userRole)) {
        setError("Your account has an invalid role. Please contact support.");
        return;
      }

      if (userRole !== role) {
        setError("The selected account type does not match your account.");
        return;
      }

      localStorage.setItem("token", data.token);
      localStorage.setItem("user", JSON.stringify(data.user));

      if (userRole === "COMPANY") {
        navigate("/company-dashboard");
      } else {
        navigate("/jobs");
      }
    } catch (error) {
      console.error("LOGIN ERROR:", error);
      setError("Unable to connect to server. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleEmailChange = (e) => {
    setEmail(e.target.value);
    setError("");
  };

  const handlePasswordChange = (e) => {
    setPassword(e.target.value);
    setError("");
  };

  return (
    <div className="login-page">
      <div className="login-glow login-glow-one"></div>
      <div className="login-glow login-glow-two"></div>

      <div className="login-layout">
        <div className="login-welcome">
          <div className="login-brand">
            <div className="login-brand-icon">✦</div>
            <span>JobPortal</span>
          </div>

          <div className="login-welcome-content">
            <span className="login-eyebrow">
              YOUR CAREER STARTS HERE
            </span>

            <h1>
              Unlock your
              <span> next opportunity.</span>
            </h1>

            <p>
              Connect with leading companies, discover exciting
              opportunities and take the next step in your career
              journey.
            </p>

            <div className="login-highlights">
              <div className="login-highlight">
                <span className="highlight-icon">01</span>
                <div>
                  <strong>Discover Opportunities</strong>
                  <small>Explore internships and jobs.</small>
                </div>
              </div>

              <div className="login-highlight">
                <span className="highlight-icon">02</span>
                <div>
                  <strong>Track Your Progress</strong>
                  <small>Stay updated on applications.</small>
                </div>
              </div>

              <div className="login-highlight">
                <span className="highlight-icon">03</span>
                <div>
                  <strong>Build Your Future</strong>
                  <small>Connect with the right employers.</small>
                </div>
              </div>
            </div>
          </div>

          <div className="login-footer-text">
            Building connections. Creating opportunities.
          </div>
        </div>

        <div className="login-form-section">
          <div className="login-card">
            <div className="login-card-top">
              <span className="login-card-label">WELCOME BACK</span>
              <div className="login-card-symbol">✦</div>
            </div>

            <h2>Sign in to your account</h2>

            <p className="login-subtitle">
              Enter your details to continue to JobPortal.
            </p>

            <form onSubmit={handleLogin}>
              <label htmlFor="login-email">Email Address</label>
              <div className="login-input-wrap">
                <span className="login-input-icon">✉</span>
                <input
                  id="login-email"
                  type="email"
                  value={email}
                  onChange={handleEmailChange}
                  placeholder="Enter your email"
                  autoComplete="email"
                  maxLength={254}
                  required
                />
              </div>

              <label htmlFor="login-password">Password</label>
              <div className="login-input-wrap">
                <span className="login-input-icon">⌑</span>
                <input
                  id="login-password"
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={handlePasswordChange}
                  placeholder="Enter your password"
                  autoComplete="current-password"
                  minLength={6}
                  maxLength={128}
                  required
                />
                <button
                  type="button"
                  className="login-password-toggle"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? "Hide" : "Show"}
                </button>
              </div>

              <label>Continue as</label>

              <div className="login-role-selector">
                <button
                  type="button"
                  className={`login-role-option ${
                    role === "STUDENT" ? "active" : ""
                  }`}
                  aria-pressed={role === "STUDENT"}
                  onClick={() => {
                    setRole("STUDENT");
                    setError("");
                  }}
                >
                  <span className="role-symbol">S</span>
                  <span>Student</span>
                </button>

                <button
                  type="button"
                  className={`login-role-option ${
                    role === "COMPANY" ? "active" : ""
                  }`}
                  aria-pressed={role === "COMPANY"}
                  onClick={() => {
                    setRole("COMPANY");
                    setError("");
                  }}
                >
                  <span className="role-symbol">C</span>
                  <span>Company</span>
                </button>
              </div>

              {error && (
                <div className="login-error" role="alert">
                  {error}
                </div>
              )}

              <button
                type="submit"
                className="login-submit"
                disabled={loading}
              >
                {loading ? "Signing in..." : "Sign In"}
                {!loading && <span>→</span>}
              </button>
            </form>

            <div className="login-register">
              Don't have an account?
              <Link to="/register"> Create Account</Link>
            </div>

            <div className="login-secure">
              Secure access to your JobPortal account
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Login;
