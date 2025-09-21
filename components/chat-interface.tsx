"use client"

import { Button } from "@/components/ui/button"
import { ScrollArea } from "@/components/ui/scroll-area"
import { FileText, Stethoscope, Brain, Heart } from "lucide-react"
import { useState, useEffect, useRef } from "react"
import { MarkdownMessage } from "./markdown-message"

interface Message {
  id: string
  content: string
  role: "user" | "assistant"
  timestamp: Date
}

interface ChatInterfaceProps {
  currentChatId?: string
  messages: Message[]
  isLoading?: boolean
}

export function ChatInterface({ currentChatId, messages, isLoading }: ChatInterfaceProps) {
  const scrollAreaRef = useRef<HTMLDivElement>(null)
  const [suggestedPrompts] = useState([
    {
      icon: FileText,
      title: "Analyze Medical Report",
      description: "Upload and get insights from your medical reports",
    },
    {
      icon: Stethoscope,
      title: "Symptom Assessment",
      description: "Describe your symptoms for preliminary guidance",
    },
    {
      icon: Brain,
      title: "Medication Information",
      description: "Learn about medications and their effects",
    },
    {
      icon: Heart,
      title: "Health Monitoring",
      description: "Track and understand your health metrics",
    },
  ])

  useEffect(() => {
    if (scrollAreaRef.current) {
      const scrollContainer = scrollAreaRef.current.querySelector("[data-radix-scroll-area-viewport]")
      if (scrollContainer) {
        scrollContainer.scrollTop = scrollContainer.scrollHeight
      }
    }
  }, [messages, isLoading])

  const WelcomeScreen = () => (
    <div className="flex flex-col items-center justify-center h-full max-w-2xl mx-auto p-8">
      <div className="text-center mb-8">
        <div className="flex items-center justify-center w-16 h-16 rounded-full bg-primary/10 mb-4 mx-auto">
          <Stethoscope className="h-8 w-8 text-primary" />
        </div>
        <h2 className="text-2xl font-bold text-foreground mb-2">How can I assist you today?</h2>
        <p className="text-muted-foreground text-balance">
          I'm here to help you understand medical reports, answer health questions, and provide guidance based on your
          uploaded documents.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 w-full">
        {suggestedPrompts.map((prompt, index) => {
          const Icon = prompt.icon
          return (
            <Button
              key={index}
              variant="outline"
              className="h-auto p-4 justify-start text-left hover:bg-accent/50 transition-colors bg-transparent"
            >
              <div className="flex items-start gap-3">
                <div className="flex items-center justify-center w-10 h-10 rounded-lg bg-primary/10 flex-shrink-0">
                  <Icon className="h-5 w-5 text-primary" />
                </div>
                <div className="flex flex-col gap-1 min-w-0">
                  <span className="font-medium text-sm">{prompt.title}</span>
                  <span className="text-xs text-muted-foreground text-pretty">{prompt.description}</span>
                </div>
              </div>
            </Button>
          )
        })}
      </div>
    </div>
  )

  const MessageList = () => (
    <ScrollArea className="flex-1 p-4" ref={scrollAreaRef}>
      <div className="space-y-4 max-w-4xl mx-auto">
        {messages.map((message) => (
          <MarkdownMessage
            key={message.id}
            content={message.content}
            role={message.role}
            timestamp={message.timestamp}
          />
        ))}

        {isLoading && (
          <div className="flex gap-3 p-4 rounded-lg bg-muted mr-12">
            <div className="flex items-center justify-center w-8 h-8 rounded-full bg-accent text-accent-foreground flex-shrink-0">
              <Brain className="h-4 w-4" />
            </div>
            <div className="flex-1">
              <div className="flex items-center gap-2 mb-1">
                <span className="text-sm font-medium">MediAssist</span>
                <span className="text-xs text-muted-foreground">thinking...</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="flex space-x-1">
                  <div className="w-2 h-2 bg-muted-foreground rounded-full animate-bounce [animation-delay:-0.3s]"></div>
                  <div className="w-2 h-2 bg-muted-foreground rounded-full animate-bounce [animation-delay:-0.15s]"></div>
                  <div className="w-2 h-2 bg-muted-foreground rounded-full animate-bounce"></div>
                </div>
                <span className="text-xs text-muted-foreground">Analyzing your request...</span>
              </div>
            </div>
          </div>
        )}
      </div>
    </ScrollArea>
  )

  return (
    <div className="flex flex-col h-full bg-background">
      {messages.length === 0 ? <WelcomeScreen /> : <MessageList />}
    </div>
  )
}
