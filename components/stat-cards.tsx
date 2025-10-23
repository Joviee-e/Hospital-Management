"use client"

import { useEffect, useState } from "react"
import { TrendingUp, Users, Stethoscope, Calendar, Bed } from "lucide-react"
import { fetchAPI } from "@/lib/api"

interface StatData {
  totalPatients: number
  activeDoctors: number
  appointmentsToday: number
  availableBeds: number
}

export default function StatCards() {
  const [stats, setStats] = useState<StatData>({
    totalPatients: 0,
    activeDoctors: 0,
    appointmentsToday: 0,
    availableBeds: 0,
  })
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadStats()
  }, [])

  const loadStats = async () => {
    try {
      setLoading(true)
      const data = await fetchAPI("/api/stats")
      setStats(data)
    } catch (error) {
      console.error("Failed to load stats:", error)
    } finally {
      setLoading(false)
    }
  }

  const statCards = [
    {
      icon: Users,
      label: "Total Patients",
      value: stats.totalPatients.toLocaleString(),
      trend: "+5% this month",
      bgColor: "bg-blue-50",
      iconColor: "text-blue-600",
    },
    {
      icon: Stethoscope,
      label: "Active Doctors",
      value: stats.activeDoctors.toString(),
      trend: "On duty",
      bgColor: "bg-green-50",
      iconColor: "text-green-600",
    },
    {
      icon: Calendar,
      label: "Appointments Today",
      value: stats.appointmentsToday.toString(),
      trend: "Scheduled",
      bgColor: "bg-purple-50",
      iconColor: "text-purple-600",
    },
    {
      icon: Bed,
      label: "Available Beds",
      value: stats.availableBeds.toString(),
      trend: "Out of 450",
      bgColor: "bg-orange-50",
      iconColor: "text-orange-600",
    },
  ]

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
      {statCards.map((stat) => (
        <div
          key={stat.label}
          className="bg-card border border-border rounded-lg p-6 shadow-sm hover:shadow-md transition-shadow"
        >
          <div className="flex items-start justify-between mb-4">
            <div className={`${stat.bgColor} p-3 rounded-lg`}>
              <stat.icon className={`w-6 h-6 ${stat.iconColor}`} />
            </div>
            <TrendingUp className="w-4 h-4 text-green-600" />
          </div>
          <p className="text-muted-foreground text-sm mb-1">{stat.label}</p>
          <p className="text-2xl font-bold text-foreground mb-2">{loading ? "-" : stat.value}</p>
          <p className="text-xs text-muted-foreground">{stat.trend}</p>
        </div>
      ))}
    </div>
  )
}
