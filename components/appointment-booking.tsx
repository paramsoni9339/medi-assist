"use client"

import { useState } from "react"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Clock, MapPin, User, Star, Search, Loader2 } from "lucide-react"
import { format, addDays } from "date-fns"
import { useToast } from "@/hooks/use-toast"

interface Doctor {
  id: string
  name: string
  specialty: string
  rating: number
  location: string
  distance: string
  availableSlots: string[]
  image: string
}

interface AppointmentBookingProps {
  isOpen: boolean
  onClose: () => void
  onAppointmentBooked?: () => void
}

export function AppointmentBooking({ isOpen, onClose, onAppointmentBooked }: AppointmentBookingProps) {
  const [step, setStep] = useState<"search" | "select" | "book">("search")
  const [searchQuery, setSearchQuery] = useState("")
  const [selectedSpecialty, setSelectedSpecialty] = useState("all")
  const [selectedDoctor, setSelectedDoctor] = useState<Doctor | null>(null)
  const [selectedDate, setSelectedDate] = useState("")
  const [selectedTime, setSelectedTime] = useState("")
  const [appointmentReason, setAppointmentReason] = useState("")
  const [isBooking, setIsBooking] = useState(false)
  const { toast } = useToast()

  // Mock doctors data
  const doctors: Doctor[] = [
    {
      id: "1",
      name: "Dr. Michael Chen",
      specialty: "Cardiologist",
      rating: 4.9,
      location: "Heart Center Medical Plaza, Room 205",
      distance: "2.3 miles",
      availableSlots: ["9:00 AM", "10:30 AM", "2:15 PM", "4:00 PM"],
      image: "/placeholder.svg?height=80&width=80&text=MC",
    },
    {
      id: "2",
      name: "Dr. Emily Rodriguez",
      specialty: "Dermatologist",
      rating: 4.8,
      location: "Skin Health Clinic, Room 102",
      distance: "1.8 miles",
      availableSlots: ["8:30 AM", "11:00 AM", "1:30 PM", "3:45 PM"],
      image: "/placeholder.svg?height=80&width=80&text=ER",
    },
    {
      id: "3",
      name: "Dr. James Wilson",
      specialty: "General Practice",
      rating: 4.7,
      location: "Family Health Center, Room 301",
      distance: "0.9 miles",
      availableSlots: ["9:30 AM", "11:30 AM", "2:00 PM", "4:30 PM"],
      image: "/placeholder.svg?height=80&width=80&text=JW",
    },
  ]

  const specialties = [
    "General Practice",
    "Cardiologist",
    "Dermatologist",
    "Orthopedic",
    "Neurologist",
    "Pediatrician",
    "Psychiatrist",
    "Ophthalmologist",
  ]

  const filteredDoctors = doctors.filter((doctor) => {
    const matchesSearch =
      doctor.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      doctor.specialty.toLowerCase().includes(searchQuery.toLowerCase())
    const matchesSpecialty = selectedSpecialty === "all" || doctor.specialty === selectedSpecialty
    return matchesSearch && matchesSpecialty
  })

  const handleDoctorSelect = (doctor: Doctor) => {
    setSelectedDoctor(doctor)
    setStep("select")
  }

  const handleBookAppointment = async () => {
    if (!selectedDoctor || !selectedDate || !selectedTime) {
      toast({
        title: "Missing Information",
        description: "Please select a doctor, date, and time.",
        variant: "destructive",
      })
      return
    }

    setIsBooking(true)

    try {
      // Mock user ID - in real app this would come from auth context
      const userId = "sample-user-123"

      const appointmentData = {
        userId,
        doctorName: selectedDoctor.name,
        doctorSpecialty: selectedDoctor.specialty,
        appointmentDate: selectedDate,
        appointmentTime: selectedTime,
        location: selectedDoctor.location,
        reason: appointmentReason || undefined,
        status: "pending" as const,
      }

      const response = await fetch("/api/appointments", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(appointmentData),
      })

      const result = await response.json()

      if (!response.ok) {
        throw new Error(result.error || "Failed to book appointment")
      }

      toast({
        title: "Appointment Booked!",
        description: `Your appointment with ${selectedDoctor.name} has been scheduled for ${format(
          new Date(selectedDate),
          "MMMM do, yyyy",
        )} at ${selectedTime}.`,
      })

      // Call the callback to refresh appointments list
      if (onAppointmentBooked) {
        onAppointmentBooked()
      }

      onClose()
      // Reset form
      setStep("search")
      setSelectedDoctor(null)
      setSelectedDate("")
      setSelectedTime("")
      setAppointmentReason("")
    } catch (error) {
      console.error("Error booking appointment:", error)
      toast({
        title: "Booking Failed",
        description: error instanceof Error ? error.message : "Failed to book appointment. Please try again.",
        variant: "destructive",
      })
    } finally {
      setIsBooking(false)
    }
  }

  const renderSearchStep = () => (
    <div className="space-y-6">
      <div className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="search">Search for doctors or specialties</Label>
          <div className="relative">
            <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
            <Input
              id="search"
              placeholder="Search by name or specialty..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
            />
          </div>
        </div>

        <div className="space-y-2">
          <Label htmlFor="specialty">Filter by specialty</Label>
          <Select value={selectedSpecialty} onValueChange={setSelectedSpecialty}>
            <SelectTrigger>
              <SelectValue placeholder="All specialties" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All specialties</SelectItem>
              {specialties.map((specialty) => (
                <SelectItem key={specialty} value={specialty.toLowerCase()}>
                  {specialty}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="space-y-4">
        <h3 className="font-semibold">Available Doctors</h3>
        {filteredDoctors.map((doctor) => (
          <Card
            key={doctor.id}
            className="cursor-pointer hover:shadow-md transition-shadow"
            onClick={() => handleDoctorSelect(doctor)}
          >
            <CardContent className="p-4">
              <div className="flex items-start gap-4">
                <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
                  <User className="h-8 w-8 text-primary" />
                </div>
                <div className="flex-1">
                  <div className="flex items-start justify-between mb-2">
                    <div>
                      <h4 className="font-semibold">{doctor.name}</h4>
                      <p className="text-sm text-muted-foreground">{doctor.specialty}</p>
                    </div>
                    <div className="flex items-center gap-1">
                      <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                      <span className="text-sm font-medium">{doctor.rating}</span>
                    </div>
                  </div>
                  <div className="flex items-center gap-4 text-sm text-muted-foreground mb-2">
                    <div className="flex items-center gap-1">
                      <MapPin className="h-4 w-4" />
                      <span>{doctor.location}</span>
                    </div>
                    <span>{doctor.distance}</span>
                  </div>
                  <div className="flex flex-wrap gap-2">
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
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  )

  const renderSelectStep = () => (
    <div className="space-y-6">
      <Button variant="ghost" onClick={() => setStep("search")} className="p-0 h-auto">
        ← Back to search
      </Button>

      {selectedDoctor && (
        <Card>
          <CardHeader>
            <div className="flex items-start gap-4">
              <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
                <User className="h-8 w-8 text-primary" />
              </div>
              <div>
                <CardTitle>{selectedDoctor.name}</CardTitle>
                <CardDescription>{selectedDoctor.specialty}</CardDescription>
                <div className="flex items-center gap-4 text-sm text-muted-foreground mt-2">
                  <div className="flex items-center gap-1">
                    <MapPin className="h-4 w-4" />
                    <span>{selectedDoctor.location}</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                    <span>{selectedDoctor.rating}</span>
                  </div>
                </div>
              </div>
            </div>
          </CardHeader>
        </Card>
      )}

      <div className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="date">Select Date</Label>
          <Select value={selectedDate} onValueChange={setSelectedDate}>
            <SelectTrigger>
              <SelectValue placeholder="Choose a date" />
            </SelectTrigger>
            <SelectContent>
              {Array.from({ length: 7 }, (_, i) => {
                const date = addDays(new Date(), i + 1)
                const dateString = format(date, "yyyy-MM-dd")
                const displayDate = format(date, "EEEE, MMMM do")
                return (
                  <SelectItem key={dateString} value={dateString}>
                    {displayDate}
                  </SelectItem>
                )
              })}
            </SelectContent>
          </Select>
        </div>

        {selectedDate && (
          <div className="space-y-2">
            <Label>Available Times</Label>
            <div className="grid grid-cols-2 gap-2">
              {selectedDoctor?.availableSlots.map((slot) => (
                <Button
                  key={slot}
                  variant={selectedTime === slot ? "default" : "outline"}
                  onClick={() => setSelectedTime(slot)}
                  className="justify-start"
                >
                  <Clock className="h-4 w-4 mr-2" />
                  {slot}
                </Button>
              ))}
            </div>
          </div>
        )}

        {selectedDate && selectedTime && (
          <Button onClick={() => setStep("book")} className="w-full">
            Continue to Book Appointment
          </Button>
        )}
      </div>
    </div>
  )

  const renderBookStep = () => (
    <div className="space-y-6">
      <Button variant="ghost" onClick={() => setStep("select")} className="p-0 h-auto" disabled={isBooking}>
        ← Back to time selection
      </Button>

      <Card>
        <CardHeader>
          <CardTitle>Appointment Summary</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2">
          <div className="flex justify-between">
            <span className="text-muted-foreground">Doctor:</span>
            <span className="font-medium">{selectedDoctor?.name}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-muted-foreground">Specialty:</span>
            <span>{selectedDoctor?.specialty}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-muted-foreground">Date:</span>
            <span>{selectedDate && format(new Date(selectedDate), "EEEE, MMMM do, yyyy")}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-muted-foreground">Time:</span>
            <span>{selectedTime}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-muted-foreground">Location:</span>
            <span>{selectedDoctor?.location}</span>
          </div>
        </CardContent>
      </Card>

      <div className="space-y-2">
        <Label htmlFor="reason">Reason for visit (optional)</Label>
        <Textarea
          id="reason"
          placeholder="Briefly describe the reason for your appointment..."
          value={appointmentReason}
          onChange={(e) => setAppointmentReason(e.target.value)}
          rows={3}
          disabled={isBooking}
        />
      </div>

      <Button onClick={handleBookAppointment} className="w-full" disabled={isBooking}>
        {isBooking ? (
          <>
            <Loader2 className="h-4 w-4 mr-2 animate-spin" />
            Booking Appointment...
          </>
        ) : (
          "Confirm Appointment"
        )}
      </Button>
    </div>
  )

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Book an Appointment</DialogTitle>
        </DialogHeader>

        <div className="py-4">
          {step === "search" && renderSearchStep()}
          {step === "select" && renderSelectStep()}
          {step === "book" && renderBookStep()}
        </div>
      </DialogContent>
    </Dialog>
  )
}
