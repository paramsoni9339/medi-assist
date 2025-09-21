"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"
import { 
  Calendar, 
  Clock, 
  MapPin, 
  User, 
  Star, 
  Phone, 
  Video, 
  CreditCard,
  DollarSign,
  AlertCircle,
  CheckCircle,
  XCircle,
  Plus,
  Edit,
  Trash2,
  Search,
  Filter
} from "lucide-react"
import { format, addDays, isAfter, isBefore, startOfDay } from "date-fns"
import { useToast } from "@/hooks/use-toast"

interface Doctor {
  id: string
  name: string
  specialty: string
  rating: number
  location: string
  distance: string
  fee: number
  availableSlots: string[]
  image: string
  consultationType: "in-person" | "video" | "both"
}

interface Appointment {
  id: string
  doctorId: string
  doctorName: string
  doctorSpecialty: string
  doctorImage: string
  date: string
  time: string
  location: string
  fee: number
  status: "upcoming" | "completed" | "cancelled" | "rescheduled"
  paymentStatus: "paid" | "pending" | "due"
  consultationType: "in-person" | "video"
  reason?: string
  notes?: string
  createdAt: Date
  isEmergency?: boolean
  triageLevel?: "Emergency" | "Urgent" | "Non-urgent"
  emergencyType?: string
}

interface PaymentMethod {
  id: string
  type: "card" | "bank" | "wallet"
  last4: string
  brand?: string
  isDefault: boolean
}

export function AppointmentManagement() {
  const [activeTab, setActiveTab] = useState<"upcoming" | "past" | "book">("upcoming")
  const [appointments, setAppointments] = useState<Appointment[]>([])
  const [doctors, setDoctors] = useState<Doctor[]>([])
  const [isBookingOpen, setIsBookingOpen] = useState(false)
  const [isPaymentOpen, setIsPaymentOpen] = useState(false)
  const [selectedAppointment, setSelectedAppointment] = useState<Appointment | null>(null)
  const [searchQuery, setSearchQuery] = useState("")
  const [filterStatus, setFilterStatus] = useState<string>("all")
  const { toast } = useToast()

  // Mock data
  useEffect(() => {
    setDoctors([
      {
        id: "1",
        name: "Dr. Michael Chen",
        specialty: "Cardiologist",
        rating: 4.9,
        location: "Heart Center Medical Plaza, Room 205",
        distance: "2.3 miles",
        fee: 250,
        availableSlots: ["9:00 AM", "10:30 AM", "2:15 PM", "4:00 PM"],
        image: "/placeholder.svg?height=80&width=80&text=MC",
        consultationType: "both"
      },
      {
        id: "2",
        name: "Dr. Emily Rodriguez",
        specialty: "Dermatologist",
        rating: 4.8,
        location: "Skin Health Clinic, Room 102",
        distance: "1.8 miles",
        fee: 180,
        availableSlots: ["8:30 AM", "11:00 AM", "1:30 PM", "3:45 PM"],
        image: "/placeholder.svg?height=80&width=80&text=ER",
        consultationType: "both"
      },
      {
        id: "3",
        name: "Dr. James Wilson",
        specialty: "General Practice",
        rating: 4.7,
        location: "Family Health Center, Room 301",
        distance: "0.9 miles",
        fee: 150,
        availableSlots: ["9:30 AM", "11:30 AM", "2:00 PM", "4:30 PM"],
        image: "/placeholder.svg?height=80&width=80&text=JW",
        consultationType: "in-person"
      }
    ])

    setAppointments([
      {
        id: "1",
        doctorId: "1",
        doctorName: "Dr. Michael Chen",
        doctorSpecialty: "Cardiologist",
        doctorImage: "/placeholder.svg?height=80&width=80&text=MC",
        date: "2024-02-15",
        time: "10:30 AM",
        location: "Heart Center Medical Plaza, Room 205",
        fee: 250,
        status: "upcoming",
        paymentStatus: "paid",
        consultationType: "in-person",
        reason: "Annual heart checkup",
        createdAt: new Date("2024-01-15")
      },
      {
        id: "2",
        doctorId: "2",
        doctorName: "Dr. Emily Rodriguez",
        doctorSpecialty: "Dermatologist",
        doctorImage: "/placeholder.svg?height=80&width=80&text=ER",
        date: "2024-01-20",
        time: "2:15 PM",
        location: "Skin Health Clinic, Room 102",
        fee: 180,
        status: "completed",
        paymentStatus: "paid",
        consultationType: "video",
        reason: "Skin rash consultation",
        createdAt: new Date("2024-01-10")
      },
      {
        id: "3",
        doctorId: "3",
        doctorName: "Dr. James Wilson",
        doctorSpecialty: "General Practice",
        doctorImage: "/placeholder.svg?height=80&width=80&text=JW",
        date: "2024-02-20",
        time: "9:30 AM",
        location: "Family Health Center, Room 301",
        fee: 150,
        status: "upcoming",
        paymentStatus: "pending",
        consultationType: "in-person",
        reason: "Follow-up visit",
        createdAt: new Date("2024-01-25")
      },
      {
        id: "emergency-1",
        doctorId: "emergency",
        doctorName: "Emergency Department",
        doctorSpecialty: "Emergency Medicine",
        doctorImage: "/placeholder.svg?height=80&width=80&text=ED",
        date: new Date().toISOString().split('T')[0],
        time: "Immediate",
        location: "Lilavati Hospital & Research Centre",
        fee: 0,
        status: "upcoming",
        paymentStatus: "pending",
        consultationType: "in-person",
        reason: "Cardiac Emergency - Chest pain and shortness of breath",
        createdAt: new Date(),
        isEmergency: true,
        triageLevel: "Emergency",
        emergencyType: "cardiac"
      }
    ])
  }, [])

  const filteredAppointments = appointments.filter(appointment => {
    const matchesSearch = appointment.doctorName.toLowerCase().includes(searchQuery.toLowerCase()) ||
                        appointment.doctorSpecialty.toLowerCase().includes(searchQuery.toLowerCase())
    const matchesStatus = filterStatus === "all" || appointment.status === filterStatus
    return matchesSearch && matchesStatus
  })

  const upcomingAppointments = filteredAppointments.filter(apt => 
    apt.status === "upcoming" && isAfter(new Date(apt.date), startOfDay(new Date()))
  )

  const pastAppointments = filteredAppointments.filter(apt => 
    apt.status === "completed" || isBefore(new Date(apt.date), startOfDay(new Date()))
  )

  const handleCancelAppointment = (appointmentId: string) => {
    setAppointments(prev => prev.map(apt => 
      apt.id === appointmentId ? { ...apt, status: "cancelled" as const } : apt
    ))
    toast({
      title: "Appointment Cancelled",
      description: "Your appointment has been cancelled successfully."
    })
  }

  const handleRescheduleAppointment = (appointmentId: string) => {
    // In a real app, this would open a rescheduling dialog
    toast({
      title: "Reschedule Appointment",
      description: "Rescheduling functionality would be implemented here."
    })
  }

  const handlePayment = (appointment: Appointment) => {
    setSelectedAppointment(appointment)
    setIsPaymentOpen(true)
  }

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "upcoming": return <Clock className="h-4 w-4 text-blue-500" />
      case "completed": return <CheckCircle className="h-4 w-4 text-green-500" />
      case "cancelled": return <XCircle className="h-4 w-4 text-red-500" />
      case "rescheduled": return <Edit className="h-4 w-4 text-yellow-500" />
      default: return <AlertCircle className="h-4 w-4 text-gray-500" />
    }
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case "upcoming": return "bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200"
      case "completed": return "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200"
      case "cancelled": return "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200"
      case "rescheduled": return "bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200"
      default: return "bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-200"
    }
  }

  const getPaymentStatusColor = (status: string) => {
    switch (status) {
      case "paid": return "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200"
      case "pending": return "bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200"
      case "due": return "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200"
      default: return "bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-200"
    }
  }

  const renderAppointmentCard = (appointment: Appointment) => (
    <Card key={appointment.id} className={`hover:shadow-md transition-shadow ${appointment.isEmergency ? 'border-red-300 bg-red-50 dark:bg-red-950/20' : ''}`}>
      <CardContent className="p-6">
        <div className="flex items-start gap-4">
          <div className={`w-16 h-16 rounded-full flex items-center justify-center flex-shrink-0 ${appointment.isEmergency ? 'bg-red-100' : 'bg-primary/10'}`}>
            {appointment.isEmergency ? (
              <AlertCircle className="h-8 w-8 text-red-600" />
            ) : (
              <User className="h-8 w-8 text-primary" />
            )}
          </div>
          
          <div className="flex-1">
            <div className="flex items-start justify-between mb-2">
              <div>
                <h3 className="font-semibold">{appointment.doctorName}</h3>
                <p className="text-sm text-muted-foreground">{appointment.doctorSpecialty}</p>
                {appointment.isEmergency && (
                  <div className="flex items-center gap-2 mt-1">
                    <Badge className="bg-red-600 text-white text-xs">
                      EMERGENCY
                    </Badge>
                    <Badge variant="outline" className="text-xs border-red-300 text-red-600">
                      Triage: {appointment.triageLevel}
                    </Badge>
                  </div>
                )}
              </div>
              <div className="flex items-center gap-2">
                <Badge className={getStatusColor(appointment.status)}>
                  {getStatusIcon(appointment.status)}
                  <span className="ml-1 capitalize">{appointment.status}</span>
                </Badge>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <Calendar className="h-4 w-4" />
                <span>{format(new Date(appointment.date), "MMM do, yyyy")}</span>
              </div>
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <Clock className="h-4 w-4" />
                <span>{appointment.time}</span>
              </div>
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                {appointment.consultationType === "video" ? (
                  <Video className="h-4 w-4" />
                ) : (
                  <MapPin className="h-4 w-4" />
                )}
                <span>{appointment.consultationType === "video" ? "Video Call" : appointment.location}</span>
              </div>
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <DollarSign className="h-4 w-4" />
                <span>{appointment.isEmergency ? "Emergency (No Fee)" : `$${appointment.fee}`}</span>
              </div>
            </div>

            {appointment.reason && (
              <p className="text-sm text-muted-foreground mb-4">
                <strong>Reason:</strong> {appointment.reason}
              </p>
            )}

            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                {!appointment.isEmergency && (
                  <Badge className={getPaymentStatusColor(appointment.paymentStatus)}>
                    <CreditCard className="h-3 w-3 mr-1" />
                    {appointment.paymentStatus}
                  </Badge>
                )}
                {appointment.paymentStatus === "pending" && !appointment.isEmergency && (
                  <Button 
                    size="sm" 
                    onClick={() => handlePayment(appointment)}
                    className="ml-2"
                  >
                    Pay Now
                  </Button>
                )}
                {appointment.isEmergency && (
                  <Badge className="bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200">
                    <AlertCircle className="h-3 w-3 mr-1" />
                    Emergency Priority
                  </Badge>
                )}
              </div>

              {appointment.status === "upcoming" && (
                <div className="flex gap-2">
                  {!appointment.isEmergency && (
                    <>
                      <Button 
                        size="sm" 
                        variant="outline"
                        onClick={() => handleRescheduleAppointment(appointment.id)}
                      >
                        Reschedule
                      </Button>
                      <Button 
                        size="sm" 
                        variant="destructive"
                        onClick={() => handleCancelAppointment(appointment.id)}
                      >
                        Cancel
                      </Button>
                    </>
                  )}
                  {appointment.isEmergency && (
                    <Button 
                      size="sm" 
                      variant="destructive"
                      className="bg-red-600 hover:bg-red-700"
                    >
                      <AlertCircle className="h-3 w-3 mr-1" />
                      Emergency Active
                    </Button>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  )

  const renderUpcomingAppointments = () => (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold">Upcoming Appointments</h2>
        <Button onClick={() => setActiveTab("book")}>
          <Plus className="h-4 w-4 mr-2" />
          Book New Appointment
        </Button>
      </div>

      <div className="flex gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search doctors or specialties..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10"
          />
        </div>
        <Select value={filterStatus} onValueChange={setFilterStatus}>
          <SelectTrigger className="w-48">
            <Filter className="h-4 w-4 mr-2" />
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Status</SelectItem>
            <SelectItem value="upcoming">Upcoming</SelectItem>
            <SelectItem value="completed">Completed</SelectItem>
            <SelectItem value="cancelled">Cancelled</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="space-y-4">
        {upcomingAppointments.length > 0 ? (
          upcomingAppointments.map(renderAppointmentCard)
        ) : (
          <Card>
            <CardContent className="p-8 text-center">
              <Calendar className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-lg font-semibold mb-2">No upcoming appointments</h3>
              <p className="text-muted-foreground mb-4">
                You don't have any upcoming appointments scheduled.
              </p>
              <Button onClick={() => setActiveTab("book")}>
                <Plus className="h-4 w-4 mr-2" />
                Book an Appointment
              </Button>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  )

  const renderPastAppointments = () => (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold">Past Appointments</h2>
      
      <div className="flex gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search past appointments..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10"
          />
        </div>
        <Select value={filterStatus} onValueChange={setFilterStatus}>
          <SelectTrigger className="w-48">
            <Filter className="h-4 w-4 mr-2" />
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Status</SelectItem>
            <SelectItem value="completed">Completed</SelectItem>
            <SelectItem value="cancelled">Cancelled</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="space-y-4">
        {pastAppointments.length > 0 ? (
          pastAppointments.map(renderAppointmentCard)
        ) : (
          <Card>
            <CardContent className="p-8 text-center">
              <Calendar className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-lg font-semibold mb-2">No past appointments</h3>
              <p className="text-muted-foreground">
                Your appointment history will appear here.
              </p>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  )

  const renderBookAppointment = () => (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold">Book an Appointment</h2>
        <Button variant="outline" onClick={() => setActiveTab("upcoming")}>
          View My Appointments
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {doctors.map((doctor) => (
          <Card key={doctor.id} className="hover:shadow-md transition-shadow cursor-pointer">
            <CardContent className="p-6">
              <div className="flex items-start gap-4 mb-4">
                <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
                  <User className="h-8 w-8 text-primary" />
                </div>
                <div className="flex-1">
                  <h3 className="font-semibold">{doctor.name}</h3>
                  <p className="text-sm text-muted-foreground">{doctor.specialty}</p>
                  <div className="flex items-center gap-1 mt-1">
                    <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                    <span className="text-sm font-medium">{doctor.rating}</span>
                  </div>
                </div>
              </div>

              <div className="space-y-2 mb-4">
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <MapPin className="h-4 w-4" />
                  <span>{doctor.location}</span>
                </div>
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <DollarSign className="h-4 w-4" />
                  <span>${doctor.fee} consultation fee</span>
                </div>
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  {doctor.consultationType === "video" ? (
                    <Video className="h-4 w-4" />
                  ) : doctor.consultationType === "in-person" ? (
                    <MapPin className="h-4 w-4" />
                  ) : (
                    <Phone className="h-4 w-4" />
                  )}
                  <span className="capitalize">{doctor.consultationType.replace("-", " ")}</span>
                </div>
              </div>

              <div className="flex flex-wrap gap-2 mb-4">
                {doctor.availableSlots.slice(0, 3).map((slot) => (
                  <Badge key={slot} variant="secondary" className="text-xs">
                    {slot}
                  </Badge>
                ))}
                {doctor.availableSlots.length > 3 && (
                  <Badge variant="outline" className="text-xs">
                    +{doctor.availableSlots.length - 3} more
                  </Badge>
                )}
              </div>

              <Button className="w-full" onClick={() => setIsBookingOpen(true)}>
                Book Appointment
              </Button>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  )

  const renderPaymentDialog = () => (
    <Dialog open={isPaymentOpen} onOpenChange={setIsPaymentOpen}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Payment</DialogTitle>
        </DialogHeader>
        {selectedAppointment && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <span>Appointment with {selectedAppointment.doctorName}</span>
              <span className="font-semibold">${selectedAppointment.fee}</span>
            </div>
            <div className="space-y-2">
              <Label>Payment Method</Label>
              <Select>
                <SelectTrigger>
                  <SelectValue placeholder="Select payment method" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="card">Credit/Debit Card</SelectItem>
                  <SelectItem value="bank">Bank Transfer</SelectItem>
                  <SelectItem value="wallet">Digital Wallet</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <Button className="w-full" onClick={() => {
              setIsPaymentOpen(false)
              toast({
                title: "Payment Successful",
                description: "Your payment has been processed successfully."
              })
            }}>
              Pay ${selectedAppointment.fee}
            </Button>
          </div>
        )}
      </DialogContent>
    </Dialog>
  )

  return (
    <div className="max-w-6xl mx-auto p-6">
      <div className="mb-6">
        <h1 className="text-3xl font-bold">My Appointments</h1>
        <p className="text-muted-foreground">Manage your healthcare appointments</p>
      </div>

      <Tabs value={activeTab} onValueChange={(value) => setActiveTab(value as any)}>
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="upcoming">Upcoming</TabsTrigger>
          <TabsTrigger value="past">Past</TabsTrigger>
          <TabsTrigger value="book">Book New</TabsTrigger>
        </TabsList>
        
        <TabsContent value="upcoming" className="mt-6">
          {renderUpcomingAppointments()}
        </TabsContent>
        <TabsContent value="past" className="mt-6">
          {renderPastAppointments()}
        </TabsContent>
        <TabsContent value="book" className="mt-6">
          {renderBookAppointment()}
        </TabsContent>
      </Tabs>

      {renderPaymentDialog()}
    </div>
  )
}
