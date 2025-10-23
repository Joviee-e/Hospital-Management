"use client"

import { useState, useEffect } from "react"
import {
  BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line
} from "recharts"
import { fetchAPI } from "../../../lib/api"

const COLORS = ["#2563EB", "#10B981", "#F59E0B", "#EF4444", "#8B5CF6", "#3B82F6", "#14B8A6"]

interface ReportData {
  monthlyRevenue: Array<{ month: string; revenue: number }>
  departmentDistribution: Array<{ name: string; value: number }>
  doctorPerformance: Array<{ doctorName: string; totalAppointments: number }>
  dailyAppointments: Array<{ date: string; total: number }>
  deptRatio: Array<{ department: string; doctors: number; patients: number }>
  billingStats: { totalBills: number; totalRevenue: number; paid: number; pending: number }
  topDoctor: { doctorName: string; totalAppointments: number }
  topDept: { name: string; value: number }
}

export default function ReportsPage() {
  const [data, setData] = useState<ReportData | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadReports()
  }, [])

  const loadReports = async () => {
    try {
      setLoading(true)
      const reportData = await fetchAPI("/api/reports")
      setData(reportData)
    } catch (error) {
      console.error("Failed to load reports:", error)
    } finally {
      setLoading(false)
    }
  }

  if (loading || !data) {
    return (
      <div className="p-6 md:p-8 max-w-7xl mx-auto">
        <h1 className="text-3xl font-bold mb-8">Reports</h1>
        <div className="text-center text-muted-foreground">Loading insights...</div>
      </div>
    )
  }

  return (
    <div className="p-6 md:p-8 max-w-7xl mx-auto">
      <h1 className="text-3xl font-bold mb-8 text-foreground">Reports & Insights</h1>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className="bg-card border border-border rounded-lg p-6 text-center">
          <h3 className="text-sm text-muted-foreground">Total Revenue</h3>
          <p className="text-2xl font-bold mt-2">₹{data.billingStats.totalRevenue.toLocaleString()}</p>
        </div>
        <div className="bg-card border border-border rounded-lg p-6 text-center">
          <h3 className="text-sm text-muted-foreground">Top Doctor</h3>
          <p className="text-2xl font-bold mt-2">{data.topDoctor.doctorName}</p>
          <p className="text-sm text-muted-foreground">{data.topDoctor.totalAppointments} Appointments</p>
        </div>
        <div className="bg-card border border-border rounded-lg p-6 text-center">
          <h3 className="text-sm text-muted-foreground">Busiest Department</h3>
          <p className="text-2xl font-bold mt-2">{data.topDept.name}</p>
          <p className="text-sm text-muted-foreground">{data.topDept.value} Patients</p>
        </div>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Monthly Revenue */}
        <div className="bg-card border border-border rounded-lg p-6">
          <h2 className="text-lg font-semibold mb-4">Monthly Revenue</h2>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={data.monthlyRevenue}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="month" />
              <YAxis />
              <Tooltip />
              <Bar dataKey="revenue" fill="#2563EB" radius={[8, 8, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Patient Distribution */}
        <div className="bg-card border border-border rounded-lg p-6">
          <h2 className="text-lg font-semibold mb-4">Patient Distribution by Department</h2>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={data.departmentDistribution}
                dataKey="value"
                cx="50%" cy="50%" outerRadius={80}
                label={({ name, value }) => `${name}: ${value}`}
              >
                {data.departmentDistribution.map((entry, i) => (
                  <Cell key={i} fill={COLORS[i % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </div>

        {/* Doctor Performance */}
        <div className="bg-card border border-border rounded-lg p-6">
          <h2 className="text-lg font-semibold mb-4">Doctor Performance</h2>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={data.doctorPerformance}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="doctorName" />
              <YAxis />
              <Tooltip />
              <Bar dataKey="totalAppointments" fill="#10B981" radius={[8, 8, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Daily Appointments Trend */}
        <div className="bg-card border border-border rounded-lg p-6">
          <h2 className="text-lg font-semibold mb-4">Daily Appointments (Last 14 Days)</h2>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={data.dailyAppointments}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="date" />
              <YAxis />
              <Tooltip />
              <Line type="monotone" dataKey="total" stroke="#8B5CF6" strokeWidth={2} dot={{ r: 4 }} />
            </LineChart>
          </ResponsiveContainer>
        </div>

        {/* Department Ratio */}
        <div className="bg-card border border-border rounded-lg p-6">
          <h2 className="text-lg font-semibold mb-4">Department Ratio (Doctors vs Patients)</h2>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={data.deptRatio}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="department" />
              <YAxis />
              <Tooltip />
              <Bar dataKey="doctors" fill="#3B82F6" />
              <Bar dataKey="patients" fill="#F59E0B" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  )
}
