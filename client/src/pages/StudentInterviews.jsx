
import React, { useEffect, useState } from "react";
import API_URL from "../api";

function StudentInterviews() {
  const [interviews, setInterviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const readResponse = async (response) => {
    try {
      return await response.json();
    } catch {
      return {};
    }
  };

  const fetchInterviews = async () => {
    const token = localStorage.getItem("token");

    if (!token) {
      setError("Please log in to view your interviews.");
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      setError("");

      const response = await fetch(
        `${API_URL}/interviews/my-interviews`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const data = await readResponse(response);

      if (!response.ok) {
        throw new Error(data.message || "Unable to load interviews.");
      }

      if (!Array.isArray(data.interviews)) {
        throw new Error("Invalid interview data received from server.");
      }

      setInterviews(data.interviews);
    } catch (err) {
      setError(err.message || "Something went wrong while loading interviews.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchInterviews();
  }, []);

  const formatDate = (date) => {
    if (!date) return "Not available";

    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) {
      return "Invalid date";
    }

    return parsedDate.toLocaleString("en-IN", {
      dateStyle: "full",
      timeStyle: "short",
    });
  };

  const getStatusColor = (status) => {
    switch (status) {
      case "Scheduled":
        return "#65b9ed";
      case "Completed":
        return "#65d6a0";
      case "Cancelled":
        return "#ef8585";
      default:
        return "#cccccc";
    }
  };

  const getSafeMeetingLink = (link) => {
    if (!link) return null;

    try {
      const url = new URL(link);

      if (url.protocol === "https:" || url.protocol === "http:") {
        return url.href;
      }

      return null;
    } catch {
      return null;
    }
  };

  const sortedInterviews = [...interviews].sort((a, b) => {
    const dateA = new Date(a.interviewDate || 0).getTime();
    const dateB = new Date(b.interviewDate || 0).getTime();

    const validA = Number.isNaN(dateA) ? 0 : dateA;
    const validB = Number.isNaN(dateB) ? 0 : dateB;

    return validA - validB;
  });

  const now = new Date();

  const scheduled = interviews.filter(
    (item) =>
      item.status === "Scheduled" &&
      item.interviewDate &&
      new Date(item.interviewDate) > now
  ).length;

  const completed = interviews.filter(
    (item) => item.status === "Completed"
  ).length;

  const cancelled = interviews.filter(
    (item) => item.status === "Cancelled"
  ).length;

  return (
    <div style={styles.page}>
      <div style={styles.container}>
        <div style={styles.header}>
          <div>
            <h1 style={styles.heading}>My Interviews</h1>
            <p style={styles.subtitle}>
              View your upcoming and previous job interviews.
            </p>
          </div>

          <button
            style={{
              ...styles.refreshButton,
              opacity: loading ? 0.6 : 1,
            }}
            onClick={fetchInterviews}
            disabled={loading}
          >
            {loading ? "Refreshing..." : "↻ Refresh"}
          </button>
        </div>

        <div style={styles.statsGrid}>
          <div style={styles.statCard}>
            <h3>Total Interviews</h3>
            <p>{interviews.length}</p>
          </div>

          <div style={styles.statCard}>
            <h3>Upcoming</h3>
            <p style={{ color: "#65b9ed" }}>{scheduled}</p>
          </div>

          <div style={styles.statCard}>
            <h3>Completed</h3>
            <p style={{ color: "#65d6a0" }}>{completed}</p>
          </div>

          <div style={styles.statCard}>
            <h3>Cancelled</h3>
            <p style={{ color: "#ef8585" }}>{cancelled}</p>
          </div>
        </div>

        <div style={styles.section}>
          <h2 style={styles.sectionHeading}>Interview Schedule</h2>

          {loading ? (
            <p style={styles.message}>Loading your interviews...</p>
          ) : error ? (
            <div style={styles.errorCard}>
              <p>{error}</p>
              <button style={styles.retryButton} onClick={fetchInterviews}>
                Try Again
              </button>
            </div>
          ) : interviews.length === 0 ? (
            <div style={styles.emptyCard}>
              <h3>No Interviews Yet</h3>
              <p>
                When a company schedules an interview for your application,
                the details will appear here.
              </p>
            </div>
          ) : (
            <div style={styles.grid}>
              {sortedInterviews.map((interview, index) => {
                const meetingLink = getSafeMeetingLink(interview.meetingLink);
                const interviewDate = interview.interviewDate
                  ? new Date(interview.interviewDate)
                  : null;

                const isUpcoming =
                  interview.status === "Scheduled" &&
                  interviewDate &&
                  !Number.isNaN(interviewDate.getTime()) &&
                  interviewDate > now;

                return (
                  <div
                    key={interview._id || index}
                    style={styles.card}
                  >
                    <div style={styles.cardHeader}>
                      <div>
                        <h3 style={styles.jobTitle}>
                          {interview.job?.title || "Job Interview"}
                        </h3>

                        <p style={styles.company}>
                          {interview.job?.company || "Company"}
                        </p>
                      </div>

                      <span
                        style={{
                          ...styles.badge,
                          color: getStatusColor(interview.status),
                          borderColor: getStatusColor(interview.status),
                        }}
                      >
                        {interview.status || "Unknown"}
                      </span>
                    </div>

                    {isUpcoming && (
                      <div style={styles.upcomingLabel}>
                        Upcoming Interview
                      </div>
                    )}

                    <div style={styles.details}>
                      <p>
                        <strong>Date & Time:</strong>
                        <br />
                        {formatDate(interview.interviewDate)}
                      </p>

                      <p>
                        <strong>Interview Mode:</strong>
                        <br />
                        {interview.interviewMode || "Not specified"}
                      </p>

                      {interview.interviewMode === "Online" && (
                        <p>
                          <strong>Meeting Link:</strong>
                          <br />
                          {meetingLink ? (
                            <a
                              href={meetingLink}
                              target="_blank"
                              rel="noopener noreferrer"
                              style={styles.link}
                            >
                              Join Interview ↗
                            </a>
                          ) : (
                            <span>Meeting link unavailable</span>
                          )}
                        </p>
                      )}

                      {interview.interviewMode === "Offline" && (
                        <p>
                          <strong>Interview Location:</strong>
                          <br />
                          {interview.location || "Location unavailable"}
                        </p>
                      )}

                      {interview.instructions && (
                        <p>
                          <strong>Instructions:</strong>
                          <br />
                          {interview.instructions}
                        </p>
                      )}

                      {interview.scheduledBy && (
                        <p>
                          <strong>Scheduled By:</strong>
                          <br />
                          {interview.scheduledBy.name || "Company"}
                        </p>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

const styles = {
  page: {
    minHeight: "100vh",
    background: "#252329",
    color: "#fff5fa",
    padding: "40px 20px",
  },
  container: {
    maxWidth: "1200px",
    margin: "auto",
  },
  header: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    flexWrap: "wrap",
    gap: "15px",
    marginBottom: "30px",
  },
  heading: {
    fontSize: "30px",
    marginBottom: "8px",
  },
  subtitle: {
    color: "#c8b9c4",
    margin: 0,
  },
  refreshButton: {
    padding: "11px 20px",
    background: "#443441",
    border: "1px solid #74546a",
    color: "#fff5fa",
    borderRadius: "9px",
    cursor: "pointer",
  },
  statsGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(190px, 1fr))",
    gap: "18px",
    marginBottom: "40px",
  },
  statCard: {
    background: "#322b35",
    padding: "22px",
    borderRadius: "13px",
    border: "1px solid #493b48",
  },
  section: {
    marginTop: "20px",
  },
  sectionHeading: {
    fontSize: "23px",
    marginBottom: "20px",
  },
  grid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))",
    gap: "20px",
  },
  card: {
    background: "#322b35",
    border: "1px solid #493b48",
    borderRadius: "14px",
    padding: "22px",
  },
  cardHeader: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "flex-start",
    gap: "12px",
    marginBottom: "20px",
  },
  jobTitle: {
    margin: "0 0 6px",
    fontSize: "19px",
  },
  company: {
    margin: 0,
    color: "#f5a2c5",
  },
  badge: {
    border: "1px solid",
    borderRadius: "20px",
    padding: "5px 10px",
    fontSize: "12px",
    whiteSpace: "nowrap",
  },
  upcomingLabel: {
    display: "inline-block",
    padding: "6px 10px",
    background: "#293b48",
    color: "#8dcdf2",
    borderRadius: "6px",
    fontSize: "12px",
    marginBottom: "12px",
  },
  details: {
    color: "#e5dce3",
    fontSize: "14px",
    lineHeight: "1.7",
    overflowWrap: "anywhere",
  },
  link: {
    color: "#f5a2c5",
    textDecoration: "none",
    fontWeight: "600",
  },
  emptyCard: {
    background: "#322b35",
    border: "1px solid #493b48",
    borderRadius: "12px",
    padding: "35px",
    textAlign: "center",
    color: "#c8b9c4",
  },
  message: {
    color: "#c8b9c4",
  },
  error: {
    color: "#ef8585",
  },
  errorCard: {
    background: "#3c303a",
    border: "1px solid #80536d",
    borderRadius: "10px",
    padding: "20px",
    color: "#ef8585",
  },
  retryButton: {
    padding: "9px 16px",
    background: "#e85a9b",
    color: "#fff",
    border: "none",
    borderRadius: "7px",
    cursor: "pointer",
  },
};

export default StudentInterviews;
