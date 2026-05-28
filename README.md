# TaskFlow — Modern Kanban Task Manager

<div align="center">

### A premium, full-stack task management application built with the MERN stack.
Manage your daily workflows across **Todo**, **In Progress**, and **Done** stages with interactive drag-and-drop.

[![Live Demo](https://img.shields.io/badge/Live%20Demo-Visit%20App-6366f1?style=for-the-badge)](https://task-manager-app-swart-seven.vercel.app/)
[![Backend API](https://img.shields.io/badge/Backend%20API-Render-10b981?style=for-the-badge)](https://your-backend.onrender.com)
[![License: MIT](https://img.shields.io/badge/License-MIT-amber500?style=for-the-badge)](LICENSE)

</div>

---

## 📸 Application Screenshots

### Kanban Dashboard
![Kanban Dashboard Mockup](./docs/dashboard_mockup.png)

### User Authentication
![Login Screen Mockup](./docs/login_mockup.png)

### Create & Edit Task Modal
![Create Task Modal Mockup](./docs/modal_mockup.png)

> **Note:** The screenshots above are high-fidelity mockups of the application's interface. To use your own screenshots, replace the files in the `docs/` folder.

---

## ✨ Features Checklist

- [x] **Secure JWT Authentication**: Sign up and login with credentials securely encrypted via bcryptjs.
- [x] **Kanban Board Layout**: Tasks are grouped dynamically into three columns: *Todo*, *In Progress*, and *Done*.
- [x] **Interactive Drag & Drop**: Drag cards smoothly between columns to change stages instantly using `@hello-pangea/dnd`.
- [x] **Task CRUD Operations**: Full capability to create, read, edit, and delete tasks.
- [x] **Task Deadline Alerts**: Assign due dates; cards dynamically show status badges (*Overdue*, *Due Today*, *Due Tomorrow*, or *Due [Date]*).
- [x] **Live Progress Indicator**: Live percentage progress bar showing the ratio of completed tasks to total tasks.
- [x] **Skeleton Loading State**: Pulsing skeleton cards show up during API fetches to prevent content shifting.
- [x] **Toast Notifications**: Toast notifications provide instant confirmation for user actions (create, delete, edit, login).
- [x] **Fully Responsive Grid**: Layout shifts smoothly to fit iPhone, tablet, and ultra-wide monitor viewports.
- [x] **Isolated User State**: Users can only see, edit, or delete tasks created by their own account.

---

## 🛠 Tech Stack

### Frontend Architecture
- **Core Library**: React 18
- **Build Tool**: Vite (for near-instantaneous hot module replacement)
- **Styling**: Tailwind CSS v3 (custom dark-mode color scheme, custom glassmorphism utilities)
- **Router**: React Router DOM v6 (handling public, protected, and wild-card redirect routes)
- **State Management**: React Context API (user state propagation and localStorage sync)
- **Drag-and-Drop**: `@hello-pangea/dnd` (accessible and bug-free replacement for react-beautiful-dnd)
- **API Client**: Axios (configured with an interceptor to auto-inject the JWT Bearer token)

### Backend Services
- **Runtime**: Node.js
- **Framework**: Express.js (handling API routes, CORS headers, JSON parser, and central error middleware)
- **Database**: MongoDB Atlas (Cloud NoSQL database)
- **Object Modeling**: Mongoose (strict schema-based validation)
- **Cryptography**: `bcryptjs` (for password salting and hashing) & `jsonwebtoken` (JWT token generation/verification)

---

## 📐 System Architecture

The project is structured under a clean separation of concerns model:

```mermaid
graph TD
    User([User Browser]) <--> |HTTP / JSON / JWT| Frontend[React SPA]
    Frontend <--> |Axios HTTP Client| API[Express API Gateway]
    API <--> |Mongoose ODM| DB[(MongoDB Atlas Cloud)]
    
    subgraph Frontend Architecture
        Router[React Router v6]
        Context[Auth Context]
        Dashboard[Kanban Dashboard]
        DND[@hello-pangea/dnd]
    end
    
    subgraph Express API Architecture
        AuthMW[JWT Auth Middleware]
        AuthCtrl[Auth Controller]
        TaskCtrl[Task Controller]
    end
```

---

## 📁 Directory Structure

```
task-manager-app/
├── frontend/
│   ├── public/             # Static web assets
│   ├── vercel.json         # SPA router routing rule for Vercel
│   └── src/
│       ├── components/     # Reusable UI (Navbar, Column, TaskCard, TaskForm, Loader, SkeletonCard)
│       ├── pages/          # Layout views (Login, Register, Dashboard)
│       ├── context/        # AuthState and persistence
│       ├── services/       # Axios API layer and interceptors
│       ├── routes/         # ProtectedRoute routing gate
│       ├── App.jsx         # App router config & toast provider
│       └── index.css       # Tailwind directives & design tokens
│
└── backend/
    ├── config/             # DB configuration (Mongoose connection)
    ├── controllers/        # Route handler functions
    ├── middleware/         # Custom Express middlewares (Auth gateway)
    ├── models/             # Database schemas (User, Task)
    ├── routes/             # API routes definition
    ├── vercel.json         # Serverless routing config for Vercel
    └── server.js           # Server starter file
```

---

## ⚙️ Local Installation & Setup

### Prerequisites
- Node.js v18 or higher installed on your computer.
- A MongoDB Atlas database connection string.

### 1. Clone the project
```bash
git clone https://github.com/yourusername/task-manager-app.git
cd task-manager-app
```

### 2. Configure Backend
```bash
cd backend
npm install
```

Create a `.env` file in the `backend/` directory:
```env
PORT=5000
MONGO_URI=mongodb+srv://<username>:<password>@cluster0.qayrfqb.mongodb.net/taskflow_db?retryWrites=true&w=majority
JWT_SECRET=super_secure_development_jwt_secret_key_12345
FRONTEND_URL=http://localhost:3000
```

Start the backend server in development mode:
```bash
npm run dev        # starts API server on http://localhost:5000
```

### 3. Configure Frontend
```bash
cd ../frontend
npm install
```

Create a `.env` file in the `frontend/` directory:
```env
VITE_API_URL=http://localhost:5000
```

Start the frontend Vite dev server:
```bash
npm run dev        # starts website on http://localhost:3000
```

Open **http://localhost:3000** in your browser.

---

## 🌍 Environment Configurations

### Backend Settings
| Key | Type | Description |
|---|---|---|
| `PORT` | Number | Port on which the express server runs (default: `5000`) |
| `MONGO_URI` | String | Connection string to the MongoDB Atlas cluster |
| `JWT_SECRET` | String | Signature token key for signing client tokens |
| `FRONTEND_URL` | String | Allowed URL for CORS origin checking |

### Frontend Settings
| Key | Type | Description |
|---|---|---|
| `VITE_API_URL` | String | The base URL endpoint pointing to the running backend API |

---

## 📡 REST API Reference

All task routes require a valid JWT token passed in the `Authorization` header as a Bearer token: `Authorization: Bearer <token>`.

| Route | Type | Auth | Description |
|---|---|---|---|
| `POST /api/auth/register` | Public | None | Create a new user profile. Returns JWT token and user info. |
| `POST /api/auth/login` | Public | None | Authenticate credentials. Returns JWT token and user info. |
| `GET /api/tasks` | Protected | JWT | Retrieve all tasks associated with the logged-in user. |
| `POST /api/tasks` | Protected | JWT | Add a new task to the user's board. |
| `PUT /api/tasks/:id` | Protected | JWT | Modify details of an existing task (title, description, stage, due date). |
| `DELETE /api/tasks/:id` | Protected | JWT | Remove a task permanently from the database. |

---

## 🧠 Design Tradeoffs & Assumptions

> [!IMPORTANT]
> **Core Focus**: Focused on delivering a polished and fully functional task management experience with clean UI/UX, responsive design, and drag-and-drop interactions instead of implementing enterprise-scale architecture or advanced collaboration features.

### Technical Assumptions
1. **Isolated Boards**: The app behaves as a personal workspace. Users can only manage tasks they created, with no team sharing capability implemented for this version.
2. **JWT Lifecycle**: Auth tokens expire in 30 days to ease testing. In enterprise environments, short-lived tokens and refresh tokens would be utilized.
3. **Database Selection**: MongoDB Atlas was chosen for its rapid schema development flexibility, enabling easy additions like `dueDate` without complex table migrations.

### Tradeoffs Decisions

| Design Choice | Chosen Technology | Tradeoff Rationale |
|---|---|---|
| **State Propagation** | Context API | Avoids the overhead of Redux Toolkit. Since state is limited to Auth status and local tasks list, React Context keeps the bundle lightweight and code simpler. |
| **Drag & Drop library** | `@hello-pangea/dnd` | Replaces the abandoned `react-beautiful-dnd`. Offers a simpler, fully accessible, and robust API compared to `dnd-kit`, satisfying requirement speed. |
| **Authentication Flow** | Bearer JWT | Tokens are saved to local state and localStorage. Placing tokens in HttpOnly cookies would shield against XSS, but requires specific domain setup that complicates deployment. |
| **Board View Structure** | Dark Mode Only | Eliminates writing multiple color selectors and themes. Allows for a polished, premium aesthetic right away. |
| **Task Reordering** | Cross-Column Drag Only | Within-column sorting changes state locally but is not persisted to the DB to simplify database traffic. A stage change immediately updates Mongoose model status. |

---

## 🚀 Deployed URL & Steps

### Frontend Deployment (Vercel)
1. Set the Root Directory parameter of your Vercel deployment to `frontend`.
2. Insert your environment variable: `VITE_API_URL=<YOUR_RENDER_BACKEND_URL>`.
3. Set the framework option to `Vite`.
4. Deploy! Single-page navigation refreshes are automatically managed by the included `vercel.json` file.

### Backend Deployment (Render)
1. Set the Root Directory parameter of your Render Web Service to `backend`.
2. Define build command: `npm install` and start command: `npm start`.
3. Fill out environment variables: `MONGO_URI`, `JWT_SECRET`, and `FRONTEND_URL` (your frontend Vercel URL).
4. Save and build the project.

---

## 👤 Author

**[Your Name]**  
- GitHub: [@yourusername](https://github.com/yourusername)  
- LinkedIn: [Your Profile](https://linkedin.com/in/yourprofile)  

---

## 📄 License
This project is licensed under the MIT License - see the LICENSE file for details.
