"use client"

import { useEffect, useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Calendar, MessageSquare, FileText, User, Clock } from "lucide-react"
import { formatDistanceToNow } from "date-fns"

interface Activity {
  id: string
  type: "appointment" | "chat" | "report" | "user"
  title: string
  description: string
  timestamp: Date
  status?: string
  user?: string
}

export function RecentActivity() {
  const [activities, setActivities] = useState<Activity[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchActivities = async () => {
      try {
        // Mock data for demonstration - in real app, this would aggregate from multiple APIs
        const mockActivities: Activity[] = [
          {
            id: "1",
            type: "appointment",
            title: "New Appointment Booked",
            description: "Dr. Michael Chen - Cardiology consultation",
            timestamp: new Date(Date.now() - 1000 * 60 * 15), // 15 minutes ago
            status: "confirmed",
            user: "Sarah Johnson",
          },
          {
            id: "2",
            type: "chat",
            title: "AI Consultation Completed",
            description: "Blood work analysis discussion",
            timestamp: new Date(Date.now() - 1000 * 60 * 45), // 45 minutes ago
            user: "Michael Smith",
          },
          {
            id: "3",
            type: "report",
            title: "Medical Report Analyzed",
            description: "MRI scan report processed",
            timestamp: new Date(Date.now() - 1000 * 60 * 60 * 2), // 2 hours ago
            user: "Emily Davis",
          },
          {
            id: "4",
            type: "appointment",
            title: "Appointment Completed",
            description: "Dr. Emily Rodriguez - Dermatology checkup",
            timestamp: new Date(Date.now() - 1000 * 60 * 60 * 4), // 4 hours ago
            status: "completed",
            user: "John Wilson",
          },
          {
            id: "5",
            type: "chat",
            title: "Symptom Check Started",
            description: "Headache and fatigue assessment",
            timestamp: new Date(Date.now() - 1000 * 60 * 60 * 6), // 6 hours ago
            user: "Lisa Brown",
          },
          {
            id: "6",
            type: "appointment",
            title: "Appointment Rescheduled",
            description: "Dr. James Wilson - General practice",
            timestamp: new Date(Date.now() - 1000 * 60 * 60 * 8), // 8 hours ago
            status: "pending",
            user: "David Miller",
          },
        ]

        setActivities(mockActivities)
      } catch (error) {
        console.error("Error fetching activities:", error)
      } finally {
        setLoading(false)
      }
    }

    fetchActivities()
  }, [])

  const getActivityIcon = (type: Activity["type"]) => {
    switch (type) {
      case "appointment":
        return Calendar
      case "chat":
        return MessageSquare
      case "report":
        return FileText
      case "user":
        return User
      default:
        return Clock
    }
  }

  const getStatusColor = (status?: string) => {
    switch (status) {
      case "confirmed":
        return "bg-blue-100 text-blue-800"
      case "completed":
        return "bg-green-100 text-green-800"
      case "pending":
        return "bg-yellow-100 text-yellow-800"
      case "cancelled":
        return "bg-red-100 text-red-800"
      default:
        return "bg-gray-100 text-gray-800"
    }
  }

  if (loading) {
    return (
      <Card>
        <CardHeader>
          <div className="h-4 bg-muted rounded w-1/3"></div>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {Array.from({ length: 5 }).map((_, i) => (
              <div key={i} className="flex items-start space-x-4 animate-pulse">
                <div className="w-8 h-8 bg-muted rounded-full"></div>
                <div className="flex-1 space-y-2">
                  <div className="h-4 bg-muted rounded w-3/4"></div>
                  <div className="h-3 bg-muted rounded w-1/2"></div>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Recent Activity</CardTitle>
        <CardDescription>Latest system activities and user interactions</CardDescription>
      </CardHeader>
      <CardContent>
        <ScrollArea className="h-96">
          <div className="space-y-4">
            {activities.map((activity) => {
              const IconComponent = getActivityIcon(activity.type)
              return (
                <div key={activity.id} className="flex items-start space-x-4 pb-4 border-b border-border last:border-0">
                  <div className="flex items-center justify-center w-8 h-8 rounded-full bg-primary/10">
                    <IconComponent className="h-4 w-4 text-primary" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between mb-1">
                      <p className="text-sm font-medium text-foreground">{activity.title}</p>
                      {activity.status && (
                        <Badge variant="secondary" className={getStatusColor(activity.status)}>
                          {activity.status}
                        </Badge>
                      )}
                    </div>
                    <p className="text-sm text-muted-foreground mb-1">{activity.description}</p>
                    <div className="flex items-center text-xs text-muted-foreground">
                      <span>{activity.user}</span>
                      <span className="mx-2">•</span>
                      <span>{formatDistanceToNow(activity.timestamp, { addSuffix: true })}</span>
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        </ScrollArea>
      </CardContent>
    </Card>
  )
}
