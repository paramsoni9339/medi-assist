"use client"

import { Button } from "@/components/ui/button"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Plus, MessageSquare, ChevronLeft, ChevronRight } from "lucide-react"
import { useState } from "react"
import { cn } from "@/lib/utils"

interface ChatSession {
  id: string
  title: string
  preview: string
  timestamp: Date
}

interface ChatSidebarProps {
  currentChatId?: string
  onNewChat: () => void
  onSelectChat: (chatId: string) => void
}

export function ChatSidebar({ currentChatId, onNewChat, onSelectChat }: ChatSidebarProps) {
  const [isCollapsed, setIsCollapsed] = useState(false)

  // Mock chat sessions - in real app this would come from state/database
  const chatSessions: ChatSession[] = [
    {
      id: "1",
      title: "Blood Test Analysis",
      preview: "Can you help me understand my recent blood work results?",
      timestamp: new Date(2025, 0, 20, 14, 30),
    },
    {
      id: "2",
      title: "MRI Report Review",
      preview: "I have an MRI report I'd like you to analyze...",
      timestamp: new Date(2025, 0, 19, 10, 15),
    },
    {
      id: "3",
      title: "Medication Questions",
      preview: "What are the side effects of this medication?",
      timestamp: new Date(2025, 0, 18, 16, 45),
    },
  ]

  const formatTimestamp = (date: Date) => {
    const now = new Date()
    const diffInHours = Math.floor((now.getTime() - date.getTime()) / (1000 * 60 * 60))

    if (diffInHours < 1) return "Just now"
    if (diffInHours < 24) return `${diffInHours}h ago`
    if (diffInHours < 48) return "Yesterday"
    return date.toLocaleDateString()
  }

  return (
    <div
      className={cn(
        "flex flex-col border-r border-border bg-sidebar transition-all duration-300",
        isCollapsed ? "w-16" : "w-80",
      )}
    >
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b border-sidebar-border">
        {!isCollapsed && (
          <Button onClick={onNewChat} className="flex-1 justify-start gap-2 h-10" variant="default">
            <Plus className="h-4 w-4" />
            New Chat
          </Button>
        )}
        <Button
          variant="ghost"
          size="icon"
          onClick={() => setIsCollapsed(!isCollapsed)}
          className={cn("h-8 w-8", isCollapsed && "mx-auto")}
        >
          {isCollapsed ? <ChevronRight className="h-4 w-4" /> : <ChevronLeft className="h-4 w-4" />}
        </Button>
      </div>

      {/* Chat History */}
      <ScrollArea className="flex-1">
        <div className="p-2 space-y-1">
          {isCollapsed ? (
            // Collapsed view - just icons
            <div className="space-y-2">
              {chatSessions.map((session) => (
                <Button
                  key={session.id}
                  variant={currentChatId === session.id ? "secondary" : "ghost"}
                  size="icon"
                  onClick={() => onSelectChat(session.id)}
                  className="w-full h-10"
                >
                  <MessageSquare className="h-4 w-4" />
                </Button>
              ))}
            </div>
          ) : (
            // Expanded view - full chat items
            <div className="space-y-1">
              {chatSessions.map((session) => (
                <Button
                  key={session.id}
                  variant={currentChatId === session.id ? "secondary" : "ghost"}
                  onClick={() => onSelectChat(session.id)}
                  className="w-full h-auto p-3 justify-start text-left"
                >
                  <div className="flex flex-col gap-1 min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <MessageSquare className="h-4 w-4 flex-shrink-0" />
                      <span className="font-medium text-sm truncate">{session.title}</span>
                    </div>
                    <p className="text-xs text-muted-foreground truncate">{session.preview}</p>
                    <span className="text-xs text-muted-foreground">{formatTimestamp(session.timestamp)}</span>
                  </div>
                </Button>
              ))}
            </div>
          )}
        </div>
      </ScrollArea>
    </div>
  )
}
