"use client"

import type React from "react"

import { useState } from "react"
import { Save, Moon, Sun } from "lucide-react"
import { fetchAPI } from "../../../lib/api"

export default function SettingsPage() {
  const [profile, setProfile] = useState({
    name: "Dr. Alex Carter",
    email: "alex.carter@hospital.com",
    password: "",
    confirmPassword: "",
  })
  const [darkMode, setDarkMode] = useState(false)
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState("")

  const handleProfileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target
    setProfile((prev) => ({ ...prev, [name]: value }))
  }

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault()
    if (profile.password && profile.password !== profile.confirmPassword) {
      setMessage("Passwords do not match")
      return
    }

    setLoading(true)
    try {
      await fetchAPI("/api/settings", {
        method: "PUT",
        body: JSON.stringify({
          name: profile.name,
          email: profile.email,
          password: profile.password || undefined,
        }),
      })
      setMessage("Profile updated successfully")
      setProfile((prev) => ({ ...prev, password: "", confirmPassword: "" }))
    } catch (error) {
      setMessage("Failed to update profile")
      console.error("Error updating profile:", error)
    } finally {
      setLoading(false)
    }
  }

  const handleThemeToggle = async () => {
    const newDarkMode = !darkMode
    setDarkMode(newDarkMode)
    document.documentElement.classList.toggle("dark", newDarkMode)
    try {
      await fetchAPI("/api/settings/theme", {
        method: "PUT",
        body: JSON.stringify({ darkMode: newDarkMode }),
      })
    } catch (error) {
      console.error("Error updating theme:", error)
    }
  }

  return (
    <div className="p-6 md:p-8 max-w-2xl mx-auto">
      <h1 className="text-3xl font-bold text-foreground mb-8">Settings</h1>

      {/* Profile Section */}
      <div className="bg-card border border-border rounded-lg p-6 mb-8">
        <h2 className="text-xl font-semibold text-foreground mb-6">User Profile</h2>
        <form onSubmit={handleSaveProfile} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-foreground mb-2">Full Name</label>
            <input
              type="text"
              name="name"
              value={profile.name}
              onChange={handleProfileChange}
              className="w-full px-4 py-2 border border-border rounded-lg bg-input text-foreground focus:outline-none focus:ring-2 focus:ring-primary/50"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-foreground mb-2">Email</label>
            <input
              type="email"
              name="email"
              value={profile.email}
              onChange={handleProfileChange}
              className="w-full px-4 py-2 border border-border rounded-lg bg-input text-foreground focus:outline-none focus:ring-2 focus:ring-primary/50"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-foreground mb-2">New Password (optional)</label>
            <input
              type="password"
              name="password"
              value={profile.password}
              onChange={handleProfileChange}
              className="w-full px-4 py-2 border border-border rounded-lg bg-input text-foreground focus:outline-none focus:ring-2 focus:ring-primary/50"
              placeholder="Leave blank to keep current password"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-foreground mb-2">Confirm Password</label>
            <input
              type="password"
              name="confirmPassword"
              value={profile.confirmPassword}
              onChange={handleProfileChange}
              className="w-full px-4 py-2 border border-border rounded-lg bg-input text-foreground focus:outline-none focus:ring-2 focus:ring-primary/50"
              placeholder="Confirm new password"
            />
          </div>

          {message && (
            <div
              className={`p-3 rounded-lg text-sm ${
                message.includes("successfully") ? "bg-accent/20 text-accent" : "bg-destructive/20 text-destructive"
              }`}
            >
              {message}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="flex items-center gap-2 px-6 py-2 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-colors disabled:opacity-50"
          >
            <Save className="w-4 h-4" />
            {loading ? "Saving..." : "Save Changes"}
          </button>
        </form>
      </div>

      {/* Theme Section */}
      <div className="bg-card border border-border rounded-lg p-6">
        <h2 className="text-xl font-semibold text-foreground mb-6">Appearance</h2>
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm font-medium text-foreground">Dark Mode</p>
            <p className="text-sm text-muted-foreground">Toggle between light and dark theme</p>
          </div>
          <button
            onClick={handleThemeToggle}
            className={`relative inline-flex h-8 w-14 items-center rounded-full transition-colors ${
              darkMode ? "bg-primary" : "bg-muted"
            }`}
          >
            <span
              className={`inline-block h-6 w-6 transform rounded-full bg-white transition-transform ${
                darkMode ? "translate-x-7" : "translate-x-1"
              }`}
            >
              {darkMode ? (
                <Moon className="w-4 h-4 text-primary m-1" />
              ) : (
                <Sun className="w-4 h-4 text-yellow-500 m-1" />
              )}
            </span>
          </button>
        </div>
      </div>
    </div>
  )
}
