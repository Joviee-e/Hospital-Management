// -------------------------------
// 🏥 HOSPITAL DASHBOARD BACKEND (FULL CRUD + DEFAULT DATA + FIXED BILLING + ROOT API)
// -------------------------------

import express from "express";
import cors from "cors";
import sqlite3 from "sqlite3";
import { open } from "sqlite";

const app = express();
app.use(cors());
app.use(express.json());

let db;

// ✅ Initialize Database
async function initDB() {
  db = await open({
    filename: "./hospital.db",
    driver: sqlite3.Database,
  });

  await db.exec(`
    CREATE TABLE IF NOT EXISTS patients (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT,
      age INTEGER,
      gender TEXT,
      department TEXT,
      admissionDate TEXT,
      status TEXT
    );

    CREATE TABLE IF NOT EXISTS doctors (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT,
      specialty TEXT,
      department TEXT,
      contact TEXT,
      status TEXT
    );

    CREATE TABLE IF NOT EXISTS departments (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT UNIQUE,
      head TEXT
    );

    CREATE TABLE IF NOT EXISTS appointments (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      patientId INTEGER,
      doctorId INTEGER,
      date TEXT,
      time TEXT,
      status TEXT,
      FOREIGN KEY (patientId) REFERENCES patients(id),
      FOREIGN KEY (doctorId) REFERENCES doctors(id)
    );

    CREATE TABLE IF NOT EXISTS billing (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      patientName TEXT,
      amount REAL,
      status TEXT,
      date TEXT
    );
  `);

  console.log("✅ Database tables ensured.");

  // ✅ Preload Default Departments
  const defaultDepartments = [
    { name: "Cardiology", head: "Dr. Arjun Mehta" },
    { name: "Neurology", head: "Dr. Priya Nair" },
    { name: "Orthopedics", head: "Dr. Karan Singh" },
    { name: "Pediatrics", head: "Dr. Ananya Sharma" },
    { name: "Radiology", head: "Dr. Suresh Iyer" },
    { name: "General Medicine", head: "Dr. Neha Patel" },
  ];

  for (const dept of defaultDepartments) {
    const exists = await db.get(`SELECT * FROM departments WHERE name = ?`, dept.name);
    if (!exists) {
      await db.run(`INSERT INTO departments (name, head) VALUES (?, ?)`, [dept.name, dept.head]);
    }
  }

  // ✅ Preload Default Doctors
  const defaultDoctors = [
    { name: "Dr. Rohan Kapoor", specialty: "Cardiologist", department: "Cardiology", contact: "rohan@hospital.com", status: "Active" },
    { name: "Dr. Sneha Menon", specialty: "Neurologist", department: "Neurology", contact: "sneha@hospital.com", status: "Active" },
    { name: "Dr. Aditya Rao", specialty: "Orthopedic Surgeon", department: "Orthopedics", contact: "aditya@hospital.com", status: "Active" },
  ];

  for (const doc of defaultDoctors) {
    const exists = await db.get(`SELECT * FROM doctors WHERE name = ?`, doc.name);
    if (!exists) {
      await db.run(
        `INSERT INTO doctors (name, specialty, department, contact, status)
         VALUES (?, ?, ?, ?, ?)`,
        [doc.name, doc.specialty, doc.department, doc.contact, doc.status]
      );
    }
  }

  // ✅ Preload Default Patients
  const defaultPatients = [
    { name: "Rahul Sharma", age: 34, gender: "Male", department: "Cardiology", admissionDate: "2025-10-20", status: "Active" },
    { name: "Priya Verma", age: 28, gender: "Female", department: "Neurology", admissionDate: "2025-10-21", status: "Active" },
  ];

  for (const patient of defaultPatients) {
    const exists = await db.get(`SELECT * FROM patients WHERE name = ?`, patient.name);
    if (!exists) {
      await db.run(
        `INSERT INTO patients (name, age, gender, department, admissionDate, status)
         VALUES (?, ?, ?, ?, ?, ?)`,
        [patient.name, patient.age, patient.gender, patient.department, patient.admissionDate, patient.status]
      );
    }
  }

  console.log("✅ Default data loaded successfully.");
}

// ============================================================
// 🌐 BASE ROUTE
// ============================================================

app.get("/", (req, res) => {
  res.send("✅ Hospital Management Backend is Running Successfully!");
});

// ============================================================
// 🧍‍♂️ PATIENT ROUTES
// ============================================================

app.get("/api/patients", async (req, res) => {
  const rows = await db.all("SELECT * FROM patients");
  res.json(rows);
});

app.post("/api/patients", async (req, res) => {
  const { name, age, gender, department, admissionDate, status } = req.body;
  const result = await db.run(
    `INSERT INTO patients (name, age, gender, department, admissionDate, status)
     VALUES (?, ?, ?, ?, ?, ?)`,
    [name, age, gender, department, admissionDate, status]
  );
  res.json({ id: result.lastID });
});

app.put("/api/patients/:id", async (req, res) => {
  const { id } = req.params;
  const { name, age, gender, department, admissionDate, status } = req.body;
  const result = await db.run(
    `UPDATE patients SET name=?, age=?, gender=?, department=?, admissionDate=?, status=? WHERE id=?`,
    [name, age, gender, department, admissionDate, status, id]
  );
  res.json({ updated: result.changes });
});

app.delete("/api/patients/:id", async (req, res) => {
  const { id } = req.params;
  const result = await db.run(`DELETE FROM patients WHERE id=?`, id);
  res.json({ deleted: result.changes });
});

// ============================================================
// 👨‍⚕️ DOCTOR ROUTES
// ============================================================

app.get("/api/doctors", async (req, res) => {
  const rows = await db.all("SELECT * FROM doctors");
  res.json(rows);
});

app.post("/api/doctors", async (req, res) => {
  const { name, specialty, department, contact, status } = req.body;
  const result = await db.run(
    `INSERT INTO doctors (name, specialty, department, contact, status)
     VALUES (?, ?, ?, ?, ?)`,
    [name, specialty, department, contact, status]
  );
  res.json({ id: result.lastID });
});

app.put("/api/doctors/:id", async (req, res) => {
  const { id } = req.params;
  const { name, specialty, department, contact, status } = req.body;
  const result = await db.run(
    `UPDATE doctors SET name=?, specialty=?, department=?, contact=?, status=? WHERE id=?`,
    [name, specialty, department, contact, status, id]
  );
  res.json({ updated: result.changes });
});

app.delete("/api/doctors/:id", async (req, res) => {
  const { id } = req.params;
  const result = await db.run(`DELETE FROM doctors WHERE id=?`, id);
  res.json({ deleted: result.changes });
});

// ============================================================
// 🏢 DEPARTMENT ROUTES
// ============================================================

app.get("/api/departments", async (req, res) => {
  const rows = await db.all(`
    SELECT 
      d.id,
      d.name,
      d.head,
      (SELECT COUNT(*) FROM doctors WHERE department = d.name) AS totalDoctors,
      (SELECT COUNT(*) FROM patients WHERE department = d.name) AS totalPatients
    FROM departments d;
  `);
  res.json(rows);
});

// ============================================================
// 📅 APPOINTMENT ROUTES (FULL CRUD + SAFE UPDATE)
// ============================================================

// ✅ Get all appointments (JOIN for names)
app.get("/api/appointments", async (req, res) => {
  try {
    const rows = await db.all(`
      SELECT 
        a.id,
        a.patientId,
        a.doctorId,
        p.name AS patientName,
        d.name AS doctorName,
        a.date,
        a.time,
        a.status
      FROM appointments a
      LEFT JOIN patients p ON a.patientId = p.id
      LEFT JOIN doctors d ON a.doctorId = d.id
      ORDER BY a.id DESC
    `);
    res.json(rows);
  } catch (err) {
    console.error("Error fetching appointments:", err);
    res.status(500).json({ error: "Failed to fetch appointments" });
  }
});

// ✅ Add new appointment
app.post("/api/appointments", async (req, res) => {
  const { patientId, doctorId, date, time, status } = req.body;
  if (!patientId || !doctorId || !date || !time) {
    return res.status(400).json({ error: "All fields are required" });
  }

  try {
    const result = await db.run(
      `INSERT INTO appointments (patientId, doctorId, date, time, status)
       VALUES (?, ?, ?, ?, ?)`,
      [patientId, doctorId, date, time, status]
    );
    res.json({ id: result.lastID, message: "Appointment added successfully" });
  } catch (err) {
    console.error("Error adding appointment:", err);
    res.status(500).json({ error: "Failed to add appointment" });
  }
});

// ✅ Update appointment safely (partial updates allowed)
app.put("/api/appointments/:id", async (req, res) => {
  const { id } = req.params;
  const { patientId, doctorId, date, time, status } = req.body;

  try {
    const existing = await db.get("SELECT * FROM appointments WHERE id = ?", id);
    if (!existing) return res.status(404).json({ error: "Appointment not found" });

    const updated = {
      patientId: patientId ?? existing.patientId,
      doctorId: doctorId ?? existing.doctorId,
      date: date ?? existing.date,
      time: time ?? existing.time,
      status: status ?? existing.status,
    };

    await db.run(
      `UPDATE appointments SET patientId=?, doctorId=?, date=?, time=?, status=? WHERE id=?`,
      [updated.patientId, updated.doctorId, updated.date, updated.time, updated.status, id]
    );

    res.json({ message: "Appointment updated successfully" });
  } catch (err) {
    console.error("Error updating appointment:", err);
    res.status(500).json({ error: "Failed to update appointment" });
  }
});

// ✅ Delete appointment
app.delete("/api/appointments/:id", async (req, res) => {
  try {
    const { id } = req.params;
    const result = await db.run("DELETE FROM appointments WHERE id=?", id);
    res.json({ deleted: result.changes });
  } catch (err) {
    console.error("Error deleting appointment:", err);
    res.status(500).json({ error: "Failed to delete appointment" });
  }
});


// ============================================================
// 📊 ADVANCED REPORTS ROUTE
// ============================================================

app.get("/api/reports", async (req, res) => {
  try {
    // -----------------------------
    // 1️⃣ Monthly Revenue (from appointments)
    // -----------------------------
    const monthlyRevenue = await db.all(`
      SELECT 
        strftime('%m', date) AS month,
        COUNT(*) * 4000 + (COUNT(*) * 500) AS revenue
      FROM appointments
      WHERE date IS NOT NULL
      GROUP BY month
      ORDER BY month ASC
    `);
    const monthsMap = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
    const formattedRevenue = monthlyRevenue.map((r) => ({
      month: monthsMap[parseInt(r.month) - 1] || "Unknown",
      revenue: r.revenue,
    }));

    // -----------------------------
    // 2️⃣ Patient Distribution by Department
    // -----------------------------
    const deptDistribution = await db.all(`
      SELECT department AS name, COUNT(*) AS value
      FROM patients
      GROUP BY department
    `);

    // -----------------------------
    // 3️⃣ Doctor Performance — total appointments per doctor
    // -----------------------------
    const doctorPerformance = await db.all(`
      SELECT d.name AS doctorName, COUNT(a.id) AS totalAppointments
      FROM doctors d
      LEFT JOIN appointments a ON a.doctorId = d.id
      GROUP BY d.id
    `);

    // -----------------------------
    // 4️⃣ Daily Appointment Trend (last 14 days)
    // -----------------------------
    const dailyAppointments = await db.all(`
      SELECT date, COUNT(*) AS total
      FROM appointments
      WHERE date IS NOT NULL
      GROUP BY date
      ORDER BY date DESC
      LIMIT 14
    `);
    const formattedDaily = dailyAppointments.map((r) => ({
      date: r.date,
      total: r.total,
    })).reverse();

    // -----------------------------
    // 5️⃣ Department Ratio: doctors vs patients
    // -----------------------------
    const deptRatio = await db.all(`
      SELECT 
        d.name AS department,
        (SELECT COUNT(*) FROM doctors WHERE department = d.name) AS doctors,
        (SELECT COUNT(*) FROM patients WHERE department = d.name) AS patients
      FROM departments d
    `);

    // -----------------------------
    // 6️⃣ Billing Summary (overall)
    // -----------------------------
    const bills = await db.all("SELECT * FROM billing");
    const billingStats = {
      totalBills: bills.length,
      totalRevenue: bills.reduce((sum, b) => sum + (b.amount || 0), 0),
      paid: bills.filter((b) => b.status === "Paid").length,
      pending: bills.filter((b) => b.status === "Pending").length,
    };

    // -----------------------------
    // 7️⃣ Insights — small facts
    // -----------------------------
    const topDoctor = doctorPerformance.reduce(
      (prev, cur) => (cur.totalAppointments > prev.totalAppointments ? cur : prev),
      { doctorName: "N/A", totalAppointments: 0 }
    );

    const topDept = deptDistribution.reduce(
      (prev, cur) => (cur.value > prev.value ? cur : prev),
      { name: "N/A", value: 0 }
    );

    res.json({
      monthlyRevenue: formattedRevenue,
      departmentDistribution: deptDistribution,
      doctorPerformance,
      dailyAppointments: formattedDaily,
      deptRatio,
      billingStats,
      topDoctor,
      topDept,
    });
  } catch (error) {
    console.error("❌ Error generating reports:", error);
    res.status(500).json({ error: "Failed to generate reports" });
  }
});


// ============================================================
// 💰 BILLING ROUTES (FIXED)
// ============================================================

app.get("/api/billing", async (req, res) => {
  try {
    const bills = await db.all("SELECT * FROM billing");
    const stats = {
      totalRevenue: bills.reduce((sum, b) => sum + b.amount, 0),
      paidAmount: bills.filter(b => b.status === "Paid").reduce((s, b) => s + b.amount, 0),
      pendingAmount: bills.filter(b => b.status === "Pending").reduce((s, b) => s + b.amount, 0),
    };
    res.json({ bills, stats });
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch billing data" });
  }
});

app.post("/api/billing", async (req, res) => {
  const { patientName, amount, status, date } = req.body;
  if (!patientName || !amount || !status || !date) {
    return res.status(400).json({ error: "All fields are required" });
  }
  const result = await db.run(
    `INSERT INTO billing (patientName, amount, status, date) VALUES (?, ?, ?, ?)`,
    [patientName, amount, status, date]
  );
  res.json({ id: result.lastID, message: "Bill added successfully." });
});

app.put("/api/billing/:id", async (req, res) => {
  const { id } = req.params;
  const { patientName, amount, status } = req.body;
  const result = await db.run(
    `UPDATE billing SET patientName=?, amount=?, status=? WHERE id=?`,
    [patientName, amount, status, id]
  );
  res.json({ updated: result.changes });
});

app.delete("/api/billing/:id", async (req, res) => {
  const { id } = req.params;
  const result = await db.run("DELETE FROM billing WHERE id=?", id);
  res.json({ deleted: result.changes });
});

// ============================================================
// 🧾 DASHBOARD OVERVIEW ROUTE
// ============================================================
app.get("/api/dashboard", async (req, res) => {
  try {
    const totalPatients = await db.get("SELECT COUNT(*) AS count FROM patients");
    const activeDoctors = await db.get("SELECT COUNT(*) AS count FROM doctors WHERE status='Active'");
    const totalAppointments = await db.get("SELECT COUNT(*) AS count FROM appointments");
    const totalDepartments = await db.get("SELECT COUNT(*) AS count FROM departments");

    const billing = await db.all("SELECT * FROM billing");
    const totalRevenue = billing.reduce((sum, b) => sum + (b.amount || 0), 0);

    // Last 3 added patients
    const recentPatients = await db.all(`
      SELECT name, department, admissionDate 
      FROM patients 
      ORDER BY id DESC 
      LIMIT 3
    `);

    // Last 3 appointments
    const recentAppointments = await db.all(`
      SELECT a.date, a.time, p.name AS patientName, d.name AS doctorName
      FROM appointments a
      LEFT JOIN patients p ON a.patientId = p.id
      LEFT JOIN doctors d ON a.doctorId = d.id
      ORDER BY a.id DESC 
      LIMIT 3
    `);

    res.json({
      stats: {
        patients: totalPatients.count,
        doctors: activeDoctors.count,
        appointments: totalAppointments.count,
        departments: totalDepartments.count,
        revenue: totalRevenue,
      },
      recentPatients,
      recentAppointments,
    });
  } catch (error) {
    console.error("Error fetching dashboard overview:", error);
    res.status(500).json({ error: "Failed to fetch dashboard data" });
  }
});

// ============================================================
// 🔍 GLOBAL SEARCH ROUTE
// ============================================================
app.get("/api/search", async (req, res) => {
  const q = req.query.q?.toLowerCase() || "";
  if (!q) return res.json({ patients: [], doctors: [], appointments: [] });

  try {
    const patients = await db.all(`SELECT id, name, department FROM patients WHERE LOWER(name) LIKE ?`, [`%${q}%`]);
    const doctors = await db.all(`SELECT id, name, specialty FROM doctors WHERE LOWER(name) LIKE ?`, [`%${q}%`]);
    const appointments = await db.all(`
      SELECT a.id, p.name AS patientName, d.name AS doctorName, a.date
      FROM appointments a
      LEFT JOIN patients p ON a.patientId = p.id
      LEFT JOIN doctors d ON a.doctorId = d.id
      WHERE LOWER(p.name) LIKE ? OR LOWER(d.name) LIKE ?
    `, [`%${q}%`, `%${q}%`]);

    res.json({ patients, doctors, appointments });
  } catch (error) {
    console.error("Search error:", error);
    res.status(500).json({ error: "Search failed" });
  }
});


// ============================================================
// 🚀 START SERVER
// ============================================================

const PORT = 5000;
app.listen(PORT, async () => {
  await initDB();
  console.log(`🚀 Server running at http://localhost:${PORT}`);
});
