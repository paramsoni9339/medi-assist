import { type NextRequest, NextResponse } from "next/server"
import { updateAppointmentStatus, databases, DATABASE_ID, APPOINTMENTS_COLLECTION_ID } from "@/lib/appwrite"

export async function PATCH(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const { status } = await request.json()
    const appointmentId = params.id

    if (!status) {
      return NextResponse.json({ error: "Status is required" }, { status: 400 })
    }

    if (!["pending", "confirmed", "completed", "cancelled"].includes(status)) {
      return NextResponse.json({ error: "Invalid status" }, { status: 400 })
    }

    const updatedAppointment = await updateAppointmentStatus(appointmentId, status)

    return NextResponse.json({
      success: true,
      appointment: updatedAppointment,
      message: `Appointment ${status} successfully`,
    })
  } catch (error) {
    console.error("Error updating appointment:", error)
    return NextResponse.json({ error: "Failed to update appointment" }, { status: 500 })
  }
}

export async function DELETE(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const appointmentId = params.id

    await databases.deleteDocument(DATABASE_ID, APPOINTMENTS_COLLECTION_ID, appointmentId)

    return NextResponse.json({
      success: true,
      message: "Appointment cancelled successfully",
    })
  } catch (error) {
    console.error("Error cancelling appointment:", error)
    return NextResponse.json({ error: "Failed to cancel appointment" }, { status: 500 })
  }
}
