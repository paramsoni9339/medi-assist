import { test, expect } from "@playwright/test"

test.describe("Symptom Checker", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/")
  })

  test("should open symptom checker modal", async ({ page }) => {
    await page.getByRole("button", { name: /symptom checker/i }).click()
    await expect(page.getByRole("dialog", { name: /symptom checker/i })).toBeVisible()
  })

  test("should complete symptom assessment", async ({ page }) => {
    // Mock the API response
    await page.route("/api/symptom-checker", async (route) => {
      await route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({
          assessment:
            "Based on your symptoms, this appears to be a mild condition. Please consult with a healthcare provider for proper diagnosis.",
          urgency: "medium",
          timestamp: new Date().toISOString(),
        }),
      })
    })

    await page.getByRole("button", { name: /symptom checker/i }).click()

    // Fill basic information
    await page.getByPlaceholder("e.g., 25").fill("30")
    await page.getByRole("combobox", { name: /gender/i }).click()
    await page.getByRole("option", { name: "Male" }).click()

    // Add symptoms
    await page.getByPlaceholder("e.g., headache, fever, cough").fill("headache, fatigue")

    // Continue to next step
    await page.getByRole("button", { name: /continue/i }).click()

    // Fill symptom details
    await page.getByRole("combobox", { name: /duration/i }).click()
    await page.getByRole("option", { name: "1-3 days" }).click()

    await page.getByRole("combobox", { name: /severity/i }).click()
    await page.getByRole("option", { name: "Moderate" }).click()

    // Get assessment
    await page.getByRole("button", { name: /get assessment/i }).click()

    // Check for assessment result
    await expect(page.getByText(/based on your symptoms/i)).toBeVisible()
  })
})
