"use client"

import { useState, useEffect } from "react"
import { DashboardNav } from "@/components/dashboard-nav"
import { AIHealthAssistant } from "@/components/ai-health-assistant"
import { PatientProfile } from "@/components/patient-profile"
import { AppointmentManagement } from "@/components/appointment-management"
import { PaymentIntegration } from "@/components/payment-integration"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { 
  Stethoscope, 
  Calendar, 
  User, 
  Heart, 
  Activity, 
  TrendingUp,
  Clock,
  AlertCircle,
  CheckCircle,
  Sparkles,
  CreditCard
} from "lucide-react"
import { format } from "date-fns"

export default function Dashboard() {
  const [activeTab, setActiveTab] = useState<"dashboard" | "ai-assistant" | "appointments" | "payments">("dashboard")
  const [isAuthenticated, setIsAuthenticated] = useState(false)
  const [isLoading, setIsLoading] = useState(true)

  // Simple authentication check for demo
  useEffect(() => {
    const checkAuth = () => {
      const authStatus = localStorage.getItem('medassist_auth')
      if (authStatus === 'true') {
        setIsAuthenticated(true)
      }
      setIsLoading(false)
    }
    
    checkAuth()
  }, [])

  // Redirect to login if not authenticated
  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      window.location.href = '/login'
    }
  }, [isAuthenticated, isLoading])

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-muted-foreground">Loading MediAssist...</p>
        </div>
      </div>
    )
  }

  if (!isAuthenticated) {
    return null // Will redirect to login
  }
  
  // Mock patient data
  const patient = {
    name: "Sarah Johnson",
    firstName: "Sarah",
    email: "sarah.johnson@email.com",
    avatar: "/professional-woman-doctor.png",
    lastLogin: new Date(),
    healthScore: 85,
    upcomingAppointments: 2,
    completedAppointments: 12,
    healthTips: 3
  }

  const currentDate = format(new Date(), "EEEE, MMMM do, yyyy")

  const upcomingAppointments = [
    {
      id: "1",
      doctorName: "Dr. Michael Chen",
      specialty: "Cardiologist",
      date: "2024-02-15",
      time: "10:30 AM",
      status: "confirmed",
      type: "in-person"
    },
    {
      id: "2", 
      doctorName: "Dr. Emily Rodriguez",
      specialty: "Dermatologist",
      date: "2024-02-20",
      time: "2:15 PM",
      status: "pending",
      type: "video"
    }
  ]

  const healthMetrics = [
    { label: "Health Score", value: "85%", trend: "+5%", color: "text-green-600" },
    { label: "Active Goals", value: "3", trend: "2 new", color: "text-blue-600" },
    { label: "This Month", value: "2 visits", trend: "1 upcoming", color: "text-purple-600" },
    { label: "AI Insights", value: "5 tips", trend: "2 new", color: "text-orange-600" }
  ]

  const quickActions = [
    {
      title: "Emergency SOS",
      description: "Find nearby hospitals & ambulances",
      icon: AlertCircle,
      color: "bg-red-500",
      onClick: () => {
        // Global SOS button will handle this
        const sosButton = document.querySelector('[data-sos-button]') as HTMLElement
        if (sosButton) sosButton.click()
      }
    },
    {
      title: "AI Health Assistant",
      description: "Get instant health guidance and analysis",
      icon: Stethoscope,
      color: "bg-blue-500",
      onClick: () => setActiveTab("ai-assistant")
    },
    {
      title: "Book Appointment",
      description: "Schedule with healthcare providers",
      icon: Calendar,
      color: "bg-green-500",
      onClick: () => setActiveTab("appointments")
    },
    {
      title: "Health Tips",
      description: "Personalized wellness recommendations",
      icon: Sparkles,
      color: "bg-orange-500",
      onClick: () => setActiveTab("ai-assistant")
    },
    {
      title: "Payments",
      description: "Manage payment methods and billing",
      icon: CreditCard,
      color: "bg-indigo-500",
      onClick: () => setActiveTab("payments")
    }
  ]

  const renderDashboard = () => (
    <div className="space-y-8">
      {/* Welcome Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-foreground mb-2 text-balance">
          Welcome back, {patient.firstName}!
        </h1>
        <p className="text-muted-foreground">{currentDate}</p>
      </div>

      {/* Health Overview Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        {healthMetrics.map((metric, index) => (
          <Card key={index}>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">{metric.label}</p>
                  <p className="text-2xl font-bold">{metric.value}</p>
                </div>
                <div className="text-right">
                  <p className={`text-sm font-medium ${metric.color}`}>{metric.trend}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Quick Actions */}
      <div className="mb-8">
        <h2 className="text-2xl font-bold mb-6">Quick Actions</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-6">
          {quickActions.map((action, index) => {
            const Icon = action.icon
            return (
              <Card key={index} className="hover:shadow-md transition-shadow cursor-pointer" onClick={action.onClick}>
                <CardContent className="p-6 text-center">
                  <div className={`w-12 h-12 ${action.color} rounded-full flex items-center justify-center mx-auto mb-4`}>
                    <Icon className="h-6 w-6 text-white" />
                  </div>
                  <h3 className="font-semibold mb-2">{action.title}</h3>
                  <p className="text-sm text-muted-foreground">{action.description}</p>
                </CardContent>
              </Card>
            )
          })}
        </div>
      </div>

      {/* Upcoming Appointments */}
      <div className="mb-8">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-bold">Upcoming Appointments</h2>
          <Button onClick={() => setActiveTab("appointments")} variant="outline">
            View All
          </Button>
        </div>
        <div className="space-y-4">
          {upcomingAppointments.map((appointment) => (
            <Card key={appointment.id}>
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center">
                      <Calendar className="h-6 w-6 text-primary" />
                    </div>
                    <div>
                      <h3 className="font-semibold">{appointment.doctorName}</h3>
                      <p className="text-sm text-muted-foreground">{appointment.specialty}</p>
                      <div className="flex items-center gap-4 mt-1">
                        <span className="text-sm text-muted-foreground">
                          {format(new Date(appointment.date), "MMM do, yyyy")} at {appointment.time}
                        </span>
                        <Badge variant={appointment.status === "confirmed" ? "default" : "secondary"}>
                          {appointment.status}
                        </Badge>
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge variant="outline" className="text-xs">
                      {appointment.type}
                    </Badge>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>

      {/* Health Tips Preview */}
      <div>
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-bold">Today's Health Tips</h2>
          <Button onClick={() => setActiveTab("ai-assistant")} variant="outline">
            Get More Tips
          </Button>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Card>
            <CardContent className="p-6">
              <div className="flex items-start gap-3">
                <div className="w-8 h-8 rounded-full bg-green-100 flex items-center justify-center">
                  <Heart className="h-4 w-4 text-green-600" />
                </div>
                <div>
                  <h3 className="font-semibold mb-2">Stay Hydrated</h3>
                  <p className="text-sm text-muted-foreground">
                    Drink at least 8 glasses of water daily to maintain optimal body function.
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-6">
              <div className="flex items-start gap-3">
                <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center">
                  <Activity className="h-4 w-4 text-blue-600" />
                </div>
                <div>
                  <h3 className="font-semibold mb-2">Morning Stretches</h3>
                  <p className="text-sm text-muted-foreground">
                    Start your day with 5 minutes of gentle stretching to improve circulation.
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-6">
              <div className="flex items-start gap-3">
                <div className="w-8 h-8 rounded-full bg-purple-100 flex items-center justify-center">
                  <Sparkles className="h-4 w-4 text-purple-600" />
                </div>
                <div>
                  <h3 className="font-semibold mb-2">Deep Breathing</h3>
                  <p className="text-sm text-muted-foreground">
                    Practice 4-7-8 breathing technique for stress relief and better sleep.
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )

  return (
    <div className="min-h-screen bg-background">
      <DashboardNav />

      <main className="container mx-auto px-4 py-8">
        <Tabs value={activeTab} onValueChange={(value) => setActiveTab(value as any)} className="h-full">
          <TabsList className="grid w-full grid-cols-4 mb-8">
            <TabsTrigger value="dashboard">Dashboard</TabsTrigger>
            <TabsTrigger value="ai-assistant">AI Assistant</TabsTrigger>
            <TabsTrigger value="appointments">Appointments</TabsTrigger>
            <TabsTrigger value="payments">Payments</TabsTrigger>
          </TabsList>
          
          <TabsContent value="dashboard">
            {renderDashboard()}
          </TabsContent>
          <TabsContent value="ai-assistant" className="h-[calc(100vh-200px)]">
            <AIHealthAssistant />
          </TabsContent>
          <TabsContent value="appointments">
            <AppointmentManagement />
          </TabsContent>
          <TabsContent value="payments">
            <PaymentIntegration />
          </TabsContent>
        </Tabs>
      </main>

    </div>
  )
}
