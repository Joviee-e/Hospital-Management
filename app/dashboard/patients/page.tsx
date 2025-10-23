"use client"

import { useState, useEffect } from "react"
import { Plus, Edit2, Trash2, Search, Download, X } from "lucide-react"
import { fetchAPI } from "../../../lib/api"

interface Patient {
  id: string
  name: string
  age: number
  gender: string
  department: string
  admissionDate: string
  status: string
}

export default function PatientsPage() {
  const [patients, setPatients] = useState<Patient[]>([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState("")
  const [filterDept, setFilterDept] = useState("")
  const [showForm, setShowForm] = useState(false)
  const [editing, setEditing] = useState<Patient | null>(null)

  const [form, setForm] = useState({
    name: "",
    age: "",
    gender: "",
    department: "",
    admissionDate: "",
    status: "Active",
  })

  useEffect(() => {
    loadPatients()
  }, [])

  // ✅ Fetch patients from backend
  const loadPatients = async () => {
    try {
      setLoading(true)
      const data = await fetchAPI("/api/patients")
      setPatients(data)
    } catch (error) {
      console.error("Failed to load patients:", error)
    } finally {
      setLoading(false)
    }
  }

  // ✅ Add new patient
  const handleAddPatient = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      await fetchAPI("/api/patients", {
        method: "POST",
        body: JSON.stringify(form),
      })
      setShowForm(false)
      resetForm()
      loadPatients()
    } catch (err) {
      console.error("Failed to add patient:", err)
    }
  }

  // ✅ Edit existing patient
  const handleEditPatient = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!editing) return
    try {
      await fetchAPI(`/api/patients/${editing.id}`, {
        method: "PUT",
        body: JSON.stringify(form),
      })
      setEditing(null)
      setShowForm(false)
      resetForm()
      loadPatients()
    } catch (err) {
      console.error("Failed to update patient:", err)
    }
  }

  // ✅ Delete patient
  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure you want to delete this patient?")) return
    try {
      await fetchAPI(`/api/patients/${id}`, { method: "DELETE" })
      setPatients(patients.filter((p) => p.id !== id))
    } catch (error) {
      console.error("Failed to delete patient:", error)
    }
  }

  const handleExportCSV = () => {
    const csv = [
      ["ID", "Name", "Age", "Gender", "Department", "Admission Date", "Status"],
      ...filteredPatients.map((p) => [
        p.id,
        p.name,
        p.age,
        p.gender,
        p.department,
        p.admissionDate,
        p.status,
      ]),
    ]
      .map((row) => row.join(","))
      .join("\n")

    const blob = new Blob([csv], { type: "text/csv" })
    const url = window.URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = "patients.csv"
    a.click()
  }

  // ✅ Utility: reset form
  const resetForm = () => {
    setForm({
      name: "",
      age: "",
      gender: "",
      department: "",
      admissionDate: "",
      status: "Active",
    })
  }

  // ✅ When editing, populate form
  const startEdit = (patient: Patient) => {
    setEditing(patient)
    setForm({
      name: patient.name,
      age: String(patient.age),
      gender: patient.gender,
      department: patient.department,
      admissionDate: patient.admissionDate,
      status: patient.status,
    })
    setShowForm(true)
  }

  const filteredPatients = patients.filter(
    (p) =>
      (p.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        p.id.toLowerCase().includes(searchTerm.toLowerCase())) &&
      (!filterDept || p.department === filterDept)
  )

  return (
    <div className="p-6 md:p-8 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-3xl font-bold text-foreground">Patients</h1>
        <button
          onClick={() => {
            resetForm()
            setEditing(null)
            setShowForm(true)
          }}
          className="flex items-center gap-2 px-4 py-2 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-colors"
        >
          <Plus className="w-5 h-5" />
          Add Patient
        </button>
      </div>

      {/* Filters */}
      <div className="flex flex-col md:flex-row gap-4 mb-6">
        <div className="flex-1 relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <input
            type="text"
            placeholder="Search by name or ID..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2 border border-border rounded-lg bg-input text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/50"
          />
        </div>
        <select
          value={filterDept}
          onChange={(e) => setFilterDept(e.target.value)}
          className="px-4 py-2 border border-border rounded-lg bg-input text-foreground focus:outline-none focus:ring-2 focus:ring-primary/50"
        >
          <option value="">All Departments</option>
          <option value="Cardiology">Cardiology</option>
          <option value="Neurology">Neurology</option>
          <option value="Orthopedics">Orthopedics</option>
          <option value="Pediatrics">Pediatrics</option>
          <option value="Oncology">Oncology</option>
          <option value="General Medicine">General Medicine</option>
        </select>
        <button
          onClick={handleExportCSV}
          className="flex items-center gap-2 px-4 py-2 border border-border rounded-lg text-foreground hover:bg-muted transition-colors"
        >
          <Download className="w-4 h-4" />
          Export CSV
        </button>
      </div>

      {/* Table */}
      <div className="bg-card rounded-lg border border-border overflow-hidden">
        {loading ? (
          <div className="p-8 text-center text-muted-foreground">
            Loading patients...
          </div>
        ) : filteredPatients.length === 0 ? (
          <div className="p-8 text-center text-muted-foreground">
            No patients found
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-muted border-b border-border">
                <tr>
                  <th className="px-6 py-3 text-left text-sm font-semibold text-foreground">ID</th>
                  <th className="px-6 py-3 text-left text-sm font-semibold text-foreground">Name</th>
                  <th className="px-6 py-3 text-left text-sm font-semibold text-foreground">Age</th>
                  <th className="px-6 py-3 text-left text-sm font-semibold text-foreground">Gender</th>
                  <th className="px-6 py-3 text-left text-sm font-semibold text-foreground">Department</th>
                  <th className="px-6 py-3 text-left text-sm font-semibold text-foreground">Admission Date</th>
                  <th className="px-6 py-3 text-left text-sm font-semibold text-foreground">Status</th>
                  <th className="px-6 py-3 text-left text-sm font-semibold text-foreground">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredPatients.map((patient) => (
                  <tr key={patient.id} className="border-b border-border hover:bg-muted/50 transition-colors">
                    <td className="px-6 py-4 text-sm text-foreground">{patient.id}</td>
                    <td className="px-6 py-4 text-sm font-medium text-foreground">{patient.name}</td>
                    <td className="px-6 py-4 text-sm text-foreground">{patient.age}</td>
                    <td className="px-6 py-4 text-sm text-foreground">{patient.gender}</td>
                    <td className="px-6 py-4 text-sm text-foreground">{patient.department}</td>
                    <td className="px-6 py-4 text-sm text-foreground">{patient.admissionDate}</td>
                    <td className="px-6 py-4 text-sm">
                      <span
                        className={`px-3 py-1 rounded-full text-xs font-medium ${
                          patient.status === "Active"
                            ? "bg-green-100 text-green-700"
                            : "bg-gray-200 text-gray-700"
                        }`}
                      >
                        {patient.status}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-sm flex gap-2">
                      <button
                        onClick={() => startEdit(patient)}
                        className="p-2 hover:bg-muted rounded-lg transition-colors text-foreground"
                      >
                        <Edit2 className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleDelete(patient.id)}
                        className="p-2 hover:bg-destructive/10 rounded-lg transition-colors text-destructive"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* ✅ Add/Edit Patient Modal */}
      {showForm && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
          <div className="bg-white p-6 rounded-xl w-full max-w-md shadow-lg relative">
            <button
              onClick={() => {
                setShowForm(false)
                setEditing(null)
              }}
              className="absolute top-3 right-3 text-gray-500 hover:text-gray-800"
            >
              <X className="w-5 h-5" />
            </button>
            <h2 className="text-xl font-bold mb-4">
              {editing ? "Edit Patient" : "Add Patient"}
            </h2>
            <form
              onSubmit={editing ? handleEditPatient : handleAddPatient}
              className="space-y-3"
            >
              <input
                required
                placeholder="Name"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className="w-full border p-2 rounded"
              />
              <input
                required
                type="number"
                placeholder="Age"
                value={form.age}
                onChange={(e) => setForm({ ...form, age: e.target.value })}
                className="w-full border p-2 rounded"
              />
              <select
                required
                value={form.gender}
                onChange={(e) => setForm({ ...form, gender: e.target.value })}
                className="w-full border p-2 rounded"
              >
                <option value="">Select Gender</option>
                <option>Male</option>
                <option>Female</option>
                <option>Other</option>
              </select>
              {/* ✅ Department Dropdown */}
              <select
                required
                value={form.department}
                onChange={(e) => setForm({ ...form, department: e.target.value })}
                className="w-full border p-2 rounded"
              >
                <option value="">Select Department</option>
                <option>Cardiology</option>
                <option>Neurology</option>
                <option>Orthopedics</option>
                <option>Pediatrics</option>
                <option>Oncology</option>
                <option>General Medicine</option>
              </select>
              <input
                required
                type="date"
                value={form.admissionDate}
                onChange={(e) => setForm({ ...form, admissionDate: e.target.value })}
                className="w-full border p-2 rounded"
              />
              <select
                value={form.status}
                onChange={(e) => setForm({ ...form, status: e.target.value })}
                className="w-full border p-2 rounded"
              >
                <option>Active</option>
                <option>Discharged</option>
              </select>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => {
                    setShowForm(false)
                    setEditing(null)
                  }}
                  className="px-4 py-2 border rounded-lg"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-blue-600 text-white rounded-lg"
                >
                  {editing ? "Save Changes" : "Add"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
