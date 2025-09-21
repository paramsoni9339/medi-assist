import { render, screen, waitFor } from "@testing-library/react"
import { DashboardStats } from "@/components/dashboard-stats"
import jest from "jest" // Declare the jest variable

// Mock fetch
const mockFetch = jest.fn()
global.fetch = mockFetch

describe("DashboardStats", () => {
  beforeEach(() => {
    mockFetch.mockClear()
  })

  it("renders loading state initially", () => {
    mockFetch.mockImplementation(() => new Promise(() => {})) // Never resolves

    render(<DashboardStats />)

    expect(screen.getAllByRole("generic")).toHaveLength(4) // Loading skeletons
  })

  it("renders stats after successful API call", async () => {
    const mockStats = {
      stats: {
        total: 24,
        pending: 8,
        confirmed: 12,
        completed: 4,
        thisMonth: 18,
      },
    }

    mockFetch.mockResolvedValueOnce({
      ok: true,
      json: async () => mockStats,
    })

    render(<DashboardStats />)

    await waitFor(() => {
      expect(screen.getByText("Total Appointments")).toBeInTheDocument()
      expect(screen.getByText("24")).toBeInTheDocument()
      expect(screen.getByText("Pending Appointments")).toBeInTheDocument()
      expect(screen.getByText("8")).toBeInTheDocument()
    })
  })

  it("handles API error gracefully", async () => {
    mockFetch.mockRejectedValueOnce(new Error("API Error"))

    render(<DashboardStats />)

    await waitFor(() => {
      // Should still render with fallback data
      expect(screen.getByText("Total Appointments")).toBeInTheDocument()
    })
  })
})
