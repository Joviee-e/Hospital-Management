"use client"

import { useState, useEffect } from "react"
import { Plus, Edit2, Trash2, X } from "lucide-react"

interface Appointment {
  id: number
  patientId: number
  doctorId: number
  patientName: string
  doctorName: string
  date: string
  time: string
  status: string
}

interface Doctor {
  id: number
  name: string
}

interface Patient {
  id: number
  name: string
}

export default function AppointmentsPage() {
  const [appointments, setAppointments] = useState<Appointment[]>([])
  const [loading, setLoading] = useState(true)
  const [showModal, setShowModal] = useState(false)
  const [editing, setEditing] = useState<Appointment | null>(null)
  const [patients, setPatients] = useState<Patient[]>([])
  const [doctors, setDoctors] = useState<Doctor[]>([])
  const [form, setForm] = useState({
    patientId: "",
    doctorId: "",
    date: "",
    time: "",
    status: "Pending",
  })

  const API_URL = "http://localhost:5000/api/appointments"

  useEffect(() => {
    loadAppointments()
    loadPatients()
    loadDoctors()
  }, [])

  const loadAppointments = async () => {
    try {
      setLoading(true)
      const res = await fetch(API_URL)
      const data = await res.json()
      setAppointments(data)
    } catch (error) {
      console.error("Failed to load appointments:", error)
    } finally {
      setLoading(false)
    }
  }

  const loadPatients = async () => {
    try {
      const res = await fetch("http://localhost:5000/api/patients")
      const data = await res.json()
      setPatients(data)
    } catch (error) {
      console.error("Failed to load patients:", error)
    }
  }

  const loadDoctors = async () => {
    try {
      const res = await fetch("http://localhost:5000/api/doctors")
      const data = await res.json()
      setDoctors(data)
    } catch (error) {
      console.error("Failed to load doctors:", error)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    const payload = {
      patientId: parseInt(form.patientId),
      doctorId: parseInt(form.doctorId),
      date: form.date,
      time: form.time,
      status: form.status,
    }

    const method = editing ? "PUT" : "POST"
    const url = editing ? `${API_URL}/${editing.id}` : API_URL

    try {
      await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      })

      await loadAppointments()
      setShowModal(false)
      setEditing(null)
      setForm({ patientId: "", doctorId: "", date: "", time: "", status: "Pending" })
    } catch (error) {
      console.error("Failed to save appointment:", error)
    }
  }

  const handleDelete = async (id: number) => {
    if (!confirm("Are you sure you want to delete this appointment?")) return
    try {
      await fetch(`${API_URL}/${id}`, { method: "DELETE" })
      loadAppointments()
    } catch (error) {
      console.error("Failed to delete appointment:", error)
    }
  }

  const openAdd = () => {
    setEditing(null)
    setForm({ patientId: "", doctorId: "", date: "", time: "", status: "Pending" })
    setShowModal(true)
  }

  const openEdit = (apt: Appointment) => {
    setEditing(apt)
    setForm({
      patientId: apt.patientId?.toString() || "",
      doctorId: apt.doctorId?.toString() || "",
      date: apt.date,
      time: apt.time,
      status: apt.status,
    })
    setShowModal(true)
  }

  return (
    <div className="p-6 md:p-8 max-w-7xl mx-auto">
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-3xl font-bold text-foreground">Appointments</h1>
        <button
          onClick={openAdd}
          className="flex items-center gap-2 px-4 py-2 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-colors"
        >
          <Plus className="w-5 h-5" />
          Add Appointment
        </button>
      </div>

      <div className="bg-card rounded-lg border border-border overflow-hidden">
        {loading ? (
          <div className="p-8 text-center text-muted-foreground">Loading appointments...</div>
        ) : appointments.length === 0 ? (
          <div className="p-8 text-center text-muted-foreground">No appointments found</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-muted border-b border-border">
                <tr>
                  <th className="px-6 py-3 text-left text-sm font-semibold text-foreground">Patient</th>
                  <th className="px-6 py-3 text-left text-sm font-semibold text-foreground">Doctor</th>
                  <th className="px-6 py-3 text-left text-sm font-semibold text-foreground">Date</th>
                  <th className="px-6 py-3 text-left text-sm font-semibold text-foreground">Time</th>
                  <th className="px-6 py-3 text-left text-sm font-semibold text-foreground">Status</th>
                  <th className="px-6 py-3 text-left text-sm font-semibold text-foreground">Actions</th>
                </tr>
              </thead>
              <tbody>
                {appointments.map((apt) => (
                  <tr key={apt.id} className="border-b border-border hover:bg-muted/50 transition-colors">
                    <td className="px-6 py-4 text-sm text-foreground">{apt.patientName}</td>
                    <td className="px-6 py-4 text-sm text-foreground">{apt.doctorName}</td>
                    <td className="px-6 py-4 text-sm text-foreground">{apt.date}</td>
                    <td className="px-6 py-4 text-sm text-foreground">{apt.time}</td>
                    <td className="px-6 py-4 text-sm">
                      <span
                        className={`px-3 py-1 rounded-full text-xs font-medium ${
                          apt.status === "Confirmed"
                            ? "bg-green-100 text-green-800"
                            : apt.status === "Cancelled"
                            ? "bg-red-100 text-red-800"
                            : "bg-yellow-100 text-yellow-800"
                        }`}
                      >
                        {apt.status}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-sm flex gap-2">
                      <button
                        onClick={() => openEdit(apt)}
                        className="p-2 hover:bg-muted rounded-lg transition-colors text-foreground"
                      >
                        <Edit2 className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleDelete(apt.id)}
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
              {editing ? "Edit Appointment" : "Add Appointment"}
            </h2>

            <form onSubmit={handleSubmit} className="flex flex-col gap-3">
              <select
                className="border p-2 rounded"
                value={form.patientId}
                onChange={(e) => setForm({ ...form, patientId: e.target.value })}
              >
                <option value="">Select Patient</option>
                {patients.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name}
                  </option>
                ))}
              </select>

              <select
                className="border p-2 rounded"
                value={form.doctorId}
                onChange={(e) => setForm({ ...form, doctorId: e.target.value })}
              >
                <option value="">Select Doctor</option>
                {doctors.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.name}
                  </option>
                ))}
              </select>

              <input
                type="date"
                className="border p-2 rounded"
                value={form.date}
                onChange={(e) => setForm({ ...form, date: e.target.value })}
              />

              <input
                type="time"
                className="border p-2 rounded"
                value={form.time}
                onChange={(e) => setForm({ ...form, time: e.target.value })}
              />

              <select
                className="border p-2 rounded"
                value={form.status}
                onChange={(e) => setForm({ ...form, status: e.target.value })}
              >
                <option value="Pending">Pending</option>
                <option value="Confirmed">Confirmed</option>
                <option value="Cancelled">Cancelled</option>
              </select>

              <button
                type="submit"
                className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700 transition-colors"
              >
                {editing ? "Save Changes" : "Add Appointment"}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
