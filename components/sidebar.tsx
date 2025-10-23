"use client"

import { useRouter, usePathname } from "next/navigation"
import {
  LayoutDashboard,
  Users,
  Calendar,
  Stethoscope,
  Building2,
  CreditCard,
  FileText,
  ChevronLeft,
  ChevronRight,
} from "lucide-react"
import { cn } from "../lib/utils"

interface SidebarProps {
  isOpen: boolean
  onToggle: () => void
}

const navItems = [
  { icon: LayoutDashboard, label: "Dashboard", href: "/dashboard" },
  { icon: Users, label: "Patients", href: "/dashboard/patients" },
  { icon: Calendar, label: "Appointments", href: "/dashboard/appointments" },
  { icon: Stethoscope, label: "Doctors", href: "/dashboard/doctors" },
  { icon: Building2, label: "Departments", href: "/dashboard/departments" },
  { icon: CreditCard, label: "Billing", href: "/dashboard/billing" },
  { icon: FileText, label: "Reports", href: "/dashboard/reports" },
]

export default function Sidebar({ isOpen, onToggle }: SidebarProps) {
  const router = useRouter()
  const pathname = usePathname()

  const handleNavigation = (href: string) => {
    router.push(href)
  }

  return (
    <>
      {/* Sidebar */}
      <aside
        className={cn(
          "bg-sidebar border-r border-sidebar-border transition-all duration-300 flex flex-col",
          isOpen ? "w-64" : "w-20",
        )}
      >
        {/* Header */}
        <div className="p-4 border-b border-sidebar-border flex items-center justify-between">
          {isOpen && <h2 className="text-lg font-bold text-sidebar-foreground">HMS</h2>}
          <button onClick={onToggle} className="p-1 hover:bg-sidebar-accent rounded-lg transition-colors">
            {isOpen ? (
              <ChevronLeft className="w-5 h-5 text-sidebar-foreground" />
            ) : (
              <ChevronRight className="w-5 h-5 text-sidebar-foreground" />
            )}
          </button>
        </div>

        {/* Navigation */}
        <nav className="flex-1 p-4 space-y-2">
          {navItems.map((item) => {
            const isActive = pathname === item.href || (item.href === "/dashboard" && pathname === "/dashboard")
            return (
              <button
                key={item.label}
                onClick={() => handleNavigation(item.href)}
                className={cn(
                  "w-full flex items-center gap-3 px-3 py-2 rounded-lg transition-colors",
                  isActive
                    ? "bg-sidebar-primary text-sidebar-primary-foreground"
                    : "text-sidebar-foreground hover:bg-sidebar-accent",
                )}
              >
                <item.icon className="w-5 h-5 flex-shrink-0" />
                {isOpen && <span className="text-sm font-medium">{item.label}</span>}
              </button>
            )
          })}
        </nav>

        {/* User Card */}
        <div className="p-4 border-t border-sidebar-border">
          <div className={cn("flex items-center gap-3", !isOpen && "justify-center")}>
            <div className="w-10 h-10 rounded-full bg-sidebar-primary flex items-center justify-center flex-shrink-0">
              <span className="text-sidebar-primary-foreground font-bold text-sm">AC</span>
            </div>
            {isOpen && (
              <div className="min-w-0">
                <p className="text-sm font-semibold text-sidebar-foreground truncate">Dr. Alex Carter</p>
                <p className="text-xs text-sidebar-foreground/60 truncate">Administrator</p>
              </div>
            )}
          </div>
        </div>
      </aside>
    </>
  )
}
