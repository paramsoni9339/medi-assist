import { type NextRequest, NextResponse } from "next/server"
import { createAppointment, getUserAppointments, getAllAppointments, getAppointmentStats } from "@/lib/appwrite"

export async function POST(request: NextRequest) {
  try {
    const appointmentData = await request.json()

    // Validate required fields
    const requiredFields = ["userId", "doctorName", "doctorSpecialty", "appointmentDate", "appointmentTime", "location"]
    for (const field of requiredFields) {
      if (!appointmentData[field]) {
        return NextResponse.json({ error: `${field} is required` }, { status: 400 })
      }
    }

    // Create appointment in Appwrite
    const appointment = await createAppointment({
      ...appointmentData,
      status: appointmentData.status || "pending",
    })

    return NextResponse.json({
      success: true,
      appointment,
      message: "Appointment booked successfully",
    })
  } catch (error) {
    console.error("Error creating appointment:", error)
    return NextResponse.json({ error: "Failed to create appointment" }, { status: 500 })
  }
}

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const userId = searchParams.get("userId")
    const getStats = searchParams.get("stats") === "true"

    if (getStats) {
      // Return appointment statistics for dashboard
      const stats = await getAppointmentStats()
      return NextResponse.json({ stats })
    }

    if (userId) {
      // Get appointments for specific user
      const appointments = await getUserAppointments(userId)
      return NextResponse.json({ appointments })
    } else {
      // Get all appointments (for admin dashboard)
      const appointments = await getAllAppointments()
      return NextResponse.json({ appointments })
    }
  } catch (error) {
    console.error("Error fetching appointments:", error)
    return NextResponse.json({ error: "Failed to fetch appointments" }, { status: 500 })
  }
}
