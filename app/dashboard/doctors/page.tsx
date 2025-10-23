"use client"

import { useState, useEffect } from "react"
import { Plus, Edit2, Trash2, X } from "lucide-react"

interface Doctor {
  id: number
  name: string
  specialty: string
  department: string
  contact: string
  status: string
}

interface Department {
  id: number
  name: string
  head: string
  totalDoctors: number
  totalPatients: number
}

export default function DoctorsPage() {
  const [doctors, setDoctors] = useState<Doctor[]>([])
  const [departments, setDepartments] = useState<Department[]>([])
  const [loading, setLoading] = useState(true)
  const [showModal, setShowModal] = useState(false)
  const [editing, setEditing] = useState<Doctor | null>(null)
  const [form, setForm] = useState({
    name: "",
    specialty: "",
    department: "",
    contact: "",
    status: "Active",
  })

  const API_URL = "http://localhost:5000/api/doctors"

  // 🧠 Load doctors + departments
  useEffect(() => {
    loadDoctors()
    loadDepartments()
  }, [])

  const loadDoctors = async () => {
    try {
      const res = await fetch(API_URL)
      const data = await res.json()
      setDoctors(data || [])
    } catch (err) {
      console.error("Failed to fetch doctors:", err)
    } finally {
      setLoading(false)
    }
  }

  const loadDepartments = async () => {
    try {
      const res = await fetch("http://localhost:5000/api/departments")
      const data = await res.json()
      setDepartments(data || [])
    } catch (err) {
      console.error("Failed to load departments:", err)
    }
  }

  // 🧩 Add or Edit doctor
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    const method = editing ? "PUT" : "POST"
    const url = editing ? `${API_URL}/${editing.id}` : API_URL

    try {
      await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      })
      setForm({ name: "", specialty: "", department: "", contact: "", status: "Active" })
      setEditing(null)
      setShowModal(false)
      loadDoctors()
    } catch (err) {
      console.error("Error saving doctor:", err)
    }
  }

  // 🗑 Delete doctor
  const handleDelete = async (id: number) => {
    if (!confirm("Are you sure you want to delete this doctor?")) return
    try {
      await fetch(`${API_URL}/${id}`, { method: "DELETE" })
      loadDoctors()
    } catch (err) {
      console.error("Error deleting doctor:", err)
    }
  }

  const openAdd = () => {
    setEditing(null)
    setForm({ name: "", specialty: "", department: "", contact: "", status: "Active" })
    setShowModal(true)
  }

  const openEdit = (doctor: Doctor) => {
    setEditing(doctor)
    setForm(doctor)
    setShowModal(true)
  }

  return (
    <div className="p-6 md:p-8 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-3xl font-bold text-foreground">Doctors</h1>
        <button
          onClick={openAdd}
          className="flex items-center gap-2 px-4 py-2 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-colors"
        >
          <Plus className="w-5 h-5" />
          Add Doctor
        </button>
      </div>

      {/* Table */}
      <div className="bg-card rounded-lg border border-border overflow-hidden">
        {loading ? (
          <div className="p-8 text-center text-muted-foreground">Loading doctors...</div>
        ) : doctors.length === 0 ? (
          <div className="p-8 text-center text-muted-foreground">No doctors found</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-muted border-b border-border">
                <tr>
                  <th className="px-6 py-3 text-left text-sm font-semibold text-foreground">Name</th>
                  <th className="px-6 py-3 text-left text-sm font-semibold text-foreground">Specialty</th>
                  <th className="px-6 py-3 text-left text-sm font-semibold text-foreground">Department</th>
                  <th className="px-6 py-3 text-left text-sm font-semibold text-foreground">Contact</th>
                  <th className="px-6 py-3 text-left text-sm font-semibold text-foreground">Status</th>
                  <th className="px-6 py-3 text-left text-sm font-semibold text-foreground">Actions</th>
                </tr>
              </thead>
              <tbody>
                {doctors.map((doctor) => (
                  <tr key={doctor.id} className="border-b border-border hover:bg-muted/50 transition-colors">
                    <td className="px-6 py-4 text-sm text-foreground font-medium">{doctor.name}</td>
                    <td className="px-6 py-4 text-sm text-foreground">{doctor.specialty}</td>
                    <td className="px-6 py-4 text-sm text-foreground">{doctor.department}</td>
                    <td className="px-6 py-4 text-sm text-foreground">{doctor.contact}</td>
                    <td className="px-6 py-4 text-sm">
                      <span
                        className={`px-3 py-1 rounded-full text-xs font-medium ${
                          doctor.status === "Active"
                            ? "bg-green-100 text-green-800"
                            : "bg-gray-200 text-gray-800"
                        }`}
                      >
                        {doctor.status}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-sm flex gap-2">
                      <button
                        onClick={() => openEdit(doctor)}
                        className="p-2 hover:bg-muted rounded-lg transition-colors text-foreground"
                      >
                        <Edit2 className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleDelete(doctor.id)}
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

      {/* Add/Edit Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
          <div className="bg-white p-6 rounded-xl shadow-xl w-full max-w-md relative">
            <button
              onClick={() => setShowModal(false)}
              className="absolute top-3 right-3 text-gray-500 hover:text-black"
            >
              <X className="w-5 h-5" />
            </button>

            <h2 className="text-xl font-semibold mb-4">
              {editing ? "Edit Doctor" : "Add Doctor"}
            </h2>

            <form onSubmit={handleSubmit} className="flex flex-col gap-3">
              <input
                className="border p-2 rounded"
                placeholder="Full Name"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
              />

              <input
                className="border p-2 rounded"
                placeholder="Specialty (e.g. Cardiologist)"
                value={form.specialty}
                onChange={(e) => setForm({ ...form, specialty: e.target.value })}
              />

              {/* ✅ Fixed Department Dropdown */}
              <select
                className="border p-2 rounded w-full"
                value={form.department}
                onChange={(e) => setForm({ ...form, department: e.target.value })}
              >
                <option value="">Select Department</option>
                {departments.map((dept) => (
                  <option key={dept.id} value={dept.name}>
                    {dept.name}
                  </option>
                ))}
              </select>

              <input
                className="border p-2 rounded"
                placeholder="Contact (Phone or Email)"
                value={form.contact}
                onChange={(e) => setForm({ ...form, contact: e.target.value })}
              />

              <select
                className="border p-2 rounded"
                value={form.status}
                onChange={(e) => setForm({ ...form, status: e.target.value })}
              >
                <option value="Active">Active</option>
                <option value="Inactive">Inactive</option>
              </select>

              <button
                type="submit"
                className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700 transition-colors"
              >
                {editing ? "Save Changes" : "Add Doctor"}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
