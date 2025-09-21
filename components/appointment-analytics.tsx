"use client"

import { useEffect, useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  LineChart,
  Line,
} from "recharts"

interface AppointmentData {
  month: string
  appointments: number
  completed: number
  cancelled: number
}

interface StatusData {
  name: string
  value: number
  color: string
}

export function AppointmentAnalytics() {
  const [monthlyData, setMonthlyData] = useState<AppointmentData[]>([])
  const [statusData, setStatusData] = useState<StatusData[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchAnalytics = async () => {
      try {
        // Mock data for demonstration - in real app, this would come from API
        const mockMonthlyData: AppointmentData[] = [
          { month: "Sep", appointments: 45, completed: 38, cancelled: 7 },
          { month: "Oct", appointments: 52, completed: 47, cancelled: 5 },
          { month: "Nov", appointments: 48, completed: 43, cancelled: 5 },
          { month: "Dec", appointments: 61, completed: 55, cancelled: 6 },
          { month: "Jan", appointments: 58, completed: 52, cancelled: 6 },
        ]

        const mockStatusData: StatusData[] = [
          { name: "Completed", value: 235, color: "#22c55e" },
          { name: "Confirmed", value: 89, color: "#3b82f6" },
          { name: "Pending", value: 45, color: "#f59e0b" },
          { name: "Cancelled", value: 29, color: "#ef4444" },
        ]

        setMonthlyData(mockMonthlyData)
        setStatusData(mockStatusData)
      } catch (error) {
        console.error("Error fetching analytics:", error)
      } finally {
        setLoading(false)
      }
    }

    fetchAnalytics()
  }, [])

  if (loading) {
    return (
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="animate-pulse">
          <CardHeader>
            <div className="h-4 bg-muted rounded w-1/2"></div>
          </CardHeader>
          <CardContent>
            <div className="h-64 bg-muted rounded"></div>
          </CardContent>
        </Card>
        <Card className="animate-pulse">
          <CardHeader>
            <div className="h-4 bg-muted rounded w-1/2"></div>
          </CardHeader>
          <CardContent>
            <div className="h-64 bg-muted rounded"></div>
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      {/* Monthly Appointments Chart */}
      <Card>
        <CardHeader>
          <CardTitle>Monthly Appointments</CardTitle>
          <CardDescription>Appointment trends over the last 5 months</CardDescription>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={monthlyData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="month" />
              <YAxis />
              <Tooltip />
              <Bar dataKey="appointments" fill="#3b82f6" name="Total" />
              <Bar dataKey="completed" fill="#22c55e" name="Completed" />
            </BarChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      {/* Appointment Status Distribution */}
      <Card>
        <CardHeader>
          <CardTitle>Appointment Status</CardTitle>
          <CardDescription>Distribution of appointment statuses</CardDescription>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={statusData}
                cx="50%"
                cy="50%"
                labelLine={false}
                label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                outerRadius={80}
                fill="#8884d8"
                dataKey="value"
              >
                {statusData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      {/* Appointment Completion Rate */}
      <Card className="lg:col-span-2">
        <CardHeader>
          <CardTitle>Completion Rate Trend</CardTitle>
          <CardDescription>Percentage of appointments completed successfully</CardDescription>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={200}>
            <LineChart data={monthlyData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="month" />
              <YAxis domain={[70, 100]} />
              <Tooltip formatter={(value) => [`${value}%`, "Completion Rate"]} />
              <Line
                type="monotone"
                dataKey={(data) => Math.round((data.completed / data.appointments) * 100)}
                stroke="#22c55e"
                strokeWidth={3}
                dot={{ fill: "#22c55e", strokeWidth: 2, r: 4 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>
    </div>
  )
}
