"use client"

import { useState, useEffect } from "react"
import { Plus, Edit2, Trash2, X } from "lucide-react"

interface Department {
  id: number
  name: string
  head: string
  totalDoctors: number
  totalPatients: number
}

export default function DepartmentsPage() {
  const [departments, setDepartments] = useState<Department[]>([])
  const [loading, setLoading] = useState(true)
  const [showModal, setShowModal] = useState(false)
  const [editing, setEditing] = useState<Department | null>(null)
  const [form, setForm] = useState({ name: "", head: "" })

  const API_URL = "http://localhost:5000/api/departments"

  useEffect(() => {
    loadDepartments()
  }, [])

  const loadDepartments = async () => {
    try {
      const res = await fetch(API_URL)
      const data = await res.json()
      setDepartments(data)
    } catch (err) {
      console.error("Failed to fetch departments:", err)
    } finally {
      setLoading(false)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    const method = editing ? "PUT" : "POST"
    const url = editing ? `${API_URL}/${editing.id}` : API_URL

    await fetch(url, {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    })

    setForm({ name: "", head: "" })
    setEditing(null)
    setShowModal(false)
    loadDepartments()
  }

  const handleDelete = async (id: number) => {
    if (!confirm("Delete this department?")) return
    await fetch(`${API_URL}/${id}`, { method: "DELETE" })
    loadDepartments()
  }

  const openAdd = () => {
    setEditing(null)
    setForm({ name: "", head: "" })
    setShowModal(true)
  }

  const openEdit = (dept: Department) => {
    setEditing(dept)
    setForm({ name: dept.name, head: dept.head })
    setShowModal(true)
  }

  return (
    <div className="p-6 md:p-8 max-w-7xl mx-auto">
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-3xl font-bold text-foreground">Departments</h1>
        <button
          onClick={openAdd}
          className="flex items-center gap-2 px-4 py-2 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-colors"
        >
          <Plus className="w-5 h-5" />
          Add Department
        </button>
      </div>

      <div className="bg-card rounded-lg border border-border overflow-hidden">
        {loading ? (
          <div className="p-8 text-center text-muted-foreground">Loading departments...</div>
        ) : departments.length === 0 ? (
          <div className="p-8 text-center text-muted-foreground">No departments found</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-muted border-b border-border">
                <tr>
                  <th className="px-6 py-3 text-left text-sm font-semibold text-foreground">Name</th>
                  <th className="px-6 py-3 text-left text-sm font-semibold text-foreground">Head</th>
                  <th className="px-6 py-3 text-left text-sm font-semibold text-foreground">Doctors</th>
                  <th className="px-6 py-3 text-left text-sm font-semibold text-foreground">Patients</th>
                  <th className="px-6 py-3 text-left text-sm font-semibold text-foreground">Actions</th>
                </tr>
              </thead>
              <tbody>
                {departments.map((dept) => (
                  <tr key={dept.id} className="border-b border-border hover:bg-muted/50 transition-colors">
                    <td className="px-6 py-4 text-sm text-foreground font-medium">{dept.name}</td>
                    <td className="px-6 py-4 text-sm text-foreground">{dept.head}</td>
                    <td className="px-6 py-4 text-sm text-foreground">{dept.totalDoctors}</td>
                    <td className="px-6 py-4 text-sm text-foreground">{dept.totalPatients}</td>
                    <td className="px-6 py-4 text-sm flex gap-2">
                      <button
                        onClick={() => openEdit(dept)}
                        className="p-2 hover:bg-muted rounded-lg transition-colors text-foreground"
                      >
                        <Edit2 className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleDelete(dept.id)}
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

      {/* Modal */}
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
              {editing ? "Edit Department" : "Add Department"}
            </h2>

            <form onSubmit={handleSubmit} className="flex flex-col gap-3">
              <input
                className="border p-2 rounded"
                placeholder="Department Name"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
              />
              <input
                className="border p-2 rounded"
                placeholder="Head of Department"
                value={form.head}
                onChange={(e) => setForm({ ...form, head: e.target.value })}
              />
              <button
                type="submit"
                className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700 transition-colors"
              >
                {editing ? "Save Changes" : "Add Department"}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
