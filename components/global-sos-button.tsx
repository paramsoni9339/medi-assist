"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { SOSEmergencyMap } from "@/components/sos-emergency-map"
import { AlertTriangle } from "lucide-react"

interface GlobalSOSButtonProps {
  className?: string
}

export function GlobalSOSButton({ className = "" }: GlobalSOSButtonProps) {
  const [isSOSOpen, setIsSOSOpen] = useState(false)

  return (
    <>
      {/* Floating SOS Button */}
      <Button
        onClick={() => setIsSOSOpen(true)}
        data-sos-button
        className={`fixed bottom-6 right-6 z-50 h-16 w-16 rounded-full bg-red-600 hover:bg-red-700 text-white shadow-2xl hover:shadow-red-500/25 transition-all duration-300 animate-pulse ${className}`}
        size="lg"
      >
        <AlertTriangle className="h-8 w-8" />
      </Button>

      {/* SOS Emergency Map */}
      <SOSEmergencyMap 
        isOpen={isSOSOpen} 
        onClose={() => setIsSOSOpen(false)}
        onBookEmergency={(hospital) => {
          console.log("Emergency booking for:", hospital.name)
        }}
        onAppointmentBooked={() => {
          console.log("Emergency appointment booked!")
        }}
      />
    </>
  )
}
