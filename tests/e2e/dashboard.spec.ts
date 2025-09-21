import { test, expect } from "@playwright/test"

test.describe("Dashboard", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/")
  })

  test("should display welcome message and current date", async ({ page }) => {
    await expect(page.getByRole("heading", { name: /welcome back/i })).toBeVisible()
    await expect(page.getByText(/monday|tuesday|wednesday|thursday|friday|saturday|sunday/i)).toBeVisible()
  })

  test("should display dashboard statistics cards", async ({ page }) => {
    await expect(page.getByText("Total Appointments")).toBeVisible()
    await expect(page.getByText("Pending Appointments")).toBeVisible()
    await expect(page.getByText("Chat Sessions")).toBeVisible()
    await expect(page.getByText("Patient Satisfaction")).toBeVisible()
  })

  test("should display feature cards", async ({ page }) => {
    await expect(page.getByText("AI Health Assistant")).toBeVisible()
    await expect(page.getByText("Symptom Checker")).toBeVisible()
    await expect(page.getByText("Report Analyzer")).toBeVisible()
    await expect(page.getByText("Book Appointment")).toBeVisible()
  })

  test("should display upcoming appointments section", async ({ page }) => {
    await expect(page.getByRole("heading", { name: /upcoming appointments/i })).toBeVisible()
  })

  test("should display recent activity section", async ({ page }) => {
    await expect(page.getByRole("heading", { name: /recent activity/i })).toBeVisible()
  })

  test("should display appointment analytics charts", async ({ page }) => {
    await expect(page.getByText("Monthly Appointments")).toBeVisible()
    await expect(page.getByText("Appointment Status")).toBeVisible()
    await expect(page.getByText("Completion Rate Trend")).toBeVisible()
  })
})
