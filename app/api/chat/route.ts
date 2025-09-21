import { type NextRequest, NextResponse } from "next/server"
import { generateResponse, analyzeDocument } from "@/lib/google-ai"
import { createChatSession, updateChatSession, getUserChatSessions } from "@/lib/appwrite"

export async function POST(request: NextRequest) {
  try {
    const { message, documentText, userId, sessionId } = await request.json()

    if (!message) {
      return NextResponse.json({ error: "Message is required" }, { status: 400 })
    }

    let response: string

    if (documentText) {
      // If document text is provided, analyze it with the user's question
      response = await analyzeDocument(documentText, message)
    } else {
      // Regular chat response
      response = await generateResponse(message)
    }

    if (userId) {
      try {
        const timestamp = new Date().toISOString()
        const userMessage = {
          id: Date.now().toString(),
          content: message,
          role: "user" as const,
          timestamp,
        }
        const aiMessage = {
          id: (Date.now() + 1).toString(),
          content: response,
          role: "assistant" as const,
          timestamp,
        }

        if (sessionId) {
          // Update existing session
          const existingSessions = await getUserChatSessions(userId)
          const session = existingSessions.find((s) => s.$id === sessionId)
          if (session) {
            const existingMessages = JSON.parse(session.messages || "[]")
            const updatedMessages = [...existingMessages, userMessage, aiMessage]
            await updateChatSession(sessionId, JSON.stringify(updatedMessages))
          }
        } else {
          // Create new session
          const title = message.length > 50 ? message.substring(0, 50) + "..." : message
          await createChatSession({
            userId,
            title,
            messages: JSON.stringify([userMessage, aiMessage]),
          })
        }
      } catch (dbError) {
        console.error("Error storing chat session:", dbError)
        // Continue without failing the request
      }
    }

    return NextResponse.json({ response })
  } catch (error) {
    console.error("Chat API error:", error)
    return NextResponse.json({ error: "Failed to process request" }, { status: 500 })
  }
}

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const userId = searchParams.get("userId")

    if (!userId) {
      return NextResponse.json({ error: "User ID is required" }, { status: 400 })
    }

    const sessions = await getUserChatSessions(userId)
    return NextResponse.json({ sessions })
  } catch (error) {
    console.error("Error fetching chat sessions:", error)
    return NextResponse.json({ error: "Failed to fetch chat sessions" }, { status: 500 })
  }
}
