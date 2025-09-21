"use client"

import "@testing-library/jest-dom"
import jest from "jest"

// Mock Next.js router
jest.mock("next/navigation", () => ({
  useRouter() {
    return {
      push: jest.fn(),
      replace: jest.fn(),
      prefetch: jest.fn(),
      back: jest.fn(),
      forward: jest.fn(),
      refresh: jest.fn(),
    }
  },
  useSearchParams() {
    return new URLSearchParams()
  },
  usePathname() {
    return "/"
  },
}))

// Mock Appwrite
jest.mock("@/lib/appwrite", () => ({
  createAppointment: jest.fn(),
  getUserAppointments: jest.fn(),
  updateAppointmentStatus: jest.fn(),
  createChatSession: jest.fn(),
  getUserChatSessions: jest.fn(),
  updateChatSession: jest.fn(),
  getAppointmentStats: jest.fn(),
}))

// Mock Google AI
jest.mock("@/lib/google-ai", () => ({
  generateResponse: jest.fn(),
  analyzeDocument: jest.fn(),
}))

// Mock fetch globally
global.fetch = jest.fn()

// Mock window.matchMedia
Object.defineProperty(window, "matchMedia", {
  writable: true,
  value: jest.fn().mockImplementation((query) => ({
    matches: false,
    media: query,
    onchange: null,
    addListener: jest.fn(), // deprecated
    removeListener: jest.fn(), // deprecated
    addEventListener: jest.fn(),
    removeEventListener: jest.fn(),
    dispatchEvent: jest.fn(),
  })),
})

// Mock ResizeObserver
global.ResizeObserver = jest.fn().mockImplementation(() => ({
  observe: jest.fn(),
  unobserve: jest.fn(),
  disconnect: jest.fn(),
}))
