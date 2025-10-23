"use client";

import { useEffect, useState } from "react";
import { User, Stethoscope, Calendar, Building2, DollarSign } from "lucide-react";
import { fetchAPI } from "../../lib/api";

interface Stats {
  patients: number;
  doctors: number;
  appointments: number;
  departments: number;
  revenue: number;
}

interface RecentPatient {
  name: string;
  department: string;
  admissionDate: string;
}

interface RecentAppointment {
  date: string;
  time: string;
  patientName: string;
  doctorName: string;
}

export default function DashboardPage() {
  const [stats, setStats] = useState<Stats>({
    patients: 0,
    doctors: 0,
    appointments: 0,
    departments: 0,
    revenue: 0,
  });

  const [recentPatients, setRecentPatients] = useState<RecentPatient[]>([]);
  const [recentAppointments, setRecentAppointments] = useState<RecentAppointment[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadDashboard() {
      try {
        setLoading(true);
        const data = await fetchAPI("/api/dashboard");
        setStats(data.stats);
        setRecentPatients(data.recentPatients);
        setRecentAppointments(data.recentAppointments);
      } catch (err) {
        console.error("Error loading dashboard data:", err);
      } finally {
        setLoading(false);
      }
    }
    loadDashboard();
  }, []);

  return (
    <main className="p-6 bg-background min-h-screen">
      <h1 className="text-3xl font-bold mb-6 text-foreground">Hospital Overview</h1>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-6 mb-10">
        <StatCard
          title="Total Patients"
          value={stats.patients}
          subtitle="Registered patients"
          icon={<User className="text-blue-500 w-6 h-6" />}
        />
        <StatCard
          title="Active Doctors"
          value={stats.doctors}
          subtitle="Available doctors"
          icon={<Stethoscope className="text-green-500 w-6 h-6" />}
        />
        <StatCard
          title="Appointments"
          value={stats.appointments}
          subtitle="Total appointments"
          icon={<Calendar className="text-purple-500 w-6 h-6" />}
        />
        <StatCard
          title="Departments"
          value={stats.departments}
          subtitle="Ongoing departments"
          icon={<Building2 className="text-orange-500 w-6 h-6" />}
        />
        <StatCard
          title="Total Revenue"
          value={`₹${stats.revenue.toLocaleString()}`}
          subtitle="All billing records"
          icon={<DollarSign className="text-emerald-500 w-6 h-6" />}
        />
      </div>

      {/* Recent Activities */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Recent Patients */}
        <div className="bg-white border rounded-xl shadow-sm p-5">
          <h2 className="text-lg font-semibold mb-4 text-foreground">Recently Added Patients</h2>
          {recentPatients.length > 0 ? (
            <ul className="space-y-3">
              {recentPatients.map((p, i) => (
                <li key={i} className="flex justify-between text-sm border-b pb-2">
                  <div>
                    <p className="font-medium text-foreground">{p.name}</p>
                    <p className="text-muted-foreground text-xs">{p.department}</p>
                  </div>
                  <p className="text-xs text-gray-500">{p.admissionDate}</p>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-muted-foreground text-sm">No recent patients</p>
          )}
        </div>

        {/* Recent Appointments */}
        <div className="bg-white border rounded-xl shadow-sm p-5">
          <h2 className="text-lg font-semibold mb-4 text-foreground">Recent Appointments</h2>
          {recentAppointments.length > 0 ? (
            <ul className="space-y-3">
              {recentAppointments.map((a, i) => (
                <li key={i} className="flex justify-between text-sm border-b pb-2">
                  <div>
                    <p className="font-medium text-foreground">
                      {a.patientName} → {a.doctorName}
                    </p>
                    <p className="text-muted-foreground text-xs">
                      {a.date} | {a.time}
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-muted-foreground text-sm">No recent appointments</p>
          )}
        </div>
      </div>
    </main>
  );
}

function StatCard({
  title,
  value,
  subtitle,
  icon,
}: {
  title: string;
  value: string | number;
  subtitle: string;
  icon: React.ReactNode;
}) {
  return (
    <div className="bg-white rounded-xl shadow-sm p-5 flex items-center justify-between border">
      <div>
        <h2 className="text-sm font-medium text-gray-600">{title}</h2>
        <p className="text-3xl font-bold text-gray-900 mt-1">{value}</p>
        <p className="text-xs text-gray-500 mt-1">{subtitle}</p>
      </div>
      <div className="p-3 bg-gray-50 rounded-lg">{icon}</div>
    </div>
  );
}
