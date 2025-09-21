"use client"

import { useState, useEffect, useRef } from "react"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { 
  MapPin, 
  Clock, 
  Phone, 
  Users, 
  Ambulance, 
  Shield, 
  Navigation,
  Crosshair,
  AlertTriangle,
  Heart,
  Activity,
  Wifi,
  WifiOff,
  Calendar,
  User,
  Loader2,
  CheckCircle,
  X
} from "lucide-react"
import { useToast } from "@/hooks/use-toast"
import { format, addMinutes } from "date-fns"

interface Hospital {
  id: string
  name: string
  address: string
  distance: string
  eta: string
  phone: string
  latitude: number
  longitude: number
  specialties: string[]
  activeDoctors: number
  totalBeds: number
  availableBeds: number
  isOnline: boolean
  emergencyServices: string[]
  rating: number
  lastUpdated: string
}

interface Ambulance {
  id: string
  number: string
  eta: string
  distance: string
  status: "available" | "busy" | "dispatched"
  driverName: string
  phone: string
}

interface EmergencyAppointment {
  id: string
  hospitalId: string
  hospitalName: string
  patientName: string
  patientPhone: string
  emergencyType: string
  symptoms: string
  triageLevel: "Emergency" | "Urgent" | "Non-urgent"
  estimatedArrival: string
  status: "pending" | "confirmed" | "in-progress" | "completed"
  createdAt: Date
}

interface SOSMapProps {
  isOpen: boolean
  onClose: () => void
  onBookEmergency: (hospital: Hospital) => void
  onAppointmentBooked?: () => void
}

export function SOSEmergencyMap({ isOpen, onClose, onBookEmergency, onAppointmentBooked }: SOSMapProps) {
  const [userLocation, setUserLocation] = useState("Mithibai College, Mumbai")
  const [hospitals, setHospitals] = useState<Hospital[]>([])
  const [ambulances, setAmbulances] = useState<Ambulance[]>([])
  const [selectedHospital, setSelectedHospital] = useState<Hospital | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [showBookingForm, setShowBookingForm] = useState(false)
  const [isBooking, setIsBooking] = useState(false)
  const [ambulancePositions, setAmbulancePositions] = useState<{[key: string]: {x: number, y: number}}>({})
  const [mapCenter, setMapCenter] = useState({ lat: 19.0544, lng: 72.8406 })
  const mapRef = useRef<HTMLDivElement>(null)
  const { toast } = useToast()

  // Emergency booking form state
  const [bookingForm, setBookingForm] = useState({
    patientName: "",
    patientPhone: "",
    emergencyType: "",
    symptoms: "",
    triageLevel: "Emergency" as const
  })

  // Sample data for hospitals near Mithibai College
  const hospitalData: Hospital[] = [
    {
      id: "1",
      name: "Lilavati Hospital & Research Centre",
      address: "A-791, Bandra Reclamation, Bandra (W), Mumbai - 400050",
      distance: "2.3 km",
      eta: "8 mins",
      phone: "+91-22-2642 1111",
      latitude: 19.0544,
      longitude: 72.8406,
      specialties: ["Emergency Medicine", "Cardiology", "Neurology", "Trauma Care"],
      activeDoctors: 12,
      totalBeds: 323,
      availableBeds: 45,
      isOnline: true,
      emergencyServices: ["24/7 Emergency", "Ambulance Service", "ICU", "Trauma Center"],
      rating: 4.5,
      lastUpdated: "2 mins ago"
    },
    {
      id: "2",
      name: "Kokilaben Dhirubhai Ambani Hospital",
      address: "Rao Saheb Achutrao Patwardhan Marg, Four Bungalows, Andheri West, Mumbai - 400053",
      distance: "3.1 km",
      eta: "12 mins",
      phone: "+91-22-3099 9999",
      latitude: 19.1136,
      longitude: 72.8467,
      specialties: ["Emergency Medicine", "Cardiology", "Oncology", "Pediatrics"],
      activeDoctors: 18,
      totalBeds: 750,
      availableBeds: 89,
      isOnline: true,
      emergencyServices: ["24/7 Emergency", "Helipad", "Ambulance Service", "ICU", "NICU"],
      rating: 4.7,
      lastUpdated: "1 min ago"
    },
    {
      id: "3",
      name: "Nanavati Super Speciality Hospital",
      address: "S.V. Road, Vile Parle (W), Mumbai - 400056",
      distance: "4.2 km",
      eta: "15 mins",
      phone: "+91-22-2626 7500",
      latitude: 19.1024,
      longitude: 72.8473,
      specialties: ["Emergency Medicine", "Cardiology", "Orthopedics", "Urology"],
      activeDoctors: 15,
      totalBeds: 350,
      availableBeds: 32,
      isOnline: true,
      emergencyServices: ["24/7 Emergency", "Ambulance Service", "ICU", "Dialysis"],
      rating: 4.3,
      lastUpdated: "3 mins ago"
    },
    {
      id: "4",
      name: "Holy Family Hospital",
      address: "St. Andrews Road, Bandra West, Mumbai - 400050",
      distance: "1.8 km",
      eta: "6 mins",
      phone: "+91-22-2640 0000",
      latitude: 19.0544,
      longitude: 72.8406,
      specialties: ["Emergency Medicine", "General Surgery", "Pediatrics", "Obstetrics"],
      activeDoctors: 8,
      totalBeds: 200,
      availableBeds: 28,
      isOnline: false,
      emergencyServices: ["24/7 Emergency", "Ambulance Service", "ICU"],
      rating: 4.1,
      lastUpdated: "5 mins ago"
    },
    {
      id: "5",
      name: "Bhatia Hospital",
      address: "Tardeo Road, Grant Road (W), Mumbai - 400007",
      distance: "5.1 km",
      eta: "18 mins",
      phone: "+91-22-2387 2000",
      latitude: 18.9554,
      longitude: 72.8145,
      specialties: ["Emergency Medicine", "Cardiology", "Neurology", "Gastroenterology"],
      activeDoctors: 10,
      totalBeds: 150,
      availableBeds: 22,
      isOnline: true,
      emergencyServices: ["24/7 Emergency", "Ambulance Service", "ICU"],
      rating: 4.2,
      lastUpdated: "1 min ago"
    }
  ]

  const ambulanceData: Ambulance[] = [
    {
      id: "1",
      number: "MH-02-AB-1234",
      eta: "5 mins",
      distance: "1.2 km",
      status: "available",
      driverName: "Rajesh Kumar",
      phone: "+91-98765-43210"
    },
    {
      id: "2",
      number: "MH-02-CD-5678",
      eta: "8 mins",
      distance: "2.1 km",
      status: "available",
      driverName: "Suresh Patel",
      phone: "+91-98765-43211"
    },
    {
      id: "3",
      number: "MH-02-EF-9012",
      eta: "12 mins",
      distance: "3.5 km",
      status: "busy",
      driverName: "Amit Singh",
      phone: "+91-98765-43212"
    },
    {
      id: "4",
      number: "MH-02-GH-3456",
      eta: "15 mins",
      distance: "4.2 km",
      status: "dispatched",
      driverName: "Vikram Sharma",
      phone: "+91-98765-43213"
    }
  ]

  // Initialize ambulance positions
  useEffect(() => {
    if (isOpen && ambulances.length > 0) {
      const initialPositions: {[key: string]: {x: number, y: number}} = {}
      ambulances.forEach((ambulance, index) => {
        initialPositions[ambulance.id] = {
          x: 30 + (index * 15) % 60,
          y: 40 + (index * 12) % 40
        }
      })
      setAmbulancePositions(initialPositions)
    }
  }, [isOpen, ambulances])

  // Animate ambulances
  useEffect(() => {
    if (!isOpen) return

    const interval = setInterval(() => {
      setAmbulancePositions(prev => {
        const newPositions = { ...prev }
        Object.keys(newPositions).forEach(ambulanceId => {
          const currentPos = newPositions[ambulanceId]
          // Move ambulances in a random pattern
          newPositions[ambulanceId] = {
            x: Math.max(10, Math.min(90, currentPos.x + (Math.random() - 0.5) * 4)),
            y: Math.max(20, Math.min(80, currentPos.y + (Math.random() - 0.5) * 4))
          }
        })
        return newPositions
      })
    }, 2000)

    return () => clearInterval(interval)
  }, [isOpen])

  useEffect(() => {
    if (isOpen) {
      setIsLoading(true)
      // Simulate loading real-time data
      setTimeout(() => {
        setHospitals(hospitalData)
        setAmbulances(ambulanceData)
        setIsLoading(false)
      }, 1500)
    }
  }, [isOpen])

  const getStatusColor = (status: string) => {
    switch (status) {
      case "available": return "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200"
      case "busy": return "bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200"
      case "dispatched": return "bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200"
      default: return "bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-200"
    }
  }

  const getOnlineStatus = (isOnline: boolean) => {
    return isOnline ? (
      <div className="flex items-center gap-1 text-green-600">
        <Wifi className="h-3 w-3" />
        <span className="text-xs">Online</span>
      </div>
    ) : (
      <div className="flex items-center gap-1 text-red-600">
        <WifiOff className="h-3 w-3" />
        <span className="text-xs">Offline</span>
      </div>
    )
  }

  const handleEmergencyBooking = async () => {
    if (!selectedHospital) return

    setIsBooking(true)
    try {
      const emergencyAppointment: EmergencyAppointment = {
        id: `emergency-${Date.now()}`,
        hospitalId: selectedHospital.id,
        hospitalName: selectedHospital.name,
        patientName: bookingForm.patientName,
        patientPhone: bookingForm.patientPhone,
        emergencyType: bookingForm.emergencyType,
        symptoms: bookingForm.symptoms,
        triageLevel: bookingForm.triageLevel,
        estimatedArrival: selectedHospital.eta,
        status: "pending",
        createdAt: new Date()
      }

      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 2000))

      toast({
        title: "Emergency Appointment Booked!",
        description: `Your emergency appointment at ${selectedHospital.name} has been scheduled. Triage Level: ${bookingForm.triageLevel}`,
      })

      // Call the callback to refresh appointments
      if (onAppointmentBooked) {
        onAppointmentBooked()
      }

      // Reset form and close booking
      setShowBookingForm(false)
      setBookingForm({
        patientName: "",
        patientPhone: "",
        emergencyType: "",
        symptoms: "",
        triageLevel: "Emergency"
      })

    } catch (error) {
      toast({
        title: "Booking Failed",
        description: "Failed to book emergency appointment. Please try again.",
        variant: "destructive",
      })
    } finally {
      setIsBooking(false)
    }
  }

  const handleBookEmergency = (hospital: Hospital) => {
    setSelectedHospital(hospital)
    setShowBookingForm(true)
  }

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-[98vw] w-[98vw] max-h-[95vh] h-[95vh] overflow-hidden">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-red-600">
            <AlertTriangle className="h-6 w-6" />
            Emergency SOS - Nearby Hospitals & Ambulances
          </DialogTitle>
        </DialogHeader>

        <div className="grid grid-cols-1 xl:grid-cols-2 gap-8 h-[80vh]">
          {/* Map Section */}
          <div className="space-y-4">
            <div className="flex items-center gap-4">
              <Input
                value={userLocation}
                onChange={(e) => setUserLocation(e.target.value)}
                placeholder="Enter your location"
                className="flex-1"
              />
              <Button size="sm" variant="outline">
                <Crosshair className="h-4 w-4 mr-2" />
                Current Location
              </Button>
            </div>

            {/* Real Map with OpenStreetMap */}
            <Card className="h-96 border-2 border-blue-300 dark:border-blue-700">
              <CardContent className="h-full p-0">
                {isLoading ? (
                  <div className="h-full flex items-center justify-center">
                    <div className="text-center">
                      <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
                      <p className="text-muted-foreground">Loading map...</p>
                    </div>
                  </div>
                ) : (
                  <div className="relative w-full h-full">
                    {/* OpenStreetMap using iframe */}
                    <iframe
                      src={`https://www.openstreetmap.org/export/embed.html?bbox=${mapCenter.lng - 0.01},${mapCenter.lat - 0.01},${mapCenter.lng + 0.01},${mapCenter.lat + 0.01}&layer=mapnik&marker=${mapCenter.lat},${mapCenter.lng}`}
                      className="w-full h-full rounded-lg"
                      style={{ border: 'none' }}
                      title="Emergency Map"
                    />
                    
                    {/* Overlay with custom markers */}
                    <div className="absolute inset-0 pointer-events-none">
                      {/* User Location with pulsing effect */}
                      <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 z-10 pointer-events-auto">
                        <div className="relative">
                          <div className="w-6 h-6 bg-red-500 rounded-full animate-pulse shadow-lg border-2 border-white"></div>
                          <div className="absolute inset-0 w-6 h-6 bg-red-500 rounded-full animate-ping opacity-20"></div>
                          <div className="absolute -top-8 left-1/2 transform -translate-x-1/2 bg-red-500 text-white text-xs px-2 py-1 rounded shadow-lg font-medium whitespace-nowrap">
                            You
                          </div>
                        </div>
                      </div>

                      {/* Hospital Markers */}
                      {hospitals.map((hospital, index) => (
                        <div
                          key={hospital.id}
                          className={`absolute w-4 h-4 rounded-full cursor-pointer transform -translate-x-1/2 -translate-y-1/2 z-20 transition-all hover:scale-125 pointer-events-auto ${
                            hospital.isOnline ? 'bg-green-500 shadow-lg' : 'bg-gray-400'
                          } ${selectedHospital?.id === hospital.id ? 'ring-4 ring-blue-300' : ''}`}
                          style={{
                            top: `${20 + index * 15}%`,
                            left: `${30 + index * 10}%`
                          }}
                          onClick={() => setSelectedHospital(hospital)}
                        >
                          <div className="absolute -top-8 left-1/2 transform -translate-x-1/2 bg-white dark:bg-gray-800 text-xs px-2 py-1 rounded shadow-lg whitespace-nowrap border">
                            {hospital.name.split(' ')[0]}
                          </div>
                          <div className="absolute -bottom-6 left-1/2 transform -translate-x-1/2 text-xs font-medium bg-white px-1 rounded">
                            {hospital.eta}
                          </div>
                        </div>
                      ))}

                      {/* Animated Ambulance Markers */}
                      {ambulances.filter(a => a.status === 'available').map((ambulance) => {
                        const position = ambulancePositions[ambulance.id]
                        if (!position) return null
                        
                        return (
                          <div
                            key={ambulance.id}
                            className="absolute w-3 h-3 bg-orange-500 rounded-full z-30 transition-all duration-2000 ease-in-out pointer-events-auto"
                            style={{
                              top: `${position.y}%`,
                              left: `${position.x}%`,
                              transform: 'translate(-50%, -50%)'
                            }}
                          >
                            <div className="absolute -top-6 left-1/2 transform -translate-x-1/2 text-lg animate-bounce">
                              🚑
                            </div>
                            <div className="absolute -bottom-6 left-1/2 transform -translate-x-1/2 text-xs font-medium bg-orange-100 px-1 rounded">
                              {ambulance.eta}
                            </div>
                          </div>
                        )
                      })}

                      {/* Map legend */}
                      <div className="absolute bottom-2 left-2 bg-white/95 dark:bg-gray-800/95 rounded-lg p-2 text-xs space-y-1 shadow-lg">
                        <div className="flex items-center gap-2">
                          <div className="w-3 h-3 bg-red-500 rounded-full"></div>
                          <span>Your Location</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                          <span>Hospitals</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <div className="w-3 h-3 bg-orange-500 rounded-full"></div>
                          <span>Ambulances</span>
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Enhanced Quick Actions */}
            <div className="grid grid-cols-2 gap-3">
              <Button 
                variant="destructive" 
                className="h-12 bg-red-600 hover:bg-red-700 text-white font-semibold text-sm shadow-lg hover:shadow-xl transition-all duration-200"
                onClick={() => {
                  toast({
                    title: "Emergency Call Initiated",
                    description: "Connecting to emergency services (108)...",
                  })
                }}
              >
                <Phone className="h-4 w-4 mr-2 animate-pulse" />
                Call 108
              </Button>
              <Button 
                variant="outline" 
                className="h-12 border-2 border-orange-500 text-orange-600 hover:bg-orange-50 font-semibold text-sm shadow-lg hover:shadow-xl transition-all duration-200"
                onClick={() => {
                  toast({
                    title: "Ambulance Requested",
                    description: "Nearest ambulance has been dispatched to your location.",
                  })
                }}
              >
                <Ambulance className="h-4 w-4 mr-2 animate-bounce" />
                Request Ambulance
              </Button>
            </div>
          </div>

          {/* Hospitals List */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-semibold">Nearby Hospitals</h3>
              <Badge variant="secondary">{hospitals.length} found</Badge>
            </div>

            <div className="space-y-3 max-h-[60vh] overflow-y-auto pr-2">
              {hospitals.map((hospital) => (
                <Card 
                  key={hospital.id} 
                  className={`cursor-pointer transition-all hover:shadow-md ${
                    selectedHospital?.id === hospital.id ? 'ring-2 ring-blue-500' : ''
                  }`}
                  onClick={() => setSelectedHospital(hospital)}
                >
                  <CardContent className="p-4">
                    <div className="flex items-start justify-between mb-3">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <h4 className="font-semibold text-sm">{hospital.name}</h4>
                          {getOnlineStatus(hospital.isOnline)}
                        </div>
                        <p className="text-xs text-muted-foreground mb-2">{hospital.address}</p>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-2 mb-3">
                      <div className="flex items-center gap-1 text-xs">
                        <Navigation className="h-3 w-3 text-blue-500" />
                        <span>{hospital.distance}</span>
                      </div>
                      <div className="flex items-center gap-1 text-xs">
                        <Clock className="h-3 w-3 text-green-500" />
                        <span>ETA: {hospital.eta}</span>
                      </div>
                      <div className="flex items-center gap-1 text-xs">
                        <Users className="h-3 w-3 text-purple-500" />
                        <span>{hospital.activeDoctors} doctors</span>
                      </div>
                      <div className="flex items-center gap-1 text-xs">
                        <Heart className="h-3 w-3 text-red-500" />
                        <span>{hospital.availableBeds}/{hospital.totalBeds} beds</span>
                      </div>
                    </div>

                    <div className="flex items-center justify-between">
                      <div className="flex gap-1">
                        {hospital.specialties.slice(0, 2).map((specialty) => (
                          <Badge key={specialty} variant="outline" className="text-xs">
                            {specialty}
                          </Badge>
                        ))}
                      </div>
                      <Button 
                        size="sm" 
                        variant={hospital.isOnline ? "default" : "outline"}
                        disabled={!hospital.isOnline}
                        onClick={(e) => {
                          e.stopPropagation()
                          handleBookEmergency(hospital)
                        }}
                        className={hospital.isOnline ? "bg-red-600 hover:bg-red-700 text-white font-semibold" : ""}
                      >
                        {hospital.isOnline ? "Emergency Book" : "Offline"}
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </div>

        {/* Selected Hospital Details */}
        {selectedHospital && (
          <Card className="mt-4 border-2 border-blue-200 dark:border-blue-800">
            <CardHeader>
              <CardTitle className="flex items-center justify-between">
                <span>{selectedHospital.name}</span>
                <div className="flex items-center gap-2">
                  {getOnlineStatus(selectedHospital.isOnline)}
                  <Badge variant="secondary">⭐ {selectedHospital.rating}</Badge>
                </div>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <h5 className="font-semibold mb-2">Emergency Services</h5>
                  <div className="space-y-1">
                    {selectedHospital.emergencyServices.map((service) => (
                      <div key={service} className="flex items-center gap-2 text-sm">
                        <Shield className="h-3 w-3 text-green-500" />
                        <span>{service}</span>
                      </div>
                    ))}
                  </div>
                </div>
                <div>
                  <h5 className="font-semibold mb-2">Contact & Status</h5>
                  <div className="space-y-2">
                    <div className="flex items-center gap-2 text-sm">
                      <Phone className="h-3 w-3" />
                      <span>{selectedHospital.phone}</span>
                    </div>
                    <div className="flex items-center gap-2 text-sm">
                      <Activity className="h-3 w-3" />
                      <span>Updated {selectedHospital.lastUpdated}</span>
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Emergency Booking Form Dialog */}
        <Dialog open={showBookingForm} onOpenChange={setShowBookingForm}>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2 text-red-600">
                <AlertTriangle className="h-6 w-6" />
                Emergency Appointment Booking
              </DialogTitle>
            </DialogHeader>

            {selectedHospital && (
              <div className="space-y-6">
                {/* Hospital Info */}
                <Card className="border-red-200 bg-red-50 dark:bg-red-950/20">
                  <CardContent className="p-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <h3 className="font-semibold text-red-800 dark:text-red-200">{selectedHospital.name}</h3>
                        <p className="text-sm text-red-600 dark:text-red-300">{selectedHospital.address}</p>
                        <p className="text-sm text-red-600 dark:text-red-300">ETA: {selectedHospital.eta}</p>
                      </div>
                      <Badge className="bg-red-600 text-white">Emergency</Badge>
                    </div>
                  </CardContent>
                </Card>

                {/* Booking Form */}
                <div className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="patientName">Patient Name *</Label>
                      <Input
                        id="patientName"
                        value={bookingForm.patientName}
                        onChange={(e) => setBookingForm(prev => ({ ...prev, patientName: e.target.value }))}
                        placeholder="Enter patient name"
                        disabled={isBooking}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="patientPhone">Phone Number *</Label>
                      <Input
                        id="patientPhone"
                        value={bookingForm.patientPhone}
                        onChange={(e) => setBookingForm(prev => ({ ...prev, patientPhone: e.target.value }))}
                        placeholder="Enter phone number"
                        disabled={isBooking}
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="emergencyType">Emergency Type *</Label>
                    <Select 
                      value={bookingForm.emergencyType} 
                      onValueChange={(value) => setBookingForm(prev => ({ ...prev, emergencyType: value }))}
                      disabled={isBooking}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select emergency type" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="cardiac">Cardiac Emergency</SelectItem>
                        <SelectItem value="trauma">Trauma/Accident</SelectItem>
                        <SelectItem value="stroke">Stroke</SelectItem>
                        <SelectItem value="respiratory">Respiratory Emergency</SelectItem>
                        <SelectItem value="seizure">Seizure</SelectItem>
                        <SelectItem value="allergic">Allergic Reaction</SelectItem>
                        <SelectItem value="other">Other Emergency</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="symptoms">Symptoms Description *</Label>
                    <Textarea
                      id="symptoms"
                      value={bookingForm.symptoms}
                      onChange={(e) => setBookingForm(prev => ({ ...prev, symptoms: e.target.value }))}
                      placeholder="Describe the symptoms and current condition..."
                      rows={3}
                      disabled={isBooking}
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="triageLevel">Triage Level</Label>
                    <Select 
                      value={bookingForm.triageLevel} 
                      onValueChange={(value: "Emergency" | "Urgent" | "Non-urgent") => setBookingForm(prev => ({ ...prev, triageLevel: value }))}
                      disabled={isBooking}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Emergency">Emergency (Immediate)</SelectItem>
                        <SelectItem value="Urgent">Urgent (Within 1 hour)</SelectItem>
                        <SelectItem value="Non-urgent">Non-urgent (Within 4 hours)</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="flex gap-3 pt-4">
                  <Button
                    variant="outline"
                    onClick={() => setShowBookingForm(false)}
                    disabled={isBooking}
                    className="flex-1"
                  >
                    Cancel
                  </Button>
                  <Button
                    onClick={handleEmergencyBooking}
                    disabled={isBooking || !bookingForm.patientName || !bookingForm.patientPhone || !bookingForm.emergencyType || !bookingForm.symptoms}
                    className="flex-1 bg-red-600 hover:bg-red-700 text-white font-semibold"
                  >
                    {isBooking ? (
                      <>
                        <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                        Booking Emergency...
                      </>
                    ) : (
                      <>
                        <CheckCircle className="h-4 w-4 mr-2" />
                        Book Emergency Appointment
                      </>
                    )}
                  </Button>
                </div>
              </div>
            )}
          </DialogContent>
        </Dialog>
      </DialogContent>
    </Dialog>
  )
}
