"use client"

import { useEffect, useState } from "react"
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from "recharts"
import { fetchAPI } from "@/lib/api"

interface ChartData {
  admissionData: Array<{ month: string; admissions: number; discharges: number }>
  departmentData: Array<{ name: string; value: number }>
}

const COLORS = ["#2563EB", "#10B981", "#8B5CF6", "#F59E0B", "#EF4444"]

export default function Charts() {
  const [data, setData] = useState<ChartData>({
    admissionData: [],
    departmentData: [],
  })
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadCharts()
  }, [])

  const loadCharts = async () => {
    try {
      setLoading(true)
      const chartData = await fetchAPI("/api/charts")
      setData(chartData)
    } catch (error) {
      console.error("Failed to load charts:", error)
      // Fallback to default data if API fails
      setData({
        admissionData: [
          { month: "Jan", admissions: 240, discharges: 180 },
          { month: "Feb", admissions: 280, discharges: 220 },
          { month: "Mar", admissions: 320, discharges: 260 },
          { month: "Apr", admissions: 290, discharges: 240 },
          { month: "May", admissions: 350, discharges: 280 },
          { month: "Jun", admissions: 380, discharges: 310 },
        ],
        departmentData: [
          { name: "Cardiology", value: 28 },
          { name: "Oncology", value: 22 },
          { name: "Pediatrics", value: 18 },
          { name: "Orthopedics", value: 20 },
          { name: "General Surgery", value: 12 },
        ],
      })
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
        <div className="bg-card border border-border rounded-lg p-6 shadow-sm h-80 flex items-center justify-center text-muted-foreground">
          Loading chart data...
        </div>
        <div className="bg-card border border-border rounded-lg p-6 shadow-sm h-80 flex items-center justify-center text-muted-foreground">
          Loading chart data...
        </div>
      </div>
    )
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
      {/* Bar Chart */}
      <div className="bg-card border border-border rounded-lg p-6 shadow-sm">
        <h3 className="text-lg font-semibold text-foreground mb-4">Admissions vs Discharges</h3>
        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={data.admissionData}>
            <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" />
            <XAxis dataKey="month" stroke="#6B7280" />
            <YAxis stroke="#6B7280" />
            <Tooltip
              contentStyle={{
                backgroundColor: "#FFFFFF",
                border: "1px solid #E5E7EB",
                borderRadius: "8px",
              }}
            />
            <Legend />
            <Bar dataKey="admissions" fill="#2563EB" radius={[8, 8, 0, 0]} />
            <Bar dataKey="discharges" fill="#10B981" radius={[8, 8, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Donut Chart */}
      <div className="bg-card border border-border rounded-lg p-6 shadow-sm">
        <h3 className="text-lg font-semibold text-foreground mb-4">Department Distribution</h3>
        <ResponsiveContainer width="100%" height={300}>
          <PieChart>
            <Pie
              data={data.departmentData}
              cx="50%"
              cy="50%"
              innerRadius={60}
              outerRadius={100}
              paddingAngle={2}
              dataKey="value"
            >
              {data.departmentData.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
              ))}
            </Pie>
            <Tooltip
              contentStyle={{
                backgroundColor: "#FFFFFF",
                border: "1px solid #E5E7EB",
                borderRadius: "8px",
              }}
            />
          </PieChart>
        </ResponsiveContainer>
        <div className="mt-4 grid grid-cols-2 gap-2 text-sm">
          {data.departmentData.map((dept, idx) => (
            <div key={dept.name} className="flex items-center gap-2">
              <div className="w-3 h-3 rounded-full" style={{ backgroundColor: COLORS[idx] }}></div>
              <span className="text-muted-foreground">{dept.name}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
