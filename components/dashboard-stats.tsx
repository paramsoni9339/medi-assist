"use client"

import { useEffect, useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Calendar, MessageSquare, TrendingUp, Clock, CheckCircle } from "lucide-react"

interface DashboardStats {
  totalAppointments: number
  pendingAppointments: number
  confirmedAppointments: number
  completedAppointments: number
  thisMonthAppointments: number
  totalChatSessions: number
  avgResponseTime: string
  patientSatisfaction: number
}

export function DashboardStats() {
  const [stats, setStats] = useState<DashboardStats | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const response = await fetch("/api/appointments?stats=true")
        const data = await response.json()

        // Mock additional stats for demo
        setStats({
          totalAppointments: data.stats?.total || 0,
          pendingAppointments: data.stats?.pending || 0,
          confirmedAppointments: data.stats?.confirmed || 0,
          completedAppointments: data.stats?.completed || 0,
          thisMonthAppointments: data.stats?.thisMonth || 0,
          totalChatSessions: 156, // Mock data
          avgResponseTime: "2.3s", // Mock data
          patientSatisfaction: 4.8, // Mock data
        })
      } catch (error) {
        console.error("Error fetching stats:", error)
        // Fallback to mock data
        setStats({
          totalAppointments: 24,
          pendingAppointments: 8,
          confirmedAppointments: 12,
          completedAppointments: 4,
          thisMonthAppointments: 18,
          totalChatSessions: 156,
          avgResponseTime: "2.3s",
          patientSatisfaction: 4.8,
        })
      } finally {
        setLoading(false)
      }
    }

    fetchStats()
  }, [])

  if (loading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {Array.from({ length: 4 }).map((_, i) => (
          <Card key={i} className="animate-pulse">
            <CardHeader className="pb-2">
              <div className="h-4 bg-muted rounded w-3/4"></div>
            </CardHeader>
            <CardContent>
              <div className="h-8 bg-muted rounded w-1/2 mb-2"></div>
              <div className="h-3 bg-muted rounded w-full"></div>
            </CardContent>
          </Card>
        ))}
      </div>
    )
  }

  if (!stats) return null

  const statCards = [
    {
      title: "Total Appointments",
      value: stats.totalAppointments,
      description: `${stats.thisMonthAppointments} this month`,
      icon: Calendar,
      trend: "+12%",
      trendUp: true,
    },
    {
      title: "Pending Appointments",
      value: stats.pendingAppointments,
      description: "Awaiting confirmation",
      icon: Clock,
      trend: "-5%",
      trendUp: false,
    },
    {
      title: "Chat Sessions",
      value: stats.totalChatSessions,
      description: "AI consultations",
      icon: MessageSquare,
      trend: "+23%",
      trendUp: true,
    },
    {
      title: "Patient Satisfaction",
      value: stats.patientSatisfaction,
      description: "Average rating",
      icon: CheckCircle,
      trend: "+0.2",
      trendUp: true,
      isRating: true,
    },
  ]

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
      {statCards.map((stat, index) => {
        const IconComponent = stat.icon
        return (
          <Card key={index} className="hover:shadow-md transition-shadow">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">{stat.title}</CardTitle>
              <IconComponent className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stat.isRating ? `${stat.value}/5` : stat.value}</div>
              <div className="flex items-center justify-between">
                <p className="text-xs text-muted-foreground">{stat.description}</p>
                <div className={`flex items-center text-xs ${stat.trendUp ? "text-green-600" : "text-red-600"}`}>
                  <TrendingUp className={`h-3 w-3 mr-1 ${stat.trendUp ? "" : "rotate-180"}`} />
                  {stat.trend}
                </div>
              </div>
            </CardContent>
          </Card>
        )
      })}
    </div>
  )
}
