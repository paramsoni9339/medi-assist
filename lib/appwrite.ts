import { Client, Databases, Account, ID, Query } from "appwrite"

const client = new Client()
  .setEndpoint("https://cloud.appwrite.io/v1") // Your Appwrite Endpoint
  .setProject("mediassist-project") // Your project ID

export const databases = new Databases(client)
export const account = new Account(client)

// Database and collection IDs
export const DATABASE_ID = "mediassist-db"
export const APPOINTMENTS_COLLECTION_ID = "appointments"
export const USERS_COLLECTION_ID = "users"
export const CHAT_SESSIONS_COLLECTION_ID = "chat-sessions"

// Appointment interface
export interface Appointment {
  $id?: string
  userId: string
  doctorName: string
  doctorSpecialty: string
  appointmentDate: string
  appointmentTime: string
  location: string
  reason?: string
  status: "pending" | "confirmed" | "completed" | "cancelled"
  $createdAt?: string
  $updatedAt?: string
}

// Chat session interface
export interface ChatSession {
  $id?: string
  userId: string
  title: string
  messages: string // JSON string of messages array
  $createdAt?: string
  $updatedAt?: string
}

// User interface
export interface User {
  $id?: string
  name: string
  email: string
  avatar?: string
  $createdAt?: string
  $updatedAt?: string
}

// Create appointment
export async function createAppointment(appointment: Omit<Appointment, "$id" | "$createdAt" | "$updatedAt">) {
  try {
    const result = await databases.createDocument(DATABASE_ID, APPOINTMENTS_COLLECTION_ID, ID.unique(), appointment)
    return result as Appointment
  } catch (error) {
    console.error("Error creating appointment:", error)
    throw error
  }
}

// Get appointments for user
export async function getUserAppointments(userId: string) {
  try {
    const result = await databases.listDocuments(DATABASE_ID, APPOINTMENTS_COLLECTION_ID, [
      Query.equal("userId", userId),
      Query.orderDesc("$createdAt"),
    ])
    return result.documents as Appointment[]
  } catch (error) {
    console.error("Error fetching appointments:", error)
    return [] // Return empty array on error for graceful fallback
  }
}

// Update appointment status
export async function updateAppointmentStatus(appointmentId: string, status: Appointment["status"]) {
  try {
    const result = await databases.updateDocument(DATABASE_ID, APPOINTMENTS_COLLECTION_ID, appointmentId, { status })
    return result as Appointment
  } catch (error) {
    console.error("Error updating appointment:", error)
    throw error
  }
}

// Create chat session
export async function createChatSession(session: Omit<ChatSession, "$id" | "$createdAt" | "$updatedAt">) {
  try {
    const result = await databases.createDocument(DATABASE_ID, CHAT_SESSIONS_COLLECTION_ID, ID.unique(), session)
    return result as ChatSession
  } catch (error) {
    console.error("Error creating chat session:", error)
    throw error
  }
}

// Get chat sessions for user
export async function getUserChatSessions(userId: string) {
  try {
    const result = await databases.listDocuments(DATABASE_ID, CHAT_SESSIONS_COLLECTION_ID, [
      Query.equal("userId", userId),
      Query.orderDesc("$createdAt"),
    ])
    return result.documents as ChatSession[]
  } catch (error) {
    console.error("Error fetching chat sessions:", error)
    return [] // Return empty array on error for graceful fallback
  }
}

// Update chat session
export async function updateChatSession(sessionId: string, messages: string, title?: string) {
  try {
    const updateData: any = { messages }
    if (title) updateData.title = title

    const result = await databases.updateDocument(DATABASE_ID, CHAT_SESSIONS_COLLECTION_ID, sessionId, updateData)
    return result as ChatSession
  } catch (error) {
    console.error("Error updating chat session:", error)
    throw error
  }
}

// Get all appointments for dashboard analytics
export async function getAllAppointments() {
  try {
    const result = await databases.listDocuments(DATABASE_ID, APPOINTMENTS_COLLECTION_ID, [
      Query.orderDesc("$createdAt"),
      Query.limit(100),
    ])
    return result.documents as Appointment[]
  } catch (error) {
    console.error("Error fetching all appointments:", error)
    return []
  }
}

// Get appointment statistics
export async function getAppointmentStats() {
  try {
    const appointments = await getAllAppointments()

    const stats = {
      total: appointments.length,
      pending: appointments.filter((a) => a.status === "pending").length,
      confirmed: appointments.filter((a) => a.status === "confirmed").length,
      completed: appointments.filter((a) => a.status === "completed").length,
      cancelled: appointments.filter((a) => a.status === "cancelled").length,
      thisMonth: appointments.filter((a) => {
        const appointmentDate = new Date(a.appointmentDate)
        const now = new Date()
        return appointmentDate.getMonth() === now.getMonth() && appointmentDate.getFullYear() === now.getFullYear()
      }).length,
    }

    return stats
  } catch (error) {
    console.error("Error fetching appointment stats:", error)
    return {
      total: 0,
      pending: 0,
      confirmed: 0,
      completed: 0,
      cancelled: 0,
      thisMonth: 0,
    }
  }
}
