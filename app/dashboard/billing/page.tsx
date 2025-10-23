"use client"

import { useState, useEffect } from "react"
import { Plus, Edit2, Trash2, Save } from "lucide-react"
import { fetchAPI } from "../../../lib/api"

interface Bill {
  id: number
  patientName: string
  amount: number
  status: "Paid" | "Pending"
  date: string
}

interface BillingStats {
  totalRevenue: number
  paidAmount: number
  pendingAmount: number
}

interface Patient {
  id: number
  name: string
  department: string
}

export default function BillingPage() {
  const [bills, setBills] = useState<Bill[]>([])
  const [stats, setStats] = useState<BillingStats>({ totalRevenue: 0, paidAmount: 0, pendingAmount: 0 })
  const [loading, setLoading] = useState(true)
  const [form, setForm] = useState({ patientName: "", amount: "", status: "Pending" })
  const [editing, setEditing] = useState<Bill | null>(null)

  // ✅ New states for searchable patient dropdown
  const [patients, setPatients] = useState<Patient[]>([])
  const [searchTerm, setSearchTerm] = useState("")
  const [showDropdown, setShowDropdown] = useState(false)

  useEffect(() => {
    loadBilling()
    loadPatients()
  }, [])

  const loadBilling = async () => {
    try {
      setLoading(true)
      const data = await fetchAPI("/api/billing")
      setBills(data.bills || [])
      setStats(data.stats || { totalRevenue: 0, paidAmount: 0, pendingAmount: 0 })
    } catch (error) {
      console.error("Failed to load billing:", error)
    } finally {
      setLoading(false)
    }
  }

  const loadPatients = async () => {
    try {
      const data = await fetchAPI("/api/patients")
      setPatients(data || [])
    } catch (error) {
      console.error("Failed to load patients:", error)
    }
  }

  const handleAddBill = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!form.patientName || !form.amount) return alert("Please fill all fields")

    try {
      await fetchAPI("/api/billing", {
        method: "POST",
        body: JSON.stringify({
          patientName: form.patientName,
          amount: Number(form.amount),
          status: form.status,
          date: new Date().toISOString().split("T")[0],
        }),
      })
      setForm({ patientName: "", amount: "", status: "Pending" })
      setSearchTerm("")
      setShowDropdown(false)
      loadBilling()
    } catch (error) {
      console.error("Failed to add bill:", error)
    }
  }

  const handleDelete = async (id: number) => {
    if (!confirm("Are you sure you want to delete this bill?")) return
    try {
      await fetchAPI(`/api/billing/${id}`, { method: "DELETE" })
      loadBilling()
    } catch (error) {
      console.error("Failed to delete bill:", error)
    }
  }

  const handleStatusUpdate = async (id: number, newStatus: "Paid" | "Pending") => {
    try {
      await fetchAPI(`/api/billing/${id}`, {
        method: "PUT",
        body: JSON.stringify({ status: newStatus }),
      })
      loadBilling()
    } catch (error) {
      console.error("Failed to update bill:", error)
    }
  }

  const handleEdit = (bill: Bill) => {
    setEditing(bill)
  }

  const saveEdit = async () => {
    if (!editing) return
    try {
      await fetchAPI(`/api/billing/${editing.id}`, {
        method: "PUT",
        body: JSON.stringify(editing),
      })
      setEditing(null)
      loadBilling()
    } catch (error) {
      console.error("Failed to save bill edit:", error)
    }
  }

  return (
    <div className="p-6 md:p-8 max-w-7xl mx-auto">
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-3xl font-bold text-foreground">Billing</h1>
      </div>

      {/* ✅ Add Bill Form with Patient Dropdown */}
      <form
        onSubmit={handleAddBill}
        className="bg-card border border-border rounded-lg p-4 mb-8 flex flex-wrap gap-3 relative"
      >
        {/* Searchable Patient Dropdown */}
        <div className="relative flex-1 min-w-[200px]">
          <input
            type="text"
            placeholder="Search Patient..."
            value={searchTerm}
            onFocus={() => setShowDropdown(true)}
            onChange={(e) => {
              setSearchTerm(e.target.value)
              setForm({ ...form, patientName: "" })
            }}
            className="border p-2 rounded w-full"
          />
          {showDropdown && (
            <div className="absolute z-10 bg-white dark:bg-card border border-border rounded w-full mt-1 max-h-48 overflow-y-auto shadow-lg">
              {patients
                .filter((p) =>
                  p.name.toLowerCase().includes(searchTerm.toLowerCase())
                )
                .map((p) => (
                  <div
                    key={p.id}
                    onClick={() => {
                      setForm({ ...form, patientName: p.name })
                      setSearchTerm(p.name)
                      setShowDropdown(false)
                    }}
                    className="px-3 py-2 hover:bg-muted cursor-pointer"
                  >
                    {p.name}{" "}
                    <span className="text-xs text-muted-foreground">
                      ({p.department})
                    </span>
                  </div>
                ))}
              {patients.filter((p) =>
                p.name.toLowerCase().includes(searchTerm.toLowerCase())
              ).length === 0 && (
                <div className="px-3 py-2 text-muted-foreground">
                  No matching patient
                </div>
              )}
            </div>
          )}
        </div>

        <input
          type="number"
          className="border p-2 rounded w-32"
          placeholder="Amount"
          value={form.amount}
          onChange={(e) => setForm({ ...form, amount: e.target.value })}
        />
        <select
          className="border p-2 rounded w-32"
          value={form.status}
          onChange={(e) => setForm({ ...form, status: e.target.value as "Paid" | "Pending" })}
        >
          <option value="Paid">Paid</option>
          <option value="Pending">Pending</option>
        </select>
        <button
          type="submit"
          className="flex items-center gap-2 bg-primary text-primary-foreground px-4 py-2 rounded-lg hover:bg-primary/90"
        >
          <Plus className="w-5 h-5" /> Add Bill
        </button>
      </form>

      {/* ✅ Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className="bg-card border border-border rounded-lg p-6">
          <p className="text-sm text-muted-foreground mb-2">Total Revenue</p>
          <p className="text-3xl font-bold text-foreground">₹{stats.totalRevenue.toLocaleString()}</p>
        </div>
        <div className="bg-card border border-border rounded-lg p-6">
          <p className="text-sm text-muted-foreground mb-2">Paid Amount</p>
          <p className="text-3xl font-bold text-accent">₹{stats.paidAmount.toLocaleString()}</p>
        </div>
        <div className="bg-card border border-border rounded-lg p-6">
          <p className="text-sm text-muted-foreground mb-2">Pending Amount</p>
          <p className="text-3xl font-bold text-yellow-600">₹{stats.pendingAmount.toLocaleString()}</p>
        </div>
      </div>

      {/* ✅ Bills Table */}
      <div className="bg-card rounded-lg border border-border overflow-hidden">
        {loading ? (
          <div className="p-8 text-center text-muted-foreground">Loading bills...</div>
        ) : bills.length === 0 ? (
          <div className="p-8 text-center text-muted-foreground">No bills found</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-muted border-b border-border">
                <tr>
                  <th className="px-6 py-3 text-left text-sm font-semibold text-foreground">Bill ID</th>
                  <th className="px-6 py-3 text-left text-sm font-semibold text-foreground">Patient Name</th>
                  <th className="px-6 py-3 text-left text-sm font-semibold text-foreground">Amount</th>
                  <th className="px-6 py-3 text-left text-sm font-semibold text-foreground">Status</th>
                  <th className="px-6 py-3 text-left text-sm font-semibold text-foreground">Date</th>
                  <th className="px-6 py-3 text-left text-sm font-semibold text-foreground">Actions</th>
                </tr>
              </thead>
              <tbody>
                {bills.map((bill) => (
                  <tr key={bill.id} className="border-b border-border hover:bg-muted/50 transition-colors">
                    <td className="px-6 py-4 text-sm text-foreground">{bill.id}</td>
                    <td className="px-6 py-4 text-sm text-foreground font-medium">
                      {editing?.id === bill.id ? (
                        <input
                          className="border p-1 rounded"
                          value={editing.patientName ?? ""}
                          onChange={(e) => setEditing({ ...editing, patientName: e.target.value })}
                        />
                      ) : (
                        bill.patientName
                      )}
                    </td>
                    <td className="px-6 py-4 text-sm text-foreground">
                      {editing?.id === bill.id ? (
                        <input
                          type="number"
                          className="border p-1 rounded w-24"
                          value={editing.amount}
                          onChange={(e) => setEditing({ ...editing, amount: Number(e.target.value) })}
                        />
                      ) : (
                        `₹${Number(bill.amount ?? 0).toLocaleString()}`
                      )}
                    </td>
                    <td className="px-6 py-4 text-sm">
                      <select
                        value={bill.status}
                        onChange={(e) => handleStatusUpdate(bill.id, e.target.value as "Paid" | "Pending")}
                        className={`px-3 py-1 rounded-full text-xs font-medium border-0 cursor-pointer ${
                          bill.status === "Paid" ? "bg-accent/20 text-accent" : "bg-yellow-100 text-yellow-800"
                        }`}
                      >
                        <option value="Paid">Paid</option>
                        <option value="Pending">Pending</option>
                      </select>
                    </td>
                    <td className="px-6 py-4 text-sm text-foreground">{bill.date}</td>
                    <td className="px-6 py-4 text-sm flex gap-2">
                      {editing?.id === bill.id ? (
                        <button
                          onClick={saveEdit}
                          className="p-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition"
                        >
                          <Save className="w-4 h-4" />
                        </button>
                      ) : (
                        <button
                          onClick={() => handleEdit(bill)}
                          className="p-2 hover:bg-muted rounded-lg transition-colors text-foreground"
                        >
                          <Edit2 className="w-4 h-4" />
                        </button>
                      )}
                      <button
                        onClick={() => handleDelete(bill.id)}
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
    </div>
  )
}
