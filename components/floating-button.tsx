"use client"

import { Plus } from "lucide-react"

interface FloatingButtonProps {
  onClick?: () => void
}

export default function FloatingButton({ onClick }: FloatingButtonProps) {
  return (
    <button
      onClick={onClick}
      className="fixed bottom-8 right-8 w-14 h-14 bg-primary text-primary-foreground rounded-full shadow-lg hover:shadow-xl hover:bg-primary/90 transition-all flex items-center justify-center"
    >
      <Plus className="w-6 h-6" />
    </button>
  )
}
