# 🏥 Hospital Management Dashboard

A **full-stack hospital management system** built with **Next.js (TypeScript)** for the frontend and **Express + SQLite** for the backend.  
It includes CRUD functionality for patients, doctors, appointments, departments, and billing — plus analytics & reports visualization.

---

## 🚀 Features
✅ Manage Patients, Doctors, Appointments, and Billing  
✅ Add, Edit, and Delete entries dynamically  
✅ Department-wise patient and doctor tracking  
✅ Interactive charts for monthly revenue & department distribution  
✅ Fully responsive dashboard UI  
✅ Live connection to a local SQLite database  
✅ Smooth real-time UI updates  
✅ Simple local setup — no external server required  

---

## 🧩 Tech Stack
| Layer | Technology |
|--------|-------------|
| **Frontend** | Next.js (TypeScript), Tailwind CSS, Lucide Icons, Recharts |
| **Backend** | Node.js, Express.js, SQLite3 |
| **Database** | SQLite (`hospital.db`) |
| **API** | RESTful endpoints on `http://localhost:5000/api/...` |

---

## 📁 Folder Structure
```
hospital-dashboard/
│
├── backend/
│   ├── server.js             # Express + SQLite backend
│   ├── hospital.db           # Local database file (auto-created)
│   ├── package.json
│   └── ...
│
├── frontend/
│   ├── app/
│   │   ├── dashboard/
│   │   ├── patients/
│   │   ├── doctors/
│   │   ├── appointments/
│   │   ├── billing/
│   │   └── reports/
│   ├── components/
│   │   ├── Navbar.tsx
│   │   └── Sidebar.tsx
│   ├── lib/
│   │   └── api.ts            # API handler for backend requests
│   ├── package.json
│   └── ...
│
└── README.md
```

---

## ⚙️ Installation & Setup

### 🪶 Prerequisites
Make sure you have installed:
- [Node.js](https://nodejs.org/en/download/) (v18 or later)
- [npm](https://www.npmjs.com/) (comes with Node)
- [Git](https://git-scm.com/downloads)
- (Optional) [DB Browser for SQLite](https://sqlitebrowser.org/) — to inspect the `hospital.db` file visually

---

### 🧱 1️⃣ Clone the Repository
```bash
git clone https://github.com/yourusername/hospital-dashboard.git
cd hospital-dashboard
```

---

### 🩺 2️⃣ Backend Setup
Go to the backend folder:
```bash
cd backend
```

Install dependencies:
```bash
npm install
```

Run the backend server:
```bash
npm run dev
```

You should see:
```
✅ Database tables ensured.
✅ Default data loaded successfully.
🚀 Server running at http://localhost:5000
```

Your backend API is now running at **http://localhost:5000**

---

### 💻 3️⃣ Frontend Setup
Open a new terminal and navigate to the frontend:
```bash
cd ../frontend
```

Install dependencies:
```bash
npm install
```

Run the development server:
```bash
npm run dev
```

Once it compiles, open your browser at:
👉 **http://localhost:3000**

---

## 🧮 Default Dummy Data
The system automatically preloads:
- 6 Departments  
- 6 Doctors  
- 6 Patients  
- 6 Appointments  
- 6 Billing Records  

If you wish to manually add fresh dummy data, you can execute the SQL scripts inside **`/backend/init.sql`** or directly via DB Browser.

---

## 🧹 Resetting the Database
If you want a fresh start:
```bash
cd backend
del hospital.db        # Windows
# OR
rm hospital.db         # macOS / Linux
npm run dev
```
It will recreate the database with default demo data.

---

## 🧠 API Endpoints Summary
| Method | Endpoint | Description |
|--------|-----------|-------------|
| GET | `/api/patients` | Fetch all patients |
| POST | `/api/patients` | Add a new patient |
| PUT | `/api/patients/:id` | Update patient details |
| DELETE | `/api/patients/:id` | Delete a patient |
| GET | `/api/doctors` | Fetch all doctors |
| GET | `/api/appointments` | Fetch all appointments |
| GET | `/api/billing` | Fetch all bills and stats |
| GET | `/api/reports` | Generate reports data |
| GET | `/api/departments` | Fetch departments list |

---

## 📊 Dashboard Overview
| Section | Description |
|----------|--------------|
| **Dashboard** | Summary of total patients, doctors, appointments & departments |
| **Patients** | Full CRUD table for patient records |
| **Doctors** | CRUD for doctors with department linkage |
| **Appointments** | Patient-Doctor scheduling with editable status |
| **Billing** | Billing tracker with auto-calculated revenue stats |
| **Reports** | Interactive charts for revenue and department-wise distribution |

---

## 💡 Common Issues & Fixes
| Issue | Fix |
|--------|------|
| `Error: Database locked` | Close DB Browser before running server |
| `CORS error in frontend` | Ensure backend is running on port 5000 |
| Data not updating | Restart backend (`npm run dev`) to refresh SQLite writes |
| Slow server start | SQLite initializes only once — it’s normal at first run |

---

## 🧰 Tools Used
- **Nodemon** for backend hot reload  
- **Tailwind CSS** for frontend styling  
- **Lucide Icons** for minimal icons  
- **Recharts** for data visualization  

---

## 👨‍💻 Developer Notes
- Backend auto-creates `hospital.db` in `/backend`
- You can edit preloaded data in `server.js` under `initDB()`  
- Currency symbol in billing: replace `$` with `₹` in `/billing/page.tsx`

---

## 🧾 License
MIT License © 2025 – Hospital Management Dashboard  
You’re free to use, modify, and distribute this project for personal or educational purposes.
