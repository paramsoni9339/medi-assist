import { POST, GET } from "@/app/api/appointments/route"
import { NextRequest } from "next/server"
import jest from "jest"

// Mock Appwrite functions
jest.mock("@/lib/appwrite")

describe("/api/appointments", () => {
  describe("POST", () => {
    it("creates appointment successfully", async () => {
      const mockCreateAppointment = require("@/lib/appwrite").createAppointment
      mockCreateAppointment.mockResolvedValueOnce({
        $id: "test-id",
        doctorName: "Dr. Test",
        status: "pending",
      })

      const request = new NextRequest("http://localhost:3000/api/appointments", {
        method: "POST",
        body: JSON.stringify({
          userId: "user-123",
          doctorName: "Dr. Test",
          doctorSpecialty: "General Practice",
          appointmentDate: "2025-01-25",
          appointmentTime: "10:00 AM",
          location: "Test Clinic",
        }),
      })

      const response = await POST(request)
      const data = await response.json()

      expect(response.status).toBe(200)
      expect(data.success).toBe(true)
      expect(data.appointment.$id).toBe("test-id")
    })

    it("returns error for missing required fields", async () => {
      const request = new NextRequest("http://localhost:3000/api/appointments", {
        method: "POST",
        body: JSON.stringify({
          userId: "user-123",
          // Missing required fields
        }),
      })

      const response = await POST(request)
      const data = await response.json()

      expect(response.status).toBe(400)
      expect(data.error).toContain("is required")
    })
  })

  describe("GET", () => {
    it("returns user appointments", async () => {
      const mockGetUserAppointments = require("@/lib/appwrite").getUserAppointments
      mockGetUserAppointments.mockResolvedValueOnce([{ $id: "apt-1", doctorName: "Dr. Test" }])

      const request = new NextRequest("http://localhost:3000/api/appointments?userId=user-123")

      const response = await GET(request)
      const data = await response.json()

      expect(response.status).toBe(200)
      expect(data.appointments).toHaveLength(1)
      expect(data.appointments[0].$id).toBe("apt-1")
    })
  })
})
