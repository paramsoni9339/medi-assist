"use client"

import { cn } from "@/lib/utils"
import { User, Bot } from "lucide-react"

interface MarkdownMessageProps {
  content: string
  role: "user" | "assistant"
  timestamp: Date
}

export function MarkdownMessage({ content, role, timestamp }: MarkdownMessageProps) {
  // Simple markdown parser for basic formatting
  const parseMarkdown = (text: string) => {
    // Handle code blocks
    text = text.replace(/```(\w+)?\n([\s\S]*?)```/g, (match, lang, code) => {
      return `<pre class="bg-muted p-3 rounded-md overflow-x-auto my-2"><code class="text-sm">${code.trim()}</code></pre>`
    })

    // Handle inline code
    text = text.replace(/`([^`]+)`/g, '<code class="bg-muted px-1 py-0.5 rounded text-sm">$1</code>')

    // Handle bold text
    text = text.replace(/\*\*(.*?)\*\*/g, "<strong>$1</strong>")

    // Handle italic text
    text = text.replace(/\*(.*?)\*/g, "<em>$1</em>")

    // Handle bullet points
    text = text.replace(/^\* (.+)$/gm, '<li class="ml-4">$1</li>')
    text = text.replace(/(<li.*<\/li>)/s, '<ul class="list-disc list-inside space-y-1 my-2">$1</ul>')

    // Handle numbered lists
    text = text.replace(/^\d+\. (.+)$/gm, '<li class="ml-4">$1</li>')
    text = text.replace(/(<li.*<\/li>)/s, '<ol class="list-decimal list-inside space-y-1 my-2">$1</ol>')

    // Handle line breaks
    text = text.replace(/\n\n/g, '</p><p class="mb-2">')
    text = text.replace(/\n/g, "<br />")

    return `<p class="mb-2">${text}</p>`
  }

  return (
    <div className={cn("flex gap-3 p-4 rounded-lg", role === "user" ? "bg-primary/10 ml-12" : "bg-muted mr-12")}>
      {/* Avatar */}
      <div
        className={cn(
          "flex items-center justify-center w-8 h-8 rounded-full flex-shrink-0",
          role === "user" ? "bg-primary text-primary-foreground" : "bg-accent text-accent-foreground",
        )}
      >
        {role === "user" ? <User className="h-4 w-4" /> : <Bot className="h-4 w-4" />}
      </div>

      {/* Message Content */}
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 mb-1">
          <span className="text-sm font-medium">{role === "user" ? "You" : "MediAssist"}</span>
          <span className="text-xs text-muted-foreground">
            {timestamp.toLocaleTimeString([], {
              hour: "2-digit",
              minute: "2-digit",
            })}
          </span>
        </div>

        <div
          className="prose prose-sm max-w-none text-foreground prose-headings:text-foreground prose-p:text-foreground prose-strong:text-foreground prose-code:text-foreground"
          dangerouslySetInnerHTML={{ __html: parseMarkdown(content) }}
        />
      </div>
    </div>
  )
}
