import { test, expect } from "@playwright/test"

test.describe("AI Chat Interface", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/")
  })

  test("should open chat interface", async ({ page }) => {
    await page.getByRole("button", { name: /ai health assistant/i }).click()
    await expect(page.getByRole("dialog", { name: /ai health assistant/i })).toBeVisible()
  })

  test("should send a message and receive response", async ({ page }) => {
    // Mock the API response
    await page.route("/api/chat", async (route) => {
      await route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({
          response: "Hello! I'm your AI health assistant. How can I help you today?",
        }),
      })
    })

    await page.getByRole("button", { name: /ai health assistant/i }).click()

    const messageInput = page.getByPlaceholder("Type your message...")
    await messageInput.fill("Hello, I have a question about my health")

    await page.getByRole("button", { name: /send/i }).click()

    await expect(page.getByText("Hello! I'm your AI health assistant. How can I help you today?")).toBeVisible()
  })

  test("should display chat history", async ({ page }) => {
    await page.getByRole("button", { name: /ai health assistant/i }).click()

    // Check if chat history section is visible
    await expect(page.getByText(/recent conversations/i)).toBeVisible()
  })
})
