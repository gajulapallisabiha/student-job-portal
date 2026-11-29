# Student Job & Internship Portal

A full-stack MERN application that connects students with companies and simplifies the job and internship application process.

## Technologies Used

- **Frontend:** React.js, Vite, HTML, CSS, JavaScript
- **Backend:** Node.js, Express.js
- **Database:** MongoDB Atlas
- **Authentication:** JWT and bcrypt
- **API Communication:** Axios / Fetch

## Main Features

### Student
- Register and log in securely
- Browse and search job and internship opportunities
- Filter jobs based on relevant criteria
- Save jobs for later
- Apply for available opportunities
- Track application status
- Upload and manage resumes
- View scheduled interviews
- Manage profile information

### Company
- Register and log in as a company
- Post job and internship opportunities
- Manage posted jobs
- View student applications
- Update application statuses
- Schedule and manage interviews

## Project Structure

```text
student-job-portal/
├── client/
│   └── src/
│       ├── components/
│       └── pages/
├── server/
│   ├── models/
│   ├── routes/
│   ├── controllers/
│   └── middleware/
└── README.md
```

## Installation

1. Clone the repository.

```bash
git clone <repository-url>
cd student-job-portal
```

2. Install backend dependencies.

```bash
cd server
npm install
```

3. Configure backend environment variables in `server/.env`.

4. Start the backend.

```bash
npm start
```

5. Open another terminal and install frontend dependencies.

```bash
cd client
npm install
```

6. Start the frontend.

```bash
npm run dev
```

## Environment Configuration

Configure the required MongoDB connection string, JWT secret, and frontend API URL using environment variables. Never commit passwords, secrets, or `.env` files to GitHub.

## Purpose

The project aims to simplify the recruitment process by providing a centralized platform for students and companies to manage job opportunities, applications, and interviews.