"use client"

import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { 
  Calendar, 
  Clock, 
  MapPin, 
  Phone, 
  Navigation,
  AlertTriangle,
  Heart,
  Activity,
  User
} from "lucide-react"

interface Appointment {
  id: string
  hospitalName: string
  address: string
  date: string
  time: string
  doctor: string
  specialty: string
  type: "emergency" | "routine" | "follow-up"
  status: "confirmed" | "pending" | "completed"
  phone: string
  eta: string
  distance: string
  notes?: string
}

interface UpcomingAppointmentsProps {
  appointments: Appointment[]
  onCancelAppointment: (id: string) => void
  onRescheduleAppointment: (id: string) => void
}

export function UpcomingAppointments({ 
  appointments, 
  onCancelAppointment, 
  onRescheduleAppointment 
}: UpcomingAppointmentsProps) {
  const [selectedAppointment, setSelectedAppointment] = useState<Appointment | null>(null)

  const getTypeColor = (type: string) => {
    switch (type) {
      case "emergency": return "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200"
      case "routine": return "bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200"
      case "follow-up": return "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200"
      default: return "bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-200"
    }
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case "confirmed": return "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200"
      case "pending": return "bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200"
      case "completed": return "bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200"
      default: return "bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-200"
    }
  }

  const upcomingAppointments = appointments.filter(apt => 
    apt.status !== "completed" && new Date(apt.date + " " + apt.time) > new Date()
  )

  if (upcomingAppointments.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Calendar className="h-5 w-5" />
            Upcoming Appointments
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-center py-8">
            <Calendar className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
            <h3 className="text-lg font-semibold mb-2">No Upcoming Appointments</h3>
            <p className="text-muted-foreground">
              Your emergency appointments will appear here once booked.
            </p>
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-bold flex items-center gap-2">
          <Calendar className="h-6 w-6" />
          Upcoming Appointments
        </h2>
        <Badge variant="secondary">{upcomingAppointments.length} appointments</Badge>
      </div>

      <div className="space-y-3">
        {upcomingAppointments.map((appointment) => (
          <Card 
            key={appointment.id}
            className={`cursor-pointer transition-all hover:shadow-md ${
              appointment.type === "emergency" ? "border-red-200 dark:border-red-800" : ""
            }`}
            onClick={() => setSelectedAppointment(appointment)}
          >
            <CardContent className="p-4">
              <div className="flex items-start justify-between mb-3">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <h4 className="font-semibold">{appointment.hospitalName}</h4>
                    <Badge className={getTypeColor(appointment.type)}>
                      {appointment.type.toUpperCase()}
                    </Badge>
                    <Badge className={getStatusColor(appointment.status)}>
                      {appointment.status}
                    </Badge>
                  </div>
                  <p className="text-sm text-muted-foreground mb-2">{appointment.address}</p>
                </div>
                {appointment.type === "emergency" && (
                  <AlertTriangle className="h-5 w-5 text-red-500 flex-shrink-0" />
                )}
              </div>

              <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-3">
                <div className="flex items-center gap-2 text-sm">
                  <Calendar className="h-4 w-4 text-blue-500" />
                  <span>{appointment.date}</span>
                </div>
                <div className="flex items-center gap-2 text-sm">
                  <Clock className="h-4 w-4 text-green-500" />
                  <span>{appointment.time}</span>
                </div>
                <div className="flex items-center gap-2 text-sm">
                  <User className="h-4 w-4 text-purple-500" />
                  <span>{appointment.doctor}</span>
                </div>
                <div className="flex items-center gap-2 text-sm">
                  <Activity className="h-4 w-4 text-orange-500" />
                  <span>{appointment.specialty}</span>
                </div>
              </div>

              {appointment.type === "emergency" && (
                <div className="bg-red-50 dark:bg-red-950/20 border border-red-200 dark:border-red-800 rounded-lg p-3 mb-3">
                  <div className="flex items-center gap-2 mb-2">
                    <AlertTriangle className="h-4 w-4 text-red-500" />
                    <span className="font-semibold text-red-700 dark:text-red-300">Emergency Details</span>
                  </div>
                  <div className="grid grid-cols-2 gap-2 text-sm">
                    <div className="flex items-center gap-2">
                      <Navigation className="h-3 w-3" />
                      <span>Distance: {appointment.distance}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Clock className="h-3 w-3" />
                      <span>ETA: {appointment.eta}</span>
                    </div>
                  </div>
                </div>
              )}

              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <Phone className="h-3 w-3" />
                  <span>{appointment.phone}</span>
                </div>
                <div className="flex gap-2">
                  <Button 
                    size="sm" 
                    variant="outline"
                    onClick={(e) => {
                      e.stopPropagation()
                      onRescheduleAppointment(appointment.id)
                    }}
                  >
                    Reschedule
                  </Button>
                  <Button 
                    size="sm" 
                    variant="destructive"
                    onClick={(e) => {
                      e.stopPropagation()
                      onCancelAppointment(appointment.id)
                    }}
                  >
                    Cancel
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Emergency Quick Actions */}
      {upcomingAppointments.some(apt => apt.type === "emergency") && (
        <Card className="border-red-200 dark:border-red-800 bg-red-50 dark:bg-red-950/20">
          <CardHeader>
            <CardTitle className="text-red-700 dark:text-red-300 flex items-center gap-2">
              <AlertTriangle className="h-5 w-5" />
              Emergency Actions
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              <Button variant="destructive" className="h-12">
                <Phone className="h-4 w-4 mr-2" />
                Call Hospital
              </Button>
              <Button variant="outline" className="h-12 border-red-300 text-red-700 hover:bg-red-100">
                <Navigation className="h-4 w-4 mr-2" />
                Get Directions
              </Button>
              <Button variant="outline" className="h-12 border-red-300 text-red-700 hover:bg-red-100">
                <Heart className="h-4 w-4 mr-2" />
                Share Status
              </Button>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}