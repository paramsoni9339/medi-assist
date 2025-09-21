import { test, expect } from "@playwright/test"

test.describe("Appointment Booking", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/")
  })

  test("should open appointment booking modal", async ({ page }) => {
    await page
      .getByRole("button", { name: /book appointment/i })
      .first()
      .click()
    await expect(page.getByRole("dialog", { name: /book an appointment/i })).toBeVisible()
  })

  test("should search for doctors", async ({ page }) => {
    await page
      .getByRole("button", { name: /book appointment/i })
      .first()
      .click()

    const searchInput = page.getByPlaceholder("Search by name or specialty...")
    await searchInput.fill("cardiologist")

    await expect(page.getByText("Dr. Michael Chen")).toBeVisible()
    await expect(page.getByText("Cardiologist")).toBeVisible()
  })

  test("should filter doctors by specialty", async ({ page }) => {
    await page
      .getByRole("button", { name: /book appointment/i })
      .first()
      .click()

    await page.getByRole("combobox", { name: /filter by specialty/i }).click()
    await page.getByRole("option", { name: "Cardiologist" }).click()

    await expect(page.getByText("Dr. Michael Chen")).toBeVisible()
  })

  test("should complete appointment booking flow", async ({ page }) => {
    // Mock the API response
    await page.route("/api/appointments", async (route) => {
      await route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({
          success: true,
          appointment: {
            $id: "test-appointment-id",
            doctorName: "Dr. Michael Chen",
            doctorSpecialty: "Cardiologist",
            appointmentDate: "2025-01-25",
            appointmentTime: "10:30 AM",
            location: "Heart Center Medical Plaza, Room 205",
            status: "pending",
          },
          message: "Appointment booked successfully",
        }),
      })
    })

    await page
      .getByRole("button", { name: /book appointment/i })
      .first()
      .click()

    // Select doctor
    await page.getByText("Dr. Michael Chen").click()

    // Select date
    await page.getByRole("combobox", { name: /choose a date/i }).click()
    await page.getByRole("option").first().click()

    // Select time
    await page.getByRole("button", { name: /10:30 AM/i }).click()

    // Continue to booking
    await page.getByRole("button", { name: /continue to book appointment/i }).click()

    // Add reason (optional)
    await page.getByPlaceholder("Briefly describe the reason for your appointment...").fill("Regular checkup")

    // Confirm appointment
    await page.getByRole("button", { name: /confirm appointment/i }).click()

    // Check for success message
    await expect(page.getByText(/appointment booked/i)).toBeVisible()
  })
})
