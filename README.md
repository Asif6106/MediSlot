# MediSlot – Doctor Appointment Management System

## Project Overview

MediSlot is a full-stack Doctor Appointment Management System developed to simplify the process of managing doctor schedules and patient appointments in a clinic.

The application provides a centralized platform where administrators can manage users and access permissions, doctors can manage their appointments, receptionists can handle appointment scheduling, and patients can book and manage their appointments.

It focuses on making appointment scheduling reliable by checking doctor availability, preventing overlapping bookings, and maintaining appointment records throughout their lifecycle.

The project is developed using Angular, Node.js, Express.js, and PostgreSQL, with a REST API connecting the frontend and backend.

## Project Objectives

- Simplify doctor and patient management.
- Manage doctor specializations and availability.
- Provide a reliable appointment booking process.
- Prevent duplicate and overlapping appointments.
- Implement secure authentication and role-based authorization.
- Maintain appointment history and status tracking.

## Key Features

### 1. User Management and Authentication

- User login and authentication using JWT.
- Password hashing using bcrypt.
- Role-based access control.
- Protected frontend routes and backend APIs.
- Account activation and authorization checks.

### 2. Doctor Management

- Manage doctor information.
- Associate doctors with specializations.
- View doctor details.
- Manage doctor availability and schedules.

### 3. Patient Management

- Manage patient information.
- Maintain patient records.
- Associate patients with their appointments.

### 4. Appointment Management

- Book doctor appointments.
- View appointment details.
- Reschedule existing appointments.
- Cancel appointments.
- Mark appointments as completed.
- Prevent overlapping active appointments.
- Validate appointment slots against doctor availability.

### 5. Dashboard and Reports

- Dashboard statistics.
- Appointment tracking.
- Appointment history.
- Role-specific access to relevant information.

## User Roles

| Role | Responsibilities |
|---|---|
| Administrator | Manage users, roles, permissions, and master data. |
| Doctor | View assigned appointments and manage consultation status. |
| Patient | Book and manage personal appointments. |
| Receptionist | Manage doctor schedules and appointment scheduling. |

## Technology Stack

| Layer | Technologies |
|---|---|
| Frontend | Angular 22, TypeScript, HTML, CSS |
| Backend | Node.js, Express.js |
| Database | PostgreSQL |
| Authentication | JWT, bcrypt |
| API Communication | REST API, Angular HttpClient |
| Frontend State Management | Angular Signals, RxJS |
| Database Connectivity | node-postgres (pg) |
| Development Tools | VS Code, pgAdmin, Postman, Git, GitHub |

## Project Architecture

The application follows a client-server architecture. The Angular frontend communicates with the Express REST API, while the backend separates routing, request handling, business logic, and database operations.

```text
             Angular Frontend
                    |
               HTTP / JSON
                    |
             Express REST API
                    |
          Routes and Middleware
                    |
                Controllers
                    |
                 Services
                    |
               PostgreSQL
```

## Project Structure

```text
MediSlot/
│
├── MediSlot_backend/
│   ├── src/
│   │   ├── config/
│   │   ├── controllers/
│   │   ├── middlewares/
│   │   ├── routes/
│   │   ├── services/
│   │   ├── utils/
│   │   ├── app.js
│   │   └── server.js
│   │
│   ├── .env.example
│   └── package.json
│
├── MediSlot_database/
│   ├── schema.sql
│   └── seed.sql
│
├── medislot-frontend/
│   ├── src/
│   │   ├── app/
│   │   ├── environments/
│   │   └── styles.css
│   └── package.json
│
└── README.md
```

## Database Design

PostgreSQL is used to store and manage application data.

The database includes the following major entities:

- Users
- Roles
- Permissions
- User Roles
- Role Permissions
- Doctors
- Patients
- Specializations
- Doctor Availability
- Appointments

Relationships between these entities maintain data consistency and support the appointment scheduling workflow.

## Security

MediSlot incorporates authentication and authorization at both frontend and backend levels.

- JWT-based authentication.
- Password hashing using bcrypt.
- Role-based authorization.
- Protected API endpoints.
- Resource ownership validation.
- Input validation and error handling.
- Database constraints and transaction handling.

Frontend route guards control navigation, while backend middleware enforces access permissions.

## Installation and Setup

### Prerequisites

Install the following before running the project:

- Node.js and npm
- Angular CLI 22
- PostgreSQL
- pgAdmin 4
- Git
- Postman (for API testing)

### 1. Clone the Repository

```bash
git clone https://github.com/Asif6106/MediSlot.git

cd MediSlot
```

### 2. Database Setup

1. Start PostgreSQL.
2. Open pgAdmin.
3. Create a database named `medislot_db`.
4. Open the Query Tool for the newly created database.
5. Execute `MediSlot_database/schema.sql`.
6. Execute `MediSlot_database/seed.sql`.
7. Verify that the required tables and relationships have been created.

### 3. Backend Setup

Navigate to the backend directory:

```bash
cd MediSlot_backend
```

Install dependencies:

```bash
npm install
```

#### Configure Environment Variables

The backend includes a `.env.example` file containing the required environment variable structure.

Create your local `.env` file by copying the example.

**Windows PowerShell:**

```powershell
Copy-Item .env.example .env
```

**Linux / macOS:**

```bash
cp .env.example .env
```

Open the newly created `.env` file and configure your local PostgreSQL credentials and a secure JWT secret.

**Important:** Never commit your actual `.env` file or expose database credentials and JWT secrets in the public repository.

Start the backend:

```bash
npm run dev
```

Backend API:

`http://localhost:3000`

### 4. Frontend Setup

Open another terminal and navigate to the frontend directory:

```bash
cd medislot-frontend
```

Install dependencies:

```bash
npm install
```

Start the Angular development server:

```bash
ng serve
```

Open the application in your browser:

`http://localhost:4200`

## API Testing

Backend REST APIs can be tested using Postman.

The main API areas include:

- Authentication
- Doctors
- Patients
- Specializations
- Doctor Availability
- Appointments
- Dashboard Statistics
- User and Role Management

Protected endpoints require a valid JWT access token.

Example authorization header:

```http
Authorization: Bearer <your_access_token>
```

## Business Rules

- Appointments must fall within the doctor's available working hours.
- Past appointment slots cannot be booked.
- Active appointments must not overlap.
- Cancelled appointments release their time slots.
- Completed appointments cannot be rescheduled.
- Patients can manage only their own appointments.
- Doctors can access appointments within their authorized scope.
- Users can access resources only when they have the required permissions.

## Future Improvements

- Automated appointment reminders.
- Email notifications.
- Advanced reporting and analytics.
- Enhanced appointment search and filtering.
- Further improvements to the user interface and experience.

## Conclusion

MediSlot demonstrates the development of a full-stack web application that addresses common challenges in clinic appointment management.

By integrating Angular, Node.js, Express.js, and PostgreSQL, the project brings together appointment scheduling, doctor and patient management, database operations, and role-based security in a single application.

Developing MediSlot provided practical experience in full-stack development, REST API integration, relational database design, authentication, authorization, and implementing real-world business logic.

The project emphasizes maintainability, data consistency, and secure access while providing a foundation for further improvements.

**MediSlot – Simplifying Doctor Appointment Management.**
