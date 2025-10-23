"use client"

import { useEffect, useState } from "react"
import { Search, Filter, Download } from "lucide-react"
import { fetchAPI } from "@/lib/api"

interface Patient {
  id: string
  name: string
  age: number
  gender: string
  department: string
  admissionDate: string
  status: string
}

const getStatusColor = (status: string) => {
  switch (status) {
    case "Inpatient":
      return "bg-green-100 text-green-800"
    case "Outpatient":
      return "bg-red-100 text-red-800"
    case "Surgery":
      return "bg-orange-100 text-orange-800"
    default:
      return "bg-gray-100 text-gray-800"
  }
}

export default function RecentPatients() {
  const [patients, setPatients] = useState<Patient[]>([])
  const [searchTerm, setSearchTerm] = useState("")
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadRecentPatients()
  }, [])

  const loadRecentPatients = async () => {
    try {
      setLoading(true)
      const data = await fetchAPI("/api/patients?limit=5")
      setPatients(data)
    } catch (error) {
      console.error("Failed to load recent patients:", error)
      // Fallback to default data if API fails
      setPatients([
        {
          id: "P001",
          name: "John Smith",
          age: 45,
          gender: "M",
          department: "Cardiology",
          admissionDate: "2024-10-15",
          status: "Inpatient",
        },
        {
          id: "P002",
          name: "Sarah Johnson",
          age: 32,
          gender: "F",
          department: "Oncology",
          admissionDate: "2024-10-18",
          status: "Outpatient",
        },
        {
          id: "P003",
          name: "Michael Brown",
          age: 58,
          gender: "M",
          department: "General Surgery",
          admissionDate: "2024-10-20",
          status: "Surgery",
        },
        {
          id: "P004",
          name: "Emily Davis",
          age: 28,
          gender: "F",
          department: "Pediatrics",
          admissionDate: "2024-10-21",
          status: "Inpatient",
        },
        {
          id: "P005",
          name: "Robert Wilson",
          age: 62,
          gender: "M",
          department: "Orthopedics",
          admissionDate: "2024-10-22",
          status: "Outpatient",
        },
      ])
    } finally {
      setLoading(false)
    }
  }

  const filteredPatients = patients.filter(
    (patient) =>
      patient.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      patient.id.toLowerCase().includes(searchTerm.toLowerCase()),
  )

  return (
    <div className="bg-card border border-border rounded-lg p-6 shadow-sm">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-6">
        <h3 className="text-lg font-semibold text-foreground">Recent Patients</h3>
        <div className="flex flex-col md:flex-row gap-3">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <input
              type="text"
              placeholder="Search..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10 pr-4 py-2 bg-muted border border-border rounded-lg text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/50"
            />
          </div>
          <button className="flex items-center gap-2 px-4 py-2 bg-muted border border-border rounded-lg text-sm font-medium text-foreground hover:bg-muted/80 transition-colors">
            <Filter className="w-4 h-4" />
            Filter
          </button>
          <button className="flex items-center gap-2 px-4 py-2 bg-primary text-primary-foreground rounded-lg text-sm font-medium hover:bg-primary/90 transition-colors">
            <Download className="w-4 h-4" />
            Export
          </button>
        </div>
      </div>

      {/* Table */}
      <div className="overflow-x-auto">
        {loading ? (
          <div className="p-8 text-center text-muted-foreground">Loading patients...</div>
        ) : (
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border">
                <th className="text-left py-3 px-4 font-semibold text-foreground">Patient ID</th>
                <th className="text-left py-3 px-4 font-semibold text-foreground">Name</th>
                <th className="text-left py-3 px-4 font-semibold text-foreground">Age</th>
                <th className="text-left py-3 px-4 font-semibold text-foreground">Gender</th>
                <th className="text-left py-3 px-4 font-semibold text-foreground">Department</th>
                <th className="text-left py-3 px-4 font-semibold text-foreground">Admission Date</th>
                <th className="text-left py-3 px-4 font-semibold text-foreground">Status</th>
              </tr>
            </thead>
            <tbody>
              {filteredPatients.map((patient) => (
                <tr key={patient.id} className="border-b border-border hover:bg-muted/50 transition-colors">
                  <td className="py-3 px-4 text-foreground font-medium">{patient.id}</td>
                  <td className="py-3 px-4 text-foreground">{patient.name}</td>
                  <td className="py-3 px-4 text-foreground">{patient.age}</td>
                  <td className="py-3 px-4 text-foreground">{patient.gender}</td>
                  <td className="py-3 px-4 text-foreground">{patient.department}</td>
                  <td className="py-3 px-4 text-foreground">{patient.admissionDate}</td>
                  <td className="py-3 px-4">
                    <span className={`px-3 py-1 rounded-full text-xs font-semibold ${getStatusColor(patient.status)}`}>
                      {patient.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  )
}
