
import { useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import API_URL from "../api";
import "./Apply.css";

function Apply() {
  const navigate = useNavigate();
  const location = useLocation();
  const job = location.state?.job;

  const [coverLetter, setCoverLetter] = useState("");
  const [resume, setResume] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  if (!job) {
    return (
      <div className="apply-page">
        <div className="apply-container apply-not-found">
          <h2>Job information not found</h2>
          <p>Please return to the jobs page and select a job.</p>
          <button onClick={() => navigate("/jobs")} className="apply-primary-btn">
            Back to Jobs
          </button>
        </div>
      </div>
    );
  }

  const handleResumeChange = (e) => {
    setError("");
    setResume(null);

    const file = e.target.files[0];
    if (!file) return;

    if (
      file.type !== "application/pdf" ||
      !file.name.toLowerCase().endsWith(".pdf")
    ) {
      setError("Only PDF files are allowed.");
      e.target.value = "";
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setError("Resume must be less than 5 MB.");
      e.target.value = "";
      return;
    }

    setResume(file);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (loading) return;

    setError("");
    setMessage("");

    if (!coverLetter.trim()) {
      setError("Please enter your cover letter.");
      return;
    }

    if (!resume) {
      setError("Please upload your PDF resume.");
      return;
    }

    const token = localStorage.getItem("token");

    if (!token) {
      setError("Please login before applying.");
      return;
    }

    setLoading(true);

    try {
      const formData = new FormData();
      formData.append("jobId", job._id);
      formData.append("coverLetter", coverLetter);
      formData.append("resume", resume);

      const response = await fetch(`${API_URL}/applications`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
        },
        body: formData,
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Application failed");
      }

      setMessage("Application submitted successfully!");
      setCoverLetter("");
      setResume(null);
      e.target.reset();

      setTimeout(() => {
        navigate("/my-applications");
      }, 1500);
    } catch (err) {
      console.error("Application error:", err);
      setError(err.message || "Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="apply-page">
      <div className="apply-container">
        <button
          type="button"
          onClick={() => navigate("/jobs")}
          className="apply-back-btn"
        >
          ← Back to Jobs
        </button>

        <div className="apply-heading">
          <span className="apply-eyebrow">TAKE THE NEXT STEP</span>
          <h1>Apply for this <span>Opportunity</span></h1>
          <p>Show the employer why you're the right fit for this role.</p>
        </div>

        <div className="apply-job-card">
          <div className="apply-job-icon">✦</div>
          <div className="apply-job-details">
            <h2>{job.title}</h2>
            <h3>{job.company}</h3>
            <div className="apply-job-meta">
              <span>⌖ {job.location || "Location not specified"}</span>
              <span>◈ {job.type || "Job"}</span>
            </div>
          </div>
        </div>

        <div className="apply-section-heading">
          <h2>Your Application</h2>
          <p>Complete the details below to submit your application.</p>
        </div>

        <form onSubmit={handleSubmit} className="apply-form">
          <div className="apply-field">
            <label htmlFor="coverLetter">
              Cover Letter <span className="apply-required">*</span>
            </label>
            <textarea
              id="coverLetter"
              value={coverLetter}
              onChange={(e) => setCoverLetter(e.target.value)}
              placeholder="Introduce yourself, describe your relevant skills and explain why you're interested in this opportunity..."
              rows={7}
              maxLength={3000}
            />
            <div className="apply-character-count">
              {coverLetter.length}/3000 characters
            </div>
          </div>

          <div className="apply-field">
            <label htmlFor="resume">
              Upload Your Resume <span className="apply-required">*</span>
            </label>
            <div className="apply-upload-box">
              <div className="apply-upload-icon">↑</div>
              <h3>{resume ? "Resume selected" : "Choose your resume"}</h3>
              <p>
                {resume
                  ? resume.name
                  : "Upload your latest resume in PDF format"}
              </p>
              <input
                id="resume"
                type="file"
                accept=".pdf,application/pdf"
                onChange={handleResumeChange}
              />
              <label htmlFor="resume" className="apply-upload-btn">
                Browse Files
              </label>
              <span className="apply-file-help">PDF only · Maximum 5 MB</span>
            </div>
          </div>

          {error && <div className="apply-alert apply-error">{error}</div>}
          {message && <div className="apply-alert apply-success">{message}</div>}

          <div className="apply-actions">
            <button
              type="submit"
              disabled={loading}
              className="apply-primary-btn"
            >
              {loading ? "Submitting..." : "Submit Application →"}
            </button>
            <button
              type="button"
              onClick={() => navigate("/jobs")}
              className="apply-cancel-btn"
            >
              Cancel
            </button>
          </div>

          <p className="apply-footer-note">
            Please review your details before submitting your application.
          </p>
        </form>
      </div>
    </div>
  );
}

export default Apply;
