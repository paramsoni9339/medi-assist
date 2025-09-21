import { render, screen, fireEvent, waitFor } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { AppointmentBooking } from "@/components/appointment-booking"
import jest from "jest" // Import jest to fix the undeclared variable error

// Mock toast
jest.mock("@/hooks/use-toast", () => ({
  useToast: () => ({
    toast: jest.fn(),
  }),
}))

describe("AppointmentBooking", () => {
  const mockProps = {
    isOpen: true,
    onClose: jest.fn(),
    onAppointmentBooked: jest.fn(),
  }

  beforeEach(() => {
    jest.clearAllMocks()
  })

  it("renders search step initially", () => {
    render(<AppointmentBooking {...mockProps} />)

    expect(screen.getByText("Search for doctors or specialties")).toBeInTheDocument()
    expect(screen.getByPlaceholderText("Search by name or specialty...")).toBeInTheDocument()
  })

  it("filters doctors by search query", async () => {
    const user = userEvent.setup()
    render(<AppointmentBooking {...mockProps} />)

    const searchInput = screen.getByPlaceholderText("Search by name or specialty...")
    await user.type(searchInput, "cardiologist")

    expect(screen.getByText("Dr. Michael Chen")).toBeInTheDocument()
    expect(screen.getByText("Cardiologist")).toBeInTheDocument()
  })

  it("progresses through booking steps", async () => {
    const user = userEvent.setup()
    render(<AppointmentBooking {...mockProps} />)

    // Click on a doctor
    await user.click(screen.getByText("Dr. Michael Chen"))

    // Should show doctor selection step
    expect(screen.getByText("Select Date")).toBeInTheDocument()
  })

  it("handles appointment booking submission", async () => {
    const user = userEvent.setup()
    const mockFetch = jest.fn().mockResolvedValueOnce({
      ok: true,
      json: async () => ({
        success: true,
        appointment: { $id: "test-id" },
        message: "Appointment booked successfully",
      }),
    })
    global.fetch = mockFetch

    render(<AppointmentBooking {...mockProps} />)

    // Navigate through the booking flow
    await user.click(screen.getByText("Dr. Michael Chen"))

    // Mock date selection (simplified for test)
    fireEvent.click(screen.getByText("Continue to Book Appointment"))

    await waitFor(() => {
      expect(mockFetch).toHaveBeenCalledWith(
        "/api/appointments",
        expect.objectContaining({
          method: "POST",
        }),
      )
    })
  })
})
