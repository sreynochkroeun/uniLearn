# uniLearn - Learning Management System (LMS)

A modern, full-stack Learning Management System inspired by Coursera, built for university course administration and enhanced with an AI course assistant.

## Tech Stack
* **Frontend:** React 19, Vite, Tailwind CSS v4, Lucide Icons, Axios, React Router v7
* **Backend:** Java 21, Spring Boot 3.3.5, Spring Security, JWT (io.jsonwebtoken 0.12.6)
* **Database:** MongoDB Atlas / Local MongoDB
* **File Storage:** Local disk storage (`/uploads/materials`, `/uploads/submissions`)
* **AI:** Google Gemini API integration

## Project Structure
```text
uniLearn/
├── backend/
│   ├── uploads/
│   │   ├── materials/        # Uploaded course slides, PDFs
│   │   └── submissions/      # Student assignment files
│   ├── src/main/java/com/unilearn/
│   │   ├── config/           # Security, WebMvc, CORS
│   │   ├── controller/       # REST API Endpoints
│   │   ├── dto/              # Request / Response wrappers (ApiResponse)
│   │   ├── exception/        # GlobalExceptionHandler & custom exceptions
│   │   ├── model/            # MongoDB documents (User, Course, etc.)
│   │   ├── repository/       # Spring Data Mongo repositories
│   │   ├── security/         # JWT filters, UserDetails
│   │   └── service/          # Business logic & FileStorageService
│   └── pom.xml
└── frontend/
    ├── src/
    │   ├── api/              # Axios client with JWT interceptor
    │   ├── components/       # Coursera-inspired Navbar, Sidebar, ProtectedRoute
    │   ├── context/          # AuthContext (login, register, role checks)
    │   ├── layouts/          # MainLayout
    │   └── pages/            # Home, Auth, Student, Teacher, Admin
    └── package.json
```

## Running the Project

### Backend
Requires Java 21 & Maven:
```bash
cd backend
mvn spring-boot:run
```
Backend runs at `http://localhost:8080`.

### Frontend
Requires Node.js:
```bash
cd frontend
npm install
npm run dev
```
Frontend runs at `http://localhost:5173`.
