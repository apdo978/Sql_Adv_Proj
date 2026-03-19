# 📚 Examination System - Backend API Documentation

## Table of Contents

- [Overview](#overview)
- [Tech Stack](#tech-stack)
- [Project Structure](#project-structure)
- [Getting Started](#getting-started)
- [Environment Variables](#environment-variables)
- [Database Schema](#database-schema)
- [API Endpoints](#api-endpoints)
  - [Authentication](#authentication)
  - [Courses](#courses)
  - [Instructors](#instructors)
  - [Students](#students)
- [Request/Response Format](#requestresponse-format)
- [Validation Schemas](#validation-schemas)
- [Error Handling](#error-handling)
- [Stored Procedures](#stored-procedures)

---

## Overview

This is a comprehensive **Examination Management System** backend API built with Node.js and Express. The system manages students, instructors, courses, exams, and tracks within an educational institution. It uses Microsoft SQL Server as the database with Sequelize ORM for database interactions.

### Key Features

- 🔐 Student and Instructor Authentication (Login/Register)
- 📖 Course Management (CRUD operations)
- 👨‍🎓 Student Management with Track Assignment
- 👨‍🏫 Instructor Management with Department Association
- 📝 Exam System with Questions and Choices
- ✅ Request Validation using express-validator
- 📄 Pagination Support for listing endpoints

---

## Tech Stack

| Technology | Version | Purpose |
|------------|---------|---------|
| **Node.js** | Latest | Runtime Environment |
| **Express** | ^5.2.1 | Web Framework |
| **Sequelize** | ^6.37.7 | ORM for SQL Server |
| **Tedious** | ^19.2.0 | MS SQL Server Driver |
| **express-validator** | ^7.3.1 | Request Validation |
| **Morgan** | ^1.10.1 | HTTP Request Logger |
| **dotenv** | ^17.2.3 | Environment Variables |
| **Nodemon** | ^3.1.11 | Development Server (dev) |

---

## Project Structure

```
Back_sql_project/
├── index.js                    # Application entry point
├── package.json                # Dependencies and scripts
├── .env                        # Environment variables (not in repo)
├── .gitignore                  # Git ignore rules
│
├── Auth/
│   └── auth.js                 # Authentication routes
│
├── Configuration/
│   └── Sequelize.js            # Database configuration
│
├── controllers/
│   ├── Courses.js              # Course controller logic
│   ├── Exams.js                # Exam controller logic
│   ├── instructors.js          # Instructor controller logic
│   ├── Students.js             # Student auth controller
│   └── StudentsController.js   # Student operations controller
│
├── models/
│   ├── init-models.js          # Model initialization & associations
│   ├── choice.js               # Choice model
│   ├── course.js               # Course model
│   ├── department.js           # Department model
│   ├── exam.js                 # Exam model
│   ├── examquestion.js         # Exam-Question junction model
│   ├── instructor.js           # Instructor model
│   ├── question.js             # Question model
│   ├── student.js              # Student model
│   ├── studentquestionanswer.js # Student answers model
│   ├── topic.js                # Topic model
│   └── track.js                # Track model
│
├── Routes/
│   ├── Courses.js              # Course routes
│   ├── ExamsRoute.js           # Exam routes (placeholder)
│   ├── instructor.js           # Instructor routes
│   └── StudentRoute.js         # Student routes
│
└── validators/
    ├── coursesValidators.js            # Course validation schemas
    ├── validationSchemaForExams.js     # Exam validation schemas
    ├── validationSchemaForInstructors.js # Instructor validation schemas
    └── ValidationSchemaForStudent.js   # Student validation schemas
```

---

## Getting Started

### Prerequisites

- Node.js (v18 or higher recommended)
- Microsoft SQL Server
- npm or yarn

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd Back_sql_project
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Configure environment variables**
   
   Create a `.env` file in the root directory:
   ```env
   PORT=3000
   API_VERSION=api/v1
   DB_NAME=your_database_name
   DB_USER=your_database_user
   DB_PASSWORD=your_database_password
   DB_HOST=localhost
   ```

4. **Restore the database**
   
   Use one of the provided backup files:
   - `dbafterstored.bak`
   - `dbveido.bak`

5. **Start the server**
   ```bash
   # Development mode (with hot reload)
   npm run dev

   # Production mode
   npm start
   ```

6. **Verify the server is running**
   ```
   Server running at: http://localhost:3000
   ```

---

## Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| `PORT` | Server port number | `3000` |
| `API_VERSION` | API version prefix | `api/v1` |
| `DB_NAME` | SQL Server database name | - |
| `DB_USER` | Database username | - |
| `DB_PASSWORD` | Database password | - |
| `DB_HOST` | Database host address | - |

---

## Database Schema

### Entity Relationship Diagram

```
┌─────────────┐       ┌─────────────┐       ┌─────────────┐
│  Department │       │    Topic    │       │   Choice    │
├─────────────┤       ├─────────────┤       ├─────────────┤
│ departmentid│       │ topicid (PK)│       │ choiceid(PK)│
│ departmentname│     │ topicname   │       │ choicelabel │
└──────┬──────┘       └──────┬──────┘       │ choicetext  │
       │                     │              │ questionid  │
       │                     │              └──────┬──────┘
       ▼                     ▼                     │
┌─────────────┐       ┌─────────────┐              │
│    Track    │       │   Course    │              │
├─────────────┤       ├─────────────┤              │
│ trackid(PK) │       │ courseid(PK)│              │
│ trackname   │       │ coursename  │              │
│ deptid (FK) │       │instructorid │              │
└──────┬──────┘       │ topicid(FK) │              │
       │              └──────┬──────┘              │
       │                     │                     │
       ▼                     ▼                     │
┌─────────────┐       ┌─────────────┐       ┌──────┴──────┐
│   Student   │       │  Instructor │       │  Question   │
├─────────────┤       ├─────────────┤       ├─────────────┤
│studentid(PK)│       │instructorid │       │questionid(PK)│
│ studentname │       │instructorname│      │ questiontext│
│ email       │       │ email       │       │ questiontype│
│ trackid(FK) │       │ deptid(FK)  │       │correctanswer│
└──────┬──────┘       └─────────────┘       │ degree      │
       │                                     │ courseid(FK)│
       │              ┌─────────────┐       └──────┬──────┘
       │              │    Exam     │              │
       │              ├─────────────┤              │
       │              │ examid(PK)  │              │
       └──────────────│ studentid   │──────────────┘
                      │ courseid    │
                      │ grade       │
                      │ examdate    │
                      └──────┬──────┘
                             │
              ┌──────────────┼──────────────┐
              ▼              ▼              ▼
       ┌─────────────┐ ┌─────────────┐
       │ExamQuestion │ │StudentAnswer│
       ├─────────────┤ ├─────────────┤
       │ examid(PK)  │ │ examid(PK)  │
       │questionid(PK)│ │studentid(PK)│
       └─────────────┘ │questionid(PK)│
                       │studentanswer│
                       │ mark        │
                       └─────────────┘
```

### Models Description

| Model | Table | Description |
|-------|-------|-------------|
| **Student** | `student` | Students enrolled in tracks |
| **Instructor** | `instructor` | Teaching staff assigned to departments |
| **Course** | `course` | Courses taught by instructors |
| **Department** | `department` | Academic departments |
| **Track** | `track` | Learning tracks within departments |
| **Topic** | `topic` | Course topics/categories |
| **Exam** | `exam` | Exams taken by students |
| **Question** | `question` | Exam questions with answers |
| **Choice** | `choice` | Multiple choice options for questions |
| **ExamQuestion** | `examquestion` | Junction table linking exams to questions |
| **StudentQuestionAnswer** | `studentquestionanswer` | Student responses to exam questions |

---

## API Endpoints

### Base URL

```
http://localhost:3000/api/v1
```

---

### Authentication

#### Register Student

Creates a new student account.

```http
POST /api/v1/auth/register
```

**Request Body:**

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `studentname` | string | ✅ | Student's full name (min 3 chars) |
| `email` | string | ✅ | Valid email address |
| `password` | string | ✅ | Password (min 6 chars) |
| `trackid` | integer | ❌ | Track ID to assign student |

**Example Request:**
```json
{
  "studentname": "John Doe",
  "email": "john.doe@example.com",
  "password": "securePass123",
  "trackid": 1
}
```

**Success Response (201):**
```json
{
  "success": true,
  "data": "Student registered successfully"
}
```

**Error Response (400):**
```json
{
  "success": false,
  "data": [
    {
      "msg": "studentname must be at least 3 characters long",
      "param": "studentname",
      "location": "body"
    }
  ]
}
```

---

#### Login Student

Authenticates a student and returns their data with enrolled courses.

```http
POST /api/v1/auth/login
```

**Request Body:**

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `email` | string | ✅ | Registered email address |
| `password` | string | ✅ | Account password (min 6 chars) |

**Example Request:**
```json
{
  "email": "john.doe@example.com",
  "password": "securePass123"
}
```

**Success Response (200):**
```json
{
  "success": true,
  "data": {
    "student": {
      "studentid": 1,
      "studentname": "John Doe",
      "email": "john.doe@example.com",
      "trackid": 1
    },
    "courses": [
      {
        "courseid": 1,
        "coursename": "Introduction to SQL"
      }
    ]
  }
}
```

---

#### Register Instructor

Creates a new instructor account.

```http
POST /api/v1/auth/instructor/register
```

**Request Body:**

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `instructorname` | string | ✅ | Instructor's full name (min 3 chars) |
| `email` | string | ✅ | Valid email address |
| `password` | string | ✅ | Password (min 6 chars) |
| `deptid` | integer | ❌ | Department ID |

**Example Request:**
```json
{
  "instructorname": "Dr. Jane Smith",
  "email": "jane.smith@university.edu",
  "password": "profPass123",
  "deptid": 2
}
```

**Success Response (201):**
```json
{
  "success": true,
  "data": "Instructor registered successfully"
}
```

---

#### Login Instructor

Authenticates an instructor and returns their data with assigned courses.

```http
POST /api/v1/auth/instructor/login
```

**Request Body:**

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `email` | string | ✅ | Registered email address |
| `password` | string | ✅ | Account password (min 6 chars) |

**Example Request:**
```json
{
  "email": "jane.smith@university.edu",
  "password": "profPass123"
}
```

**Success Response (200):**
```json
{
  "success": true,
  "data": {
    "InstructorData": {
      "instructorid": 1,
      "instructorname": "Dr. Jane Smith",
      "email": "jane.smith@university.edu",
      "deptid": 2
    },
    "courses": [
      {
        "courseid": 1,
        "coursename": "Advanced Database Systems"
      }
    ],
    "track": {
      "trackid": 1,
      "trackname": "Backend Development"
    }
  }
}
```

---

### Courses

#### Get All Courses (Paginated)

Retrieves a paginated list of all courses.

```http
GET /api/v1/course
```

**Query Parameters:**

| Parameter | Type | Required | Default | Description |
|-----------|------|----------|---------|-------------|
| `page` | integer | ❌ | 1 | Page number (min: 1) |
| `size` | integer | ❌ | 10 | Items per page (min: 1) |

**Example Request:**
```http
GET /api/v1/course?page=1&size=10
```

**Success Response (200):**
```json
{
  "success": true,
  "data": [
    {
      "courseid": 1,
      "coursename": "Introduction to SQL",
      "instructorid": 1,
      "topicid": 1
    },
    {
      "courseid": 2,
      "coursename": "Advanced Node.js",
      "instructorid": 2,
      "topicid": 2
    }
  ]
}
```

---

#### Get Course by ID

Retrieves a specific course by its ID.

```http
GET /api/v1/course/:id
```

**Path Parameters:**

| Parameter | Type | Description |
|-----------|------|-------------|
| `id` | integer | Course ID |

**Example Request:**
```http
GET /api/v1/course/1
```

**Success Response (200):**
```json
{
  "success": true,
  "data": [
    {
      "courseid": 1,
      "coursename": "Introduction to SQL",
      "instructorid": 1,
      "topicid": 1
    }
  ]
}
```

---

#### Create Course

Creates a new course.

```http
POST /api/v1/course
```

**Request Body:**

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `coursename` | string | ✅ | Course name (min 3 chars) |
| `instructorid` | integer | ❌ | Instructor ID |
| `topicid` | integer | ❌ | Topic ID |

**Example Request:**
```json
{
  "coursename": "Machine Learning Basics",
  "instructorid": 3,
  "topicid": 5
}
```

**Success Response (201):**
```json
{
  "success": true,
  "data": [
    {
      "courseid": 10
    }
  ]
}
```

---

#### Update Course

Updates an existing course.

```http
PATCH /api/v1/course
```

**Request Body:**

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `courseid` | integer | ✅ | Course ID to update |
| `coursename` | string | ✅ | New course name |
| `instructorid` | integer | ✅ | New instructor ID |
| `topicid` | integer | ✅ | New topic ID |

**Example Request:**
```json
{
  "courseid": 1,
  "coursename": "Advanced SQL Techniques",
  "instructorid": 2,
  "topicid": 1
}
```

**Success Response (200):**
```json
{
  "success": true,
  "data": "Course updated successfully"
}
```

---

#### Delete Course

Deletes a course by ID.

```http
DELETE /api/v1/course
```

**Request Body:**

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `courseid` | integer | ✅ | Course ID to delete |

**Example Request:**
```json
{
  "courseid": 5
}
```

**Success Response (200):**
```json
{
  "success": true,
  "data": "Course deleted successfully"
}
```

---

### Instructors

#### Get All Students

Retrieves all students (instructor access).

```http
GET /api/v1/instructor/students
```

**Success Response (200):**
```json
{
  "success": true,
  "data": [
    {
      "studentid": 1,
      "studentname": "John Doe",
      "email": "john.doe@example.com",
      "trackid": 1
    },
    {
      "studentid": 2,
      "studentname": "Jane Smith",
      "email": "jane.smith@example.com",
      "trackid": 2
    }
  ]
}
```

---

#### Get Student by ID

Retrieves a specific student by their ID.

```http
GET /api/v1/instructor/students/:studentId
```

**Path Parameters:**

| Parameter | Type | Description |
|-----------|------|-------------|
| `studentId` | integer | Student ID |

**Example Request:**
```http
GET /api/v1/instructor/students/1
```

**Success Response (200):**
```json
{
  "success": true,
  "data": [
    {
      "studentid": 1,
      "studentname": "John Doe",
      "email": "john.doe@example.com",
      "trackid": 1
    }
  ]
}
```

---

#### Assign Student to Track

Assigns a student to a specific track.

```http
PATCH /api/v1/instructor/students
```

**Request Body:**

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `studentid` | integer | ✅ | Student ID |
| `trackid` | integer | ✅ | Track ID to assign |

**Example Request:**
```json
{
  "studentid": 1,
  "trackid": 3
}
```

**Success Response (200):**
```json
{
  "success": true,
  "data": "Student assigned to track successfully"
}
```

---

### Students

> **Note:** Student routes are currently minimal. The main student functionality is handled through the authentication endpoints.

---

## Request/Response Format

### Standard Success Response

```json
{
  "success": true,
  "data": "<response_data>"
}
```

### Standard Error Response

```json
{
  "success": false,
  "data": "<error_message>",
  "error": "<detailed_error>" // Optional
}
```

### Validation Error Response

```json
{
  "success": false,
  "data": [
    {
      "type": "field",
      "value": "<invalid_value>",
      "msg": "<error_message>",
      "path": "<field_name>",
      "location": "body"
    }
  ]
}
```

---

## Validation Schemas

### Student Validation

#### Register Schema
| Field | Validation Rules |
|-------|------------------|
| `studentname` | Required, trimmed, min 3 characters |
| `email` | Required, valid email format |
| `password` | Required, min 6 characters |
| `trackid` | Optional, must be integer |

#### Login Schema
| Field | Validation Rules |
|-------|------------------|
| `email` | Required, valid email format |
| `password` | Required, min 6 characters |

### Instructor Validation

#### Register Schema
| Field | Validation Rules |
|-------|------------------|
| `instructorname` | Required, trimmed, min 3 characters |
| `email` | Required, valid email format |
| `password` | Required, min 6 characters |
| `deptid` | Optional, must be integer |

#### Login Schema
| Field | Validation Rules |
|-------|------------------|
| `email` | Required, valid email format |
| `password` | Required, min 6 characters |

#### Edit (Assign to Track) Schema
| Field | Validation Rules |
|-------|------------------|
| `studentid` | Required, must be integer |
| `trackid` | Required, must be integer |

### Course Validation

#### Get Courses Schema
| Field | Location | Validation Rules |
|-------|----------|------------------|
| `page` | query | Optional, positive integer |
| `size` | query | Optional, positive integer |

#### Add Course Schema
| Field | Validation Rules |
|-------|------------------|
| `coursename` | Required, min 3 characters |
| `instructorid` | Optional, positive integer |
| `topicid` | Optional, positive integer |

---

## Error Handling

### HTTP Status Codes

| Code | Status | Description |
|------|--------|-------------|
| `200` | OK | Request successful |
| `201` | Created | Resource created successfully |
| `400` | Bad Request | Validation error or invalid request |
| `404` | Not Found | Resource not found |
| `500` | Internal Server Error | Server-side error |

### Common Error Scenarios

1. **Validation Errors** (400)
   - Missing required fields
   - Invalid field format (email, integer, etc.)
   - Field length constraints violated

2. **Database Errors** (400/500)
   - Foreign key constraint violations
   - Duplicate entries
   - Connection failures

3. **Authentication Errors** (500)
   - Invalid credentials
   - User not found

---

## Stored Procedures

The application uses SQL Server stored procedures for database operations:

| Procedure | Purpose | Parameters |
|-----------|---------|------------|
| `insert_student` | Register new student | `@studentname`, `@email`, `@trackid`, `@password` |
| `sp_StudentLogin` | Authenticate student | `@email`, `@password` |
| `insert_instructor` | Register new instructor | `@instructorname`, `@email`, `@password`, `@deptid` |
| `sp_InstructorLogin` | Authenticate instructor | `@email`, `@password` |
| `select_course` | Get courses (paginated) | `@PageNumber`, `@PageSize`, `@courseid` |
| `insert_course` | Create new course | `@coursename`, `@instructorid`, `@topicid` |
| `update_course` | Update existing course | `@courseid`, `@coursename`, `@instructorid`, `@topicid` |
| `delete_course` | Delete course | `@courseid` |
| `select_student` | Get student(s) | `@studentId` |
| `assignStudentToTrack` | Assign student to track | `@studentid`, `@trackid` |

---

## API Quick Reference

| Method | Endpoint | Description |
|--------|----------|-------------|
| `POST` | `/api/v1/auth/register` | Register student |
| `POST` | `/api/v1/auth/login` | Login student |
| `POST` | `/api/v1/auth/instructor/register` | Register instructor |
| `POST` | `/api/v1/auth/instructor/login` | Login instructor |
| `GET` | `/api/v1/course` | Get all courses |
| `GET` | `/api/v1/course/:id` | Get course by ID |
| `POST` | `/api/v1/course` | Create course |
| `PATCH` | `/api/v1/course` | Update course |
| `DELETE` | `/api/v1/course` | Delete course |
| `GET` | `/api/v1/instructor/students` | Get all students |
| `GET` | `/api/v1/instructor/students/:studentId` | Get student by ID |
| `PATCH` | `/api/v1/instructor/students` | Assign student to track |

---

## Future Enhancements

The following features are planned or in development:

- [ ] JWT Authentication & Authorization
- [ ] Exam CRUD operations (`/api/v1/exam`)
- [ ] Question management endpoints
- [ ] Student exam submission
- [ ] Grade calculation and reporting
- [ ] Rate limiting
- [ ] API documentation with Swagger/OpenAPI
- [ ] Unit and integration tests

---

## Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

---

## License

This project is licensed under the ISC License.

---

## Support

For support, please open an issue in the repository or contact the development team.

# 📝 Examination System - Exams API Documentation

## Table of Contents

- [Overview](#overview)
- [Base URL](#base-url)
- [API Endpoints](#api-endpoints)
  - [Generate Exam](#generate-exam)
  - [Submit Exam Answers](#submit-exam-answers)
  - [Get Exam Review](#get-exam-review)
  - [Get Student Exams History](#get-student-exams-history)
  - [Check Exam Status](#check-exam-status)
- [Stored Procedures](#stored-procedures)
- [Error Handling](#error-handling)
- [Business Rules](#business-rules)

---

## Overview

The Exams API provides comprehensive functionality for managing student examinations, including:

- 🎯 **Exam Generation** - Dynamically generate exams with MCQ and True/False questions
- ✍️ **Answer Submission** - Submit and auto-correct exam answers
- 📊 **Exam Review** - View detailed exam results with correct answers
- 📜 **Exam History** - Retrieve all exams taken by a student
- ⏱️ **Status Tracking** - Real-time exam status and remaining time

---

## Base URL

```
http://localhost:3000/api/v1/exams
```

---

## API Endpoints

### Generate Exam

Generates a new exam for a student with a mix of MCQ and True/False questions.

```http
POST /api/v1/exams/generate
```

**Request Body:**

| Field | Type | Required | Default | Description |
|-------|------|----------|---------|-------------|
| `courseId` | integer | ✅ | - | Course ID for which exam is generated |
| `studentId` | integer | ✅ | - | Student ID taking the exam |
| `mcqCount` | integer | ❌ | 5 | Number of MCQ questions (max 10 total) |
| `tfCount` | integer | ❌ | 5 | Number of True/False questions (auto-calculated as 10 - mcqCount) |

**Example Request:**
```json
{
  "courseId": 11,
  "studentId": 1,
  "mcqCount": 6,
  "tfCount": 4
}
```

**Success Response (200):**
```json
{
  "success": true,
  "data": {
    "examDetails": {
      "Status": 1,
      "StatusMessage": "Exam generated successfully",
      "ExamID": 101,
      "StudentID": 1
    },
    "questions": [
      {
        "questionid": 1,
        "questiontext": "What is JavaScript?",
        "questiontype": "MCQ",
        "degree": 10,
        "choicelabel": "A",
        "choicetext": "A programming language"
      },
      {
        "questionid": 1,
        "questiontext": "What is JavaScript?",
        "questiontype": "MCQ",
        "degree": 10,
        "choicelabel": "B",
        "choicetext": "A markup language"
      }
    ],
    "ExamStartedAt": "2026-01-23T10:30:00.000Z"
  }
}
```

**Error Response (500):**
```json
{
  "success": false,
  "data": "Server Error",
  "error": "Detailed error message"
}
```

---

### Submit Exam Answers

Submits student answers for an exam and returns the calculated grade.

```http
POST /api/v1/exams/submit
```

**Request Body:**

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `examID` | integer | ✅ | Exam ID to submit answers for |
| `studentID` | integer | ✅ | Student ID submitting the answers |
| `answers` | string | ✅ | Comma-separated answer labels (e.g., "A,B,C,True,False,A,B,True,C,A") |

**Example Request:**
```json
{
  "examID": 101,
  "studentID": 1,
  "answers": "A,B,C,T,F,A,B,T,C,A"
}
```

**Success Response (200) - On Time Submission:**
```json
{
  "success": true,
  "data": {
    "message": "Answers submitted successfully",
    "grade": 85
  }
}
```

**Success Response (200) - Time Exceeded:**
```json
{
  "success": true,
  "data": {
    "message": "Exam time exceeded. Answers submitted as no answers.",
    "grade": 0
  }
}
```

**Error Response (400):**
```json
{
  "success": false,
  "data": [
    {
      "msg": "examID is required",
      "param": "examID",
      "location": "body"
    }
  ]
}
```

**Error Response (500):**
```json
{
  "success": false,
  "data": {
    "message": "Server Error",
    "error": "Detailed error message"
  }
}
```

---

### Get Exam Review

Retrieves detailed exam review including questions, choices, student answers, and correct answers.

```http
GET /api/v1/exams/review/:examID/:studentID
```

**Path Parameters:**

| Parameter | Type | Description |
|-----------|------|-------------|
| `examID` | integer | Exam ID to review |
| `studentID` | integer | Student ID who took the exam |

**Example Request:**
```http
GET /api/v1/exams/review/101/1
```

**Success Response (200):**
```json
{
  "success": true,
  "data": [
    {
      "questionid": 1,
      "questiontext": "What is JavaScript?",
      "selectedLabel": "A",
      "correctLabel": "A",
      "mark": 10,
      "choices": [
        {
          "label": "A",
          "text": "A programming language"
        },
        {
          "label": "B",
          "text": "A markup language"
        },
        {
          "label": "C",
          "text": "A database"
        },
        {
          "label": "D",
          "text": "An operating system"
        }
      ]
    },
    {
      "questionid": 2,
      "questiontext": "JavaScript is case-sensitive.",
      "selectedLabel": "T",
      "correctLabel": "T",
      "mark": 10,
      "choices": [
        {
          "label": "T",
          "text": "T"
        },
        {
          "label": "F",
          "text": "F"
        }
      ]
    }
  ]
}
```

**Error Response (500):**
```json
{
  "success": false,
  "error": "Detailed error message"
}
```

---

### Get Student Exams History

Retrieves all exams taken by a specific student.

```http
GET /api/v1/exams/:studentID
```

**Path Parameters:**

| Parameter | Type | Description |
|-----------|------|-------------|
| `studentID` | integer | Student ID to get exam history for |

**Example Request:**
```http
GET /api/v1/exams/1
```

**Success Response (200):**
```json
{
  "success": true,
  "data": [
    {
      "examid": 101,
      "courseid": 11,
      "coursename": "JavaScript Fundamentals",
      "grade": 85,
      "examdate": "2026-01-23T10:30:00.000Z",
      "ExamStartedAt": "2026-01-23T10:30:00.000Z"
    },
    {
      "examid": 102,
      "courseid": 12,
      "coursename": "React.js",
      "grade": 90,
      "examdate": "2026-01-22T14:00:00.000Z",
      "ExamStartedAt": "2026-01-22T14:00:00.000Z"
    }
  ]
}
```

**Error Response (500):**
```json
{
  "success": false,
  "error": "Detailed error message"
}
```

---

### Check Exam Status

Checks the current status of an ongoing exam and returns remaining time.

```http
GET /api/v1/exams/:examId/:studentID
```

**Path Parameters:**

| Parameter | Type | Description |
|-----------|------|-------------|
| `examId` | integer | Exam ID to check status for |
| `studentID` | integer | Student ID taking the exam |

**Example Request:**
```http
GET /api/v1/exams/101/1
```

**Success Response (200) - Active Exam:**
```json
{
  "success": true,
  "status": "ACTIVE",
  "remainingMinutes": "12.45"
}
```

**Error Response (400) - Already Submitted:**
```json
{
  "success": false,
  "status": "SUBMITTED",
  "message": "Exam already submitted"
}
```

**Error Response (400) - Time Expired:**
```json
{
  "success": false,
  "status": "TIMEOUT",
  "message": "Exam time has expired"
}
```

**Error Response (404) - Exam Not Found:**
```json
{
  "success": false,
  "message": "Exam not found"
}
```

**Error Response (500):**
```json
{
  "success": false,
  "error": "Detailed error message"
}
```

---

## Stored Procedures

The Exams API uses the following SQL Server stored procedures:

| Procedure | Purpose | Parameters |
|-----------|---------|------------|
| `generate_exam` | Generate a new exam with random questions | `@courseId`, `@studentId`, `@mcqCount`, `@tfCount` |
| `getexamquestions` | Retrieve questions for a generated exam | `@examid` |
| `exam_answers` | Store student's answers | `@examID`, `@studentID`, `@ans1` through `@ans10` |
| `exam_correction` | Calculate and store exam grade | `@examID`, `@studentID` |
| `GetExamReview_Split` | Get detailed exam review with answers | `@examID`, `@studentID` |
| `GetStudentExamsHistory` | Get all exams for a student | `@studentID` |

---

## Error Handling

### HTTP Status Codes

| Code | Status | Description |
|------|--------|-------------|
| `200` | OK | Request successful |
| `400` | Bad Request | Validation error, exam already submitted, or time expired |
| `404` | Not Found | Exam not found |
| `500` | Internal Server Error | Server-side or database error |

### Exam Status Types

| Status | Description |
|--------|-------------|
| `ACTIVE` | Exam is currently in progress |
| `SUBMITTED` | Exam has already been submitted and graded |
| `TIMEOUT` | Exam time limit (15 minutes) has expired |

---

## Business Rules

### Exam Generation
- Total questions per exam: **10 questions**
- Default split: **5 MCQ + 5 True/False**
- Questions are randomly selected from the course question pool
- Each exam gets a unique `ExamID`
- `ExamStartedAt` timestamp is recorded for time tracking

### Time Limits
- **Exam Duration**: 15-20 minutes (configurable)
- Time validation is performed on answer submission
- If time exceeded, all answers are submitted as `null`

### Answer Submission
- Answers must be comma-separated string
- Maximum 10 answers per exam
- Missing answers are padded with `null`
- Auto-correction runs immediately after submission
- Grade is calculated and stored in the database

### Exam Review
- Available only after exam submission
- Shows all questions with:
  - Student's selected answer
  - Correct answer
  - Individual question marks
  - All available choices

---

## API Quick Reference

| Method | Endpoint | Description |
|--------|----------|-------------|
| `POST` | `/api/v1/exams/generate` | Generate new exam |
| `POST` | `/api/v1/exams/submit` | Submit exam answers |
| `GET` | `/api/v1/exams/review/:examID/:studentID` | Get exam review |
| `GET` | `/api/v1/exams/:studentID` | Get student's exam history |
| `GET` | `/api/v1/exams/:examId/:studentID` | Check exam status |

---

## Validation Schema (To Be Implemented)

### Generate Exam Schema
| Field | Validation Rules |
|-------|------------------|
| `courseId` | Required, must be positive integer |
| `studentId` | Required, must be positive integer |
| `mcqCount` | Optional, integer between 0-10 |
| `tfCount` | Optional, integer between 0-10 |

### Submit Answers Schema
| Field | Validation Rules |
|-------|------------------|
| `examID` | Required, must be positive integer |
| `studentID` | Required, must be positive integer |
| `answers` | Required, comma-separated string |

### Review/Status Schema
| Field | Location | Validation Rules |
|-------|----------|------------------|
| `examID` | params | Required, must be positive integer |
| `studentID` | params | Required, must be positive integer |

---


