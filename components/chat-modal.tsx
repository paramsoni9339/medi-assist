"use client"

import { useState, useEffect } from "react"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { ChatInterface } from "@/components/chat-interface"
import { ChatInput } from "@/components/chat-input"
import { ChatSidebar } from "@/components/chat-sidebar"
import { PanelLeftClose, PanelLeftOpen } from "lucide-react"

interface Message {
  id: string
  content: string
  role: "user" | "assistant"
  timestamp: Date
}

interface UploadedFile {
  id: string
  name: string
  size: number
  type: string
  file: File
}

interface ChatModalProps {
  isOpen: boolean
  onClose: () => void
}

export function ChatModal({ isOpen, onClose }: ChatModalProps) {
  const [currentChatId, setCurrentChatId] = useState<string>()
  const [messages, setMessages] = useState<Message[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [isSidebarOpen, setIsSidebarOpen] = useState(true)

  const handleNewChat = () => {
    setCurrentChatId(undefined)
    setMessages([])
  }

  const handleSelectChat = (chatId: string) => {
    setCurrentChatId(chatId)
    // In a real app, you would load messages for this chat from state/database
    // For demo purposes, we'll show some sample messages
    if (chatId === "1") {
      setMessages([
        {
          id: "1",
          content: "Can you help me understand my recent blood work results? I have the report here.",
          role: "user",
          timestamp: new Date(2025, 0, 20, 14, 30),
        },
        {
          id: "2",
          content:
            "I'd be happy to help you understand your blood work results! Please upload your report and I'll analyze the key findings for you.\n\n**What I can help with:**\n* Explaining what each test measures\n* Identifying values outside normal ranges\n* Providing context for your results\n* Suggesting follow-up questions for your doctor\n\nPlease note that I provide educational information only and cannot replace professional medical advice.",
          role: "assistant",
          timestamp: new Date(2025, 0, 20, 14, 31),
        },
      ])
    } else {
      setMessages([])
    }
  }

  const handleSendMessage = async (message: string, files?: UploadedFile[]) => {
    if (!message.trim() && (!files || files.length === 0)) return

    const userMessage: Message = {
      id: Date.now().toString(),
      content: message,
      role: "user",
      timestamp: new Date(),
    }

    setMessages((prev) => [...prev, userMessage])
    setIsLoading(true)

    try {
      let documentText = ""

      // Process uploaded files if any
      if (files && files.length > 0) {
        // In a real app, you would extract text from PDFs/documents
        // For now, we'll simulate document processing
        documentText = "Sample medical report content would be extracted here"
      }

      const response = await fetch("/api/chat", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          message,
          documentText: documentText || undefined,
        }),
      })

      if (!response.ok) {
        throw new Error("Failed to get AI response")
      }

      const data = await response.json()

      const aiResponse: Message = {
        id: (Date.now() + 1).toString(),
        content: data.response,
        role: "assistant",
        timestamp: new Date(),
      }

      setMessages((prev) => [...prev, aiResponse])
    } catch (error) {
      console.error("Error sending message:", error)
      const errorResponse: Message = {
        id: (Date.now() + 1).toString(),
        content: "I apologize, but I'm having trouble processing your request right now. Please try again later.",
        role: "assistant",
        timestamp: new Date(),
      }
      setMessages((prev) => [...prev, errorResponse])
    } finally {
      setIsLoading(false)
    }
  }

  // Reset state when modal closes
  useEffect(() => {
    if (!isOpen) {
      setCurrentChatId(undefined)
      setMessages([])
      setIsLoading(false)
    }
  }, [isOpen])

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-6xl h-[80vh] p-0">
        <DialogHeader className="px-6 py-4 border-b">
          <div className="flex items-center justify-between">
            <DialogTitle>AI Medical Assistant</DialogTitle>
            <Button variant="ghost" size="sm" onClick={() => setIsSidebarOpen(!isSidebarOpen)} className="md:hidden">
              {isSidebarOpen ? <PanelLeftClose className="h-4 w-4" /> : <PanelLeftOpen className="h-4 w-4" />}
            </Button>
          </div>
        </DialogHeader>

        <div className="flex flex-1 overflow-hidden">
          {/* Sidebar */}
          <div className={`${isSidebarOpen ? "block" : "hidden"} md:block`}>
            <ChatSidebar currentChatId={currentChatId} onNewChat={handleNewChat} onSelectChat={handleSelectChat} />
          </div>

          {/* Main Chat Area */}
          <div className="flex flex-col flex-1">
            <ChatInterface currentChatId={currentChatId} messages={messages} isLoading={isLoading} />

            <ChatInput onSendMessage={handleSendMessage} isLoading={isLoading} />
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}
