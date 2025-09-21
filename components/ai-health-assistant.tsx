"use client"

import { useState, useRef, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Progress } from "@/components/ui/progress"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { 
  Stethoscope, 
  FileText, 
  Heart, 
  Brain, 
  Upload, 
  Send, 
  Loader2, 
  Smile, 
  Frown, 
  Meh,
  Activity,
  Calendar,
  TrendingUp,
  Sparkles,
  Mic,
  MicOff,
  Paperclip,
  Siren,
  Shield,
  ShieldAlert,
  ShieldCheck,
  UserCheck,
  Navigation,
  Clipboard,
  Check,
  Clock,
  AlertTriangle
} from "lucide-react"
import { MarkdownMessage } from "./markdown-message"
import { useToast } from "@/hooks/use-toast"
import { SOSEmergencyMap } from "./sos-emergency-map"
import { UpcomingAppointments } from "./upcoming-appointments"

interface Message {
  id: string
  content: string
  role: "user" | "assistant"
  timestamp: Date
  type?: "symptom" | "report" | "mood" | "general"
  isHtml?: boolean
}

interface AIResponse {
  disclaimer: string
  triageLevel: "Emergency" | "Urgent" | "Routine" | "Info"
  triageReasoning: string
  possibleConditions: Array<{
    name: string
    description: string
  }>
  suggestedSpecialist: string
  recommendedAction: string
  followUpQuestions: string[]
  error?: string
}

interface SymptomAnalysis {
  possibleConditions: Array<{
    condition: string
    confidence: number
    severity: "High" | "Mild" | "Normal"
  }>
  recommendations: string[]
  urgency: "Immediate" | "Within 24 hours" | "Within a week" | "Routine"
}

interface MoodEntry {
  id: string
  mood: number // 1-5 scale
  energy: number // 1-5 scale
  stress: number // 1-5 scale
  notes?: string
  timestamp: Date
}

interface HealthTip {
  id: string
  title: string
  content: string
  category: "nutrition" | "exercise" | "mental-health" | "prevention"
  personalized: boolean
}

interface Appointment {
  id: string
  hospitalName: string
  address: string
  date: string
  time: string
  doctor: string
  specialty: string
  type: "emergency" | "routine" | "follow-up"
  status: "confirmed" | "pending" | "completed"
  phone: string
  eta: string
  distance: string
  notes?: string
}

export function AIHealthAssistant() {
  const [activeTab, setActiveTab] = useState<"chat" | "mood" | "tips" | "appointments">("chat")
  const [messages, setMessages] = useState<Message[]>([])
  const [inputValue, setInputValue] = useState("")
  const [isLoading, setIsLoading] = useState(false)
  const [uploadedFile, setUploadedFile] = useState<File | null>(null)
  const [symptomAnalysis, setSymptomAnalysis] = useState<SymptomAnalysis | null>(null)
  const [moodEntries, setMoodEntries] = useState<MoodEntry[]>([])
  const [healthTips, setHealthTips] = useState<HealthTip[]>([])
  const [currentMood, setCurrentMood] = useState({ mood: 3, energy: 3, stress: 3 })
  const [isListening, setIsListening] = useState(false)
  const [isVoiceSupported, setIsVoiceSupported] = useState(false)
  const [isCalendarOpen, setIsCalendarOpen] = useState(false)
  const [selectedDate, setSelectedDate] = useState<Date | null>(null)
  const [conversationHistory, setConversationHistory] = useState<any[]>([])
  const [isSOSOpen, setIsSOSOpen] = useState(false)
  const [appointments, setAppointments] = useState<Appointment[]>([])
  
  const scrollAreaRef = useRef<HTMLDivElement>(null)
  const { toast } = useToast()

  // Gemini API configuration
  const GEMINI_API_KEY = process.env.NEXT_PUBLIC_GEMINI_API_KEY || "AIzaSyDytAZp7E8JreU0O-Cgt3n4A5C2HZN4KYY"
  const GENERATE_API_URL = `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash-latest:generateContent?key=${GEMINI_API_KEY}`

  // Make getExplanation globally accessible
  useEffect(() => {
    (window as any).getExplanation = getExplanation
    return () => {
      delete (window as any).getExplanation
    }
  }, [])

  // Comprehensive health tips
  useEffect(() => {
    setHealthTips([
      // Diabetes Management Tips
      {
        id: "1",
        title: "Blood Sugar Monitoring",
        content: "Check your blood glucose levels 2-3 times daily, especially before meals and at bedtime.",
        category: "nutrition",
        personalized: true
      },
      {
        id: "2",
        title: "Carb Counting",
        content: "Limit carbs to 45-60g per meal. Choose complex carbs like quinoa, sweet potatoes, and oats.",
        category: "nutrition",
        personalized: true
      },
      {
        id: "3",
        title: "Exercise for Diabetes",
        content: "Aim for 150 minutes of moderate exercise weekly. Walking after meals helps control blood sugar.",
        category: "exercise",
        personalized: true
      },
      
      // Heart Health Tips
      {
        id: "4",
        title: "Heart-Healthy Diet",
        content: "Eat more fish, nuts, olive oil, and leafy greens. Limit saturated fats and sodium.",
        category: "nutrition",
        personalized: true
      },
      {
        id: "5",
        title: "Regular Exercise",
        content: "Get at least 30 minutes of cardio exercise 5 days a week to strengthen your heart.",
        category: "exercise",
        personalized: true
      },
      {
        id: "6",
        title: "Blood Pressure Monitoring",
        content: "Monitor your BP regularly. Aim for less than 120/80 mmHg through diet and exercise.",
        category: "prevention",
        personalized: true
      },
      
      // General Wellness Tips
      {
        id: "7",
        title: "Stay Hydrated",
        content: "Drink 8-10 glasses of water daily. Dehydration affects energy and cognitive function.",
        category: "nutrition",
        personalized: false
      },
      {
        id: "8",
        title: "Morning Stretches",
        content: "Start your day with 5-10 minutes of gentle stretching to improve flexibility and circulation.",
        category: "exercise",
        personalized: false
      },
      {
        id: "9",
        title: "Deep Breathing",
        content: "Practice 4-7-8 breathing technique: inhale for 4, hold for 7, exhale for 8 seconds.",
        category: "mental-health",
        personalized: false
      },
      {
        id: "10",
        title: "Regular Checkups",
        content: "Schedule annual physical exams and age-appropriate screenings for early disease detection.",
        category: "prevention",
        personalized: false
      },
      
      // Weight Management Tips
      {
        id: "11",
        title: "Portion Control",
        content: "Use smaller plates and measure portions. Fill half your plate with vegetables.",
        category: "nutrition",
        personalized: true
      },
      {
        id: "12",
        title: "Strength Training",
        content: "Include resistance training 2-3 times weekly to build muscle and boost metabolism.",
        category: "exercise",
        personalized: true
      }
    ])
  }, [])

  useEffect(() => {
    if (scrollAreaRef.current) {
      const scrollContainer = scrollAreaRef.current.querySelector("[data-radix-scroll-area-viewport]")
      if (scrollContainer) {
        scrollContainer.scrollTop = scrollContainer.scrollHeight
      }
    }
  }, [messages, isLoading])

  // Enhanced AI API call using Gemini
  const getAIAssessment = async (userMessage: string): Promise<AIResponse> => {
    const systemInstruction = {
      parts: [{ 
        text: `You are "MediAssist", an advanced agentic AI Healthcare Triage Assistant. Your primary function is to analyze a user's described symptoms and provide a preliminary triage assessment. CRITICAL RULES: 1. You are NOT a medical doctor and MUST NOT provide a diagnosis. Your suggestions are for informational purposes only. 2. You MUST start every triage analysis with the disclaimer: "⚠️ IMPORTANT DISCLAIMER: I am an AI assistant, not a medical professional. This is not a diagnosis. Please consult a doctor for any health concerns." 3. TWO-STEP ASSESSMENT PROTOCOL: When a user provides only basic symptoms (like "I have a headache" or "My stomach hurts"), you MUST first ask clarifying questions about: - Severity level (1-10 scale) - Duration of symptoms - Associated symptoms - Pain level and characteristics - Impact on daily activities - Any triggering factors. Set triageLevel to "Info", provide empty arrays for possibleConditions, and leave other conclusion fields empty. Only provide full triage assessment and conclusions in a FOLLOW-UP response after gathering sufficient information. 4. Your entire response MUST be in a valid JSON format, adhering to the provided schema. Do not include any text outside of the JSON structure.` 
      }]
    }

    const contents = [
      ...conversationHistory,
      { role: "user", parts: [{ text: userMessage }] }
    ]

    const payload = {
      contents: contents,
      systemInstruction: systemInstruction,
      generationConfig: {
        responseMimeType: "application/json",
        responseSchema: {
          type: "OBJECT",
          properties: {
            "disclaimer": { "type": "STRING" },
            "triageLevel": { "type": "STRING", "enum": ["Emergency", "Urgent", "Routine", "Info"] },
            "triageReasoning": { "type": "STRING" },
            "possibleConditions": {
              "type": "ARRAY",
              "items": {
                "type": "OBJECT",
                "properties": {
                  "name": { "type": "STRING" },
                  "description": { "type": "STRING" }
                },
                "required": ["name", "description"]
              }
            },
            "suggestedSpecialist": { "type": "STRING" },
            "recommendedAction": { "type": "STRING" },
            "followUpQuestions": { "type": "ARRAY", "items": { "type": "STRING" }}
          },
          required: ["disclaimer", "triageLevel", "triageReasoning", "possibleConditions", "suggestedSpecialist", "recommendedAction", "followUpQuestions"]
        }
      }
    }

    try {
      const response = await fetch(GENERATE_API_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      })

      if (!response.ok) {
        throw new Error(`API call failed with status: ${response.status}`)
      }

      const result = await response.json()
      const candidate = result.candidates?.[0]

      if (candidate && candidate.content?.parts?.[0]?.text) {
        return JSON.parse(candidate.content.parts[0].text)
      } else {
        throw new Error("Invalid response structure from API.")
      }
    } catch (error) {
      console.error("Error calling Gemini API:", error)
      return { 
        error: "I'm having trouble connecting right now. Please try again later.",
        disclaimer: "",
        triageLevel: "Info",
        triageReasoning: "",
        possibleConditions: [],
        suggestedSpecialist: "",
        recommendedAction: "",
        followUpQuestions: []
      }
    }
  }

  const handleSendMessage = async (message: string, type: Message["type"] = "general") => {
    if (!message.trim()) return

    const userMessage: Message = {
      id: Date.now().toString(),
      content: message,
      role: "user",
      timestamp: new Date(),
      type
    }

    setMessages(prev => [...prev, userMessage])
    setConversationHistory(prev => [...prev, { role: "user", parts: [{ text: message }] }])
    setInputValue("")
    setIsLoading(true)

    try {
      const aiResponse = await getAIAssessment(message)
      
      if (aiResponse.error) {
        const errorMessage: Message = {
          id: (Date.now() + 1).toString(),
          content: aiResponse.error,
          role: "assistant",
          timestamp: new Date(),
          type
        }
        setMessages(prev => [...prev, errorMessage])
      } else {
        processAIResponse(aiResponse)
        setConversationHistory(prev => [...prev, { role: "model", parts: [{ text: JSON.stringify(aiResponse) }] }])
      }
    } catch (error) {
      console.error("Error sending message:", error)
      toast({
        title: "Error",
        description: "Failed to get response. Please try again.",
        variant: "destructive"
      })
    } finally {
      setIsLoading(false)
    }
  }

  const processAIResponse = (data: AIResponse) => {
    // Check if this is a question-first response (no substantial analysis provided)
    const hasQuestions = data.followUpQuestions && data.followUpQuestions.length > 0
    const hasNoAnalysis = !data.triageLevel || data.triageLevel === 'Info' || 
                         !data.possibleConditions || data.possibleConditions.length === 0 ||
                         !data.triageReasoning || data.triageReasoning.trim() === ''

    if (hasQuestions && hasNoAnalysis) {
      // First step: Ask questions only
      const questionMessage: Message = {
        id: Date.now().toString(),
        content: `**I need to understand your symptoms better before providing an assessment. Please answer these questions:**\n\n${data.followUpQuestions.map((q, i) => `${i + 1}. ${q}`).join('\n')}`,
        role: "assistant",
        timestamp: new Date(),
        type: "general"
      }
      setMessages(prev => [...prev, questionMessage])
      return
    }

    // Second step: Show the main analysis (conclusions)

    let triageColor = 'text-gray-300'
    let triageIcon = Shield

    switch(data.triageLevel) {
      case 'Emergency': 
        triageColor = 'text-red-500'
        triageIcon = Siren
        break
      case 'Urgent': 
        triageColor = 'text-orange-400'
        triageIcon = ShieldAlert
        break
      case 'Routine': 
        triageColor = 'text-blue-400'
        triageIcon = ShieldCheck
        break
    }

    const conditionsHtml = data.possibleConditions.map(c => `
      <div class="flex items-center justify-between gap-2 p-3 bg-muted rounded-lg mb-2">
        <div class="flex-1">
          <strong>${c.name}:</strong> ${c.description}
        </div>
        <button 
          onclick="window.getExplanation('${c.name}')"
          class="ml-4 text-xs bg-blue-800/80 hover:bg-blue-700 p-1 px-2 rounded-md transition-colors flex-shrink-0"
        >
          ✨ Explain
        </button>
      </div>
    `).join('')

    const htmlResponse = `
      <div class="space-y-4">
        <p class="font-bold text-red-400">${data.disclaimer}</p>
        
        <div class="p-4 bg-muted rounded-lg border">
          <h3 class="font-bold text-lg flex items-center gap-2 ${triageColor}">
            <svg class="h-5 w-5" fill="currentColor" viewBox="0 0 20 20">
              <path fill-rule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clip-rule="evenodd"></path>
            </svg>
            Triage Level: ${data.triageLevel}
          </h3>
          <p class="text-muted-foreground italic text-sm mt-1">${data.triageReasoning}</p>
        </div>

        <div>
          <h4 class="font-semibold mb-2">Possible Related Conditions:</h4>
          <div class="space-y-3">${conditionsHtml}</div>
        </div>

        <div>
          <h4 class="font-semibold mb-2 flex items-center gap-2">
            <svg class="h-4 w-4" fill="currentColor" viewBox="0 0 20 20">
              <path d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"></path>
            </svg>
            Suggested Specialist:
          </h4>
          <p class="text-muted-foreground">${data.suggestedSpecialist}</p>
        </div>

        <div class="p-3 bg-blue-900/50 rounded-lg border border-blue-700">
          <h4 class="font-semibold flex items-center gap-2">
            <svg class="h-4 w-4" fill="currentColor" viewBox="0 0 20 20">
              <path fill-rule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-8.293l-3-3a1 1 0 00-1.414 0l-3 3a1 1 0 001.414 1.414L9 9.414V13a1 1 0 102 0V9.414l1.293 1.293a1 1 0 001.414-1.414z" clip-rule="evenodd"></path>
            </svg>
            Recommended Next Step:
          </h4>
          <p class="mt-1">${data.recommendedAction}</p>
        </div>
      </div>
    `

    const assistantMessage: Message = {
      id: (Date.now() + 1).toString(),
      content: htmlResponse,
      role: "assistant",
      timestamp: new Date(),
      type: "symptom",
      isHtml: true
    }

    setMessages(prev => [...prev, assistantMessage])

    // Add follow-up questions if they exist (for additional clarification after main assessment)
    if (data.followUpQuestions && data.followUpQuestions.length > 0 && hasNoAnalysis === false) {
      const followUpMessage: Message = {
        id: (Date.now() + 2).toString(),
        content: `**Additional Questions to Help with Your Assessment:**\n\n${data.followUpQuestions.map((q, i) => `${i + 1}. ${q}`).join('\n')}`,
        role: "assistant",
        timestamp: new Date(),
        type: "general"
      }
      setMessages(prev => [...prev, followUpMessage])
    }

    // Handle emergency booking
    if (data.triageLevel === 'Emergency') {
      automatedEmergencyBooking()
    } else if (data.recommendedAction.toLowerCase().includes('book an appointment') || 
               data.recommendedAction.toLowerCase().includes('schedule a')) {
      // Add booking button to the message
      setTimeout(() => {
        const bookButton = document.createElement('button')
        bookButton.innerHTML = 'Click Here to Book an Appointment'
        bookButton.className = 'mt-4 w-full p-2 bg-primary hover:bg-primary/90 text-white rounded-lg transition-colors font-semibold animate-pulse'
        bookButton.onclick = () => setIsCalendarOpen(true)
        
        const lastMessage = document.querySelector('.chat-bubble-ai:last-child .message-content')
        if (lastMessage) {
          lastMessage.appendChild(bookButton)
        }
      }, 100)
    }
  }

  const automatedEmergencyBooking = () => {
    setTimeout(() => {
      const emergencyMessage: Message = {
        id: Date.now().toString(),
        content: "This appears to be a serious condition. I am taking action to book an immediate appointment at the nearest hospital for you.",
        role: "assistant",
        timestamp: new Date(),
        type: "general"
      }
      setMessages(prev => [...prev, emergencyMessage])

      setTimeout(() => {
        const hospital = findNearestHospital()
        const appointment = bookEmergencyAppointment(hospital)
        
        const emergencyBookingHtml = `
          <div class="p-3 bg-red-900/60 rounded-lg border border-red-700">
            <h3 class="font-bold text-lg text-red-300 flex items-center gap-2">
              <Siren className="h-5 w-5" />
              EMERGENCY ACTION TAKEN
            </h3>
            <p class="mt-2">An emergency appointment has been booked for you at:</p>
            <p class="font-bold text-lg mt-1">${hospital.name}</p>
            <p><strong>Time:</strong> ${appointment.time}</p>
            <p><strong>ETA:</strong> ${hospital.eta}</p>
            <p class="mt-3 text-red-300 font-semibold">Please proceed there immediately.</p>
          </div>
          <Button 
            onClick={generateDoctorsNote} 
            className="mt-4 w-full p-2 bg-green-600 hover:bg-green-500 text-white rounded-lg transition-colors font-semibold flex items-center justify-center gap-2"
          >
            ✨ Draft a note for my doctor
          </Button>
        `

        const emergencyBookingMessage: Message = {
          id: (Date.now() + 1).toString(),
          content: emergencyBookingHtml,
          role: "assistant",
          timestamp: new Date(),
          type: "general",
          isHtml: true
        }
        setMessages(prev => [...prev, emergencyBookingMessage])
      }, 2500)
    }, 1000)
  }

  const findNearestHospital = () => ({
    name: "Mumbai Central City Hospital",
    eta: "15 minutes"
  })

  const bookEmergencyAppointment = (hospital: any) => {
    const now = new Date()
    now.setMinutes(now.getMinutes() + 20)
    return {
      time: now.toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit" }),
      hospital: hospital.name
    }
  }

  const handleEmergencyBooking = (hospital: any) => {
    const now = new Date()
    const appointmentTime = new Date(now.getTime() + 20 * 60000) // 20 minutes from now
    
    const newAppointment: Appointment = {
      id: Date.now().toString(),
      hospitalName: hospital.name,
      address: hospital.address,
      date: appointmentTime.toLocaleDateString(),
      time: appointmentTime.toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit" }),
      doctor: "Emergency Department",
      specialty: "Emergency Medicine",
      type: "emergency",
      status: "confirmed",
      phone: hospital.phone,
      eta: hospital.eta,
      distance: hospital.distance,
      notes: "Emergency appointment booked via AI triage system"
    }

    setAppointments(prev => [...prev, newAppointment])
    setIsSOSOpen(false)
    
    toast({
      title: "Emergency Appointment Booked!",
      description: `Appointment confirmed at ${hospital.name} for ${newAppointment.time}`,
    })
  }

  const handleCancelAppointment = (id: string) => {
    setAppointments(prev => prev.filter(apt => apt.id !== id))
    toast({
      title: "Appointment Cancelled",
      description: "Your appointment has been cancelled successfully.",
    })
  }

  const handleRescheduleAppointment = (id: string) => {
    // For now, just show a message - in a real app, this would open a calendar
    toast({
      title: "Reschedule Appointment",
      description: "Please contact the hospital directly to reschedule your appointment.",
    })
  }

  const getExplanation = async (conditionName: string) => {
    const explanationMessage: Message = {
      id: Date.now().toString(),
      content: `Explaining ${conditionName}...`,
      role: "assistant",
      timestamp: new Date(),
      type: "general"
    }
    setMessages(prev => [...prev, explanationMessage])

    const prompt = `Explain the medical condition "${conditionName}" in simple, easy-to-understand terms for a patient (about 2-3 paragraphs). Include common symptoms and general non-prescriptive advice. Start with a disclaimer that you are an AI, not a doctor, and this is not medical advice.`

    try {
      const response = await fetch(GENERATE_API_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }]
        })
      })

      if (!response.ok) {
        throw new Error(`API call failed: ${response.status}`)
      }

      const result = await response.json()
      const explanation = result.candidates?.[0]?.content?.parts?.[0]?.text

      if (explanation) {
        const explanationResponse: Message = {
          id: (Date.now() + 1).toString(),
          content: explanation.replace(/\n/g, "<br>"),
          role: "assistant",
          timestamp: new Date(),
          type: "general",
          isHtml: true
        }
        setMessages(prev => [...prev, explanationResponse])
      } else {
        throw new Error("No text in response")
      }
    } catch (error) {
      console.error("Error getting explanation:", error)
      const errorMessage: Message = {
        id: (Date.now() + 1).toString(),
        content: "Sorry, I couldn't get an explanation for that right now.",
        role: "assistant",
        timestamp: new Date(),
        type: "general"
      }
      setMessages(prev => [...prev, errorMessage])
    }
  }

  const generateDoctorsNote = async () => {
    const conversationText = conversationHistory.map(entry => 
      `${entry.role === "user" ? "Patient" : "AI"}: ${entry.parts[0].text}`
    ).join("\n")

    const prompt = `Based on the following conversation history, generate a concise summary note for a doctor. The patient will use this note for their appointment. Format it with markdown headings: "**Chief Complaint**", "**Symptom Details**", and "**AI Triage Suggestion**". Keep it clinical and objective.

Conversation:
${conversationText}`

    try {
      const response = await fetch(GENERATE_API_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }]
        })
      })

      if (!response.ok) {
        throw new Error(`API call failed: ${response.status}`)
      }

      const result = await response.json()
      const note = result.candidates?.[0]?.content?.parts?.[0]?.text

      if (note) {
        const noteId = `note-${Date.now()}`
        const noteHtml = `
          <div class="p-3 bg-muted rounded-lg border">
            <h3 class="font-bold mb-2">Summary for Your Doctor</h3>
            <div id="${noteId}">${note.replace(/\*/g, "").replace(/\n/g, "<br>")}</div>
            <Button 
              onClick={() => copyToClipboard(noteId)}
              className="copy-button mt-4 w-full p-2 bg-primary hover:bg-primary/90 text-white rounded-lg transition-colors font-semibold flex items-center justify-center gap-2"
            >
              <Clipboard className="h-4 w-4" />
              Copy Note
            </Button>
          </div>
        `

        const noteMessage: Message = {
          id: (Date.now() + 1).toString(),
          content: noteHtml,
          role: "assistant",
          timestamp: new Date(),
          type: "general",
          isHtml: true
        }
        setMessages(prev => [...prev, noteMessage])
      } else {
        throw new Error("No text in response")
      }
    } catch (error) {
      console.error("Error generating note:", error)
      const errorMessage: Message = {
        id: (Date.now() + 1).toString(),
        content: "Sorry, I couldn't generate the note right now.",
        role: "assistant",
        timestamp: new Date(),
        type: "general"
      }
      setMessages(prev => [...prev, errorMessage])
    }
  }

  const copyToClipboard = (noteId: string) => {
    const noteElement = document.getElementById(noteId)
    if (noteElement) {
      const text = noteElement.innerText
      navigator.clipboard.writeText(text).then(() => {
        toast({
          title: "Copied!",
          description: "Doctor's note has been copied to clipboard."
        })
      })
    }
  }

  // Check for voice support on component mount
  useEffect(() => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition
    setIsVoiceSupported(!!SpeechRecognition)
  }, [])

  // Voice input functionality
  const handleVoiceInput = () => {
    if (!isVoiceSupported) {
      toast({
        title: "Voice Not Supported",
        description: "Voice recognition is not supported in your browser.",
        variant: "destructive"
      })
      return
    }

    if (isListening) {
      setIsListening(false)
      return
    }

    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition
    const recognition = new SpeechRecognition()
    
    recognition.continuous = false
    recognition.lang = 'en-US'
    recognition.interimResults = false
    recognition.maxAlternatives = 1

    recognition.onstart = () => {
      setIsListening(true)
    }

    recognition.onresult = (event: any) => {
      const transcript = event.results[0][0].transcript
      setInputValue(transcript)
      setTimeout(() => handleSendMessage(transcript, "general"), 300)
    }

    recognition.onend = () => {
      setIsListening(false)
    }

    recognition.onerror = (event: any) => {
      console.error("Speech recognition error", event.error)
      setIsListening(false)
      toast({
        title: "Voice Input Error",
        description: `Sorry, I had trouble with voice input. Error: ${event.error}`,
        variant: "destructive"
      })
    }

    recognition.start()
  }

  // File upload functionality
  const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (!file) return

    if (file.type !== "application/pdf") {
      toast({
        title: "Invalid File Type",
        description: "Please upload a PDF file.",
        variant: "destructive"
      })
      return
    }

    const userMessage: Message = {
      id: Date.now().toString(),
      content: `📄 Uploaded: ${file.name}`,
      role: "user",
      timestamp: new Date(),
      type: "report"
    }

    setMessages(prev => [...prev, userMessage])
    setIsLoading(true)

    try {
      const base64Data = await convertFileToBase64(file)
      const aiResponse = await getAIAssessmentForFile(base64Data, file.type)
      
      if (aiResponse.error) {
        const errorMessage: Message = {
          id: (Date.now() + 1).toString(),
          content: aiResponse.error,
          role: "assistant",
          timestamp: new Date(),
          type: "report"
        }
        setMessages(prev => [...prev, errorMessage])
      } else {
        processAIResponse(aiResponse)
        setConversationHistory(prev => [...prev, { role: "user", parts: [{ text: `User uploaded a file: ${file.name}. The AI analyzed its contents.` }] }])
        setConversationHistory(prev => [...prev, { role: "model", parts: [{ text: JSON.stringify(aiResponse) }] }])
      }
    } catch (error) {
      console.error("Error processing file:", error)
      toast({
        title: "File Processing Error",
        description: "Sorry, I couldn't process the uploaded file. Please try again.",
        variant: "destructive"
      })
    } finally {
      setIsLoading(false)
    }
  }

  const convertFileToBase64 = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader()
      reader.onloadend = () => {
        const base64 = reader.result as string
        resolve(base64.split(',')[1])
      }
      reader.onerror = reject
      reader.readAsDataURL(file)
    })
  }

  const getAIAssessmentForFile = async (base64Data: string, mimeType: string): Promise<AIResponse> => {
    const systemInstruction = {
      parts: [{ 
        text: `You are "MediAssist", an AI Healthcare Triage Assistant. Your task is to analyze the provided medical report (PDF) and provide a clear, easy-to-understand conclusion for the user. CRITICAL RULES: 1. You are NOT a medical doctor. Your suggestions are for informational purposes only. 2. You MUST start every analysis with the disclaimer: "⚠️ IMPORTANT DISCLAIMER: I am an AI assistant, not a medical professional. This is not a diagnosis. Please consult a doctor for any health concerns." 3. Analyze the content of the file, identify key findings, and summarize them in the 'triageReasoning' field. This summary should act as the main conclusion of the report for the user. Determine a triage level (severity) based on the findings. 4. Your entire response MUST be in a valid JSON format, adhering to the provided schema. Extract key medical terms from the report for the 'possibleConditions' field, describing what they mean in simple terms. 5. **DO NOT ask follow-up questions or use the 'followUpQuestions' field.** Your analysis must be a complete, final conclusion based solely on the provided document. If the document is inconclusive or lacks detail, state this limitation clearly in the 'triageReasoning' and set the triage level to 'Info' or 'Routine' as appropriate.` 
      }]
    }

    const prompt = "Analyze the attached medical report and provide a direct, final conclusion. Do not ask any questions. Summarize the key findings for the patient in the 'triageReasoning' field. Provide a full triage assessment including the severity (triageLevel), any conditions mentioned, a suggested specialist, and a recommended next step based *only* on the information in the report."

    const contents = [{
      role: "user",
      parts: [
        { text: prompt },
        { inlineData: { mimeType: mimeType, data: base64Data } }
      ]
    }]

    const payload = {
      contents: contents,
      systemInstruction: systemInstruction,
      generationConfig: {
        responseMimeType: "application/json",
        responseSchema: {
          type: "OBJECT",
          properties: {
            "disclaimer": { "type": "STRING" },
            "triageLevel": { "type": "STRING", "enum": ["Emergency", "Urgent", "Routine", "Info"] },
            "triageReasoning": { "type": "STRING" },
            "possibleConditions": {
              "type": "ARRAY",
              "items": {
                "type": "OBJECT",
                "properties": {
                  "name": { "type": "STRING" },
                  "description": { "type": "STRING" }
                },
                "required": ["name", "description"]
              }
            },
            "suggestedSpecialist": { "type": "STRING" },
            "recommendedAction": { "type": "STRING" },
            "followUpQuestions": { "type": "ARRAY", "items": { "type": "STRING" }}
          },
          required: ["disclaimer", "triageLevel", "triageReasoning", "possibleConditions", "suggestedSpecialist", "recommendedAction", "followUpQuestions"]
        }
      }
    }

    try {
      const response = await fetch(GENERATE_API_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      })

      if (!response.ok) {
        const errorBody = await response.text()
        console.error("API Error Response:", errorBody)
        throw new Error(`API call failed with status: ${response.status}`)
      }

      const result = await response.json()
      const candidate = result.candidates?.[0]

      if (candidate && candidate.content?.parts?.[0]?.text) {
        return JSON.parse(candidate.content.parts[0].text)
      } else if (result.promptFeedback?.blockReason) {
        throw new Error(`Request blocked. Reason: ${result.promptFeedback.blockReason}`)
      } else {
        console.error("Invalid API Response Structure:", result)
        throw new Error("Invalid response structure from API after file analysis.")
      }
    } catch (error) {
      console.error("Error calling Gemini API for file:", error)
      return { 
        error: `I'm having trouble analyzing the report. Reason: ${error instanceof Error ? error.message : 'Unknown error'}`,
        disclaimer: "",
        triageLevel: "Info",
        triageReasoning: "",
        possibleConditions: [],
        suggestedSpecialist: "",
        recommendedAction: "",
        followUpQuestions: []
      }
    }
  }

  // Remove duplicate analyzeReport function - using enhanced AI analysis instead

  const getGeneralResponse = async (query: string): Promise<string> => {
    await new Promise(resolve => setTimeout(resolve, 1500))
    
    return `I understand you're asking about "${query}". As your AI health assistant, I can help you with:

• **Symptom Analysis** - Describe your symptoms for preliminary guidance
• **Report Analysis** - Upload medical reports for explanation
• **Mood Tracking** - Log and track your wellness
• **Health Tips** - Get personalized health recommendations

How can I assist you today?`
  }

  // Removed duplicate handleFileUpload function - using enhanced version above

  const logMood = () => {
    const newEntry: MoodEntry = {
      id: Date.now().toString(),
      mood: currentMood.mood,
      energy: currentMood.energy,
      stress: currentMood.stress,
      timestamp: new Date()
    }
    
    setMoodEntries(prev => [...prev, newEntry])
    toast({
      title: "Mood Logged",
      description: "Your mood has been recorded successfully."
    })
  }

  const getMoodIcon = (mood: number) => {
    if (mood >= 4) return <Smile className="h-5 w-5 text-green-500" />
    if (mood >= 3) return <Meh className="h-5 w-5 text-yellow-500" />
    return <Frown className="h-5 w-5 text-red-500" />
  }

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case "High": return "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200"
      case "Mild": return "bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200"
      case "Normal": return "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200"
      default: return "bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-200"
    }
  }

  const renderChatInterface = () => (
    <div className="flex flex-col h-full">
      <ScrollArea className="flex-1 p-4" ref={scrollAreaRef}>
        <div className="space-y-4 max-w-4xl mx-auto">
          {messages.length === 0 && (
            <div className="text-center py-8">
              <div className="flex items-center justify-center w-16 h-16 rounded-full bg-primary/10 mb-4 mx-auto">
                <Stethoscope className="h-8 w-8 text-primary" />
              </div>
              <h2 className="text-2xl font-bold text-foreground mb-2">Your AI Health Assistant</h2>
              <p className="text-muted-foreground mb-6">
                I can help you with health questions, mood tracking, and personalized health guidance.
              </p>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 max-w-2xl mx-auto">
                <Button 
                  variant="outline" 
                  className="h-auto p-4 justify-start text-left"
                  onClick={() => setActiveTab("mood")}
                >
                  <div className="flex items-start gap-3">
                    <Heart className="h-5 w-5 text-pink-600 mt-0.5" />
                    <div>
                      <div className="font-medium">Mood Tracking</div>
                      <div className="text-sm text-muted-foreground">Track your wellness</div>
                    </div>
                  </div>
                </Button>
                <Button 
                  variant="outline" 
                  className="h-auto p-4 justify-start text-left"
                  onClick={() => setActiveTab("tips")}
                >
                  <div className="flex items-start gap-3">
                    <Sparkles className="h-5 w-5 text-green-600 mt-0.5" />
                    <div>
                      <div className="font-medium">Health Tips</div>
                      <div className="text-sm text-muted-foreground">Personalized advice</div>
                    </div>
                  </div>
                </Button>
              </div>
            </div>
          )}

           {messages.map((message) => (
             <div key={message.id} className={`flex flex-col rounded-xl shadow-sm border ${
               message.role === "user" 
                 ? "bg-primary text-primary-foreground self-end ml-[calc(100%-24rem-1rem)] p-2 max-w-[24rem]" 
                 : "bg-card text-foreground self-start mr-32 p-4 border-border max-w-lg md:max-w-xl"
             }`}>
              <div className="message-content">
                {message.isHtml ? (
                  <div dangerouslySetInnerHTML={{ __html: message.content }} />
                ) : (
                  <MarkdownMessage
                    content={message.content}
                    role={message.role}
                    timestamp={message.timestamp}
                  />
                )}
              </div>
               <div className={`text-xs ${
                 message.role === "user" ? "text-primary-foreground/70 mt-0.5" : "text-muted-foreground mt-2"
               }`}>
                {message.timestamp.toLocaleTimeString()}
              </div>
            </div>
          ))}

          {isLoading && (
            <div className="flex gap-3 p-4 rounded-lg bg-muted mr-32 self-start">
              <div className="flex items-center justify-center w-8 h-8 rounded-full bg-accent text-accent-foreground flex-shrink-0">
                <Brain className="h-4 w-4" />
              </div>
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-sm font-medium">AI Assistant</span>
                  <span className="text-xs text-muted-foreground">analyzing...</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="flex space-x-1">
                    <div className="w-2 h-2 bg-muted-foreground rounded-full animate-bounce [animation-delay:-0.3s]"></div>
                    <div className="w-2 h-2 bg-muted-foreground rounded-full animate-bounce [animation-delay:-0.15s]"></div>
                    <div className="w-2 h-2 bg-muted-foreground rounded-full animate-bounce"></div>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </ScrollArea>

      <div className="border-t p-4">
        <div className="flex gap-2 max-w-4xl mx-auto">
          {/* File Upload Button */}
          <label htmlFor="file-upload" className="p-3 bg-secondary hover:bg-secondary/80 text-secondary-foreground rounded-lg transition-colors flex items-center justify-center cursor-pointer border border-border">
            <Paperclip className="h-4 w-4" />
          </label>
          <input 
            type="file" 
            id="file-upload" 
            className="hidden" 
            accept=".pdf"
            onChange={handleFileUpload}
          />

          <Input
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            placeholder="Describe symptoms or upload a report..."
            onKeyPress={(e) => e.key === "Enter" && handleSendMessage(inputValue)}
            disabled={isLoading}
            className="flex-1"
          />

          {/* Voice Input Button */}
          <Button
            type="button"
            variant="outline"
            onClick={handleVoiceInput}
            disabled={isLoading || !isVoiceSupported}
            className={`p-3 ${isListening ? 'bg-primary/10 animate-pulse' : ''}`}
            title={!isVoiceSupported ? "Voice recognition not supported in your browser" : isListening ? "Stop listening" : "Start voice input"}
          >
            {isListening ? <MicOff className="h-4 w-4" /> : <Mic className="h-4 w-4" />}
          </Button>

          <Button 
            onClick={() => handleSendMessage(inputValue)}
            disabled={isLoading || !inputValue.trim()}
          >
            {isLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
          </Button>
        </div>
      </div>
    </div>
  )

  const renderSymptomAnalysis = () => (
    <div className="p-6 space-y-6">
      <div className="text-center">
        <Stethoscope className="h-12 w-12 text-blue-600 mx-auto mb-4" />
        <h2 className="text-2xl font-bold mb-2">Symptom Analysis</h2>
        <p className="text-muted-foreground">Describe your symptoms and I'll provide preliminary guidance</p>
      </div>

      <div className="max-w-2xl mx-auto space-y-4">
        <Input
          placeholder="Describe your symptoms in detail..."
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
          onKeyPress={(e) => e.key === "Enter" && handleSendMessage(inputValue, "symptom")}
        />
        <Button 
          onClick={() => handleSendMessage(inputValue, "symptom")}
          disabled={!inputValue.trim()}
          className="w-full"
        >
          Analyze Symptoms
        </Button>
      </div>

      {symptomAnalysis && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Activity className="h-5 w-5" />
              Analysis Results
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <h4 className="font-semibold mb-2">Possible Conditions:</h4>
              {symptomAnalysis.possibleConditions.map((condition, index) => (
                <div key={index} className="flex items-center justify-between p-3 bg-muted rounded-lg mb-2">
                  <div>
                    <span className="font-medium">{condition.condition}</span>
                    <div className="flex items-center gap-2 mt-1">
                      <Progress value={condition.confidence} className="w-20 h-2" />
                      <span className="text-sm text-muted-foreground">{condition.confidence}%</span>
                    </div>
                  </div>
                  <Badge className={getSeverityColor(condition.severity)}>
                    {condition.severity}
                  </Badge>
                </div>
              ))}
            </div>
            
            <div>
              <h4 className="font-semibold mb-2">Recommendations:</h4>
              <ul className="space-y-1">
                {symptomAnalysis.recommendations.map((rec, index) => (
                  <li key={index} className="flex items-start gap-2">
                    <span className="text-primary">•</span>
                    <span>{rec}</span>
                  </li>
                ))}
              </ul>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )

  const renderReportAnalysis = () => (
    <div className="p-6 space-y-6">
      <div className="text-center">
        <FileText className="h-12 w-12 text-purple-600 mx-auto mb-4" />
        <h2 className="text-2xl font-bold mb-2">Medical Report Analysis</h2>
        <p className="text-muted-foreground">Upload your medical reports for AI-powered analysis</p>
      </div>

      <div className="max-w-2xl mx-auto space-y-4">
        <div className="border-2 border-dashed border-muted-foreground/25 rounded-lg p-8 text-center">
          <Upload className="h-8 w-8 mx-auto mb-4 text-muted-foreground" />
          <p className="text-sm text-muted-foreground mb-4">
            Upload PDF medical reports for analysis
          </p>
          <input
            type="file"
            accept=".pdf"
            onChange={handleFileUpload}
            className="hidden"
            id="file-upload"
          />
          <label htmlFor="file-upload">
            <Button variant="outline" asChild>
              <span>Choose PDF File</span>
            </Button>
          </label>
          {uploadedFile && (
            <p className="text-sm text-green-600 mt-2">
              ✓ {uploadedFile.name} uploaded
            </p>
          )}
        </div>

        <div className="space-y-2">
          <label className="text-sm font-medium">Or describe your report:</label>
          <Input
            placeholder="Describe your medical report findings..."
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            onKeyPress={(e) => e.key === "Enter" && handleSendMessage(inputValue, "report")}
          />
          <Button 
            onClick={() => handleSendMessage(inputValue, "report")}
            disabled={!inputValue.trim()}
            className="w-full"
          >
            Analyze Report
          </Button>
        </div>
      </div>
    </div>
  )

  const renderMoodTracking = () => (
    <div className="p-6 space-y-6">
      <div className="text-center">
        <Heart className="h-12 w-12 text-pink-600 mx-auto mb-4" />
        <h2 className="text-2xl font-bold mb-2">Mood & Wellness Tracking</h2>
        <p className="text-muted-foreground">Track your daily mood and wellness metrics</p>
      </div>

      <div className="max-w-2xl mx-auto space-y-6">
        <Card>
          <CardHeader>
            <CardTitle>How are you feeling today?</CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="space-y-4">
              <div>
                <label className="text-sm font-medium mb-2 block">Mood (1-5)</label>
                <div className="flex items-center gap-4">
                  <span className="text-sm">😞</span>
                  <input
                    type="range"
                    min="1"
                    max="5"
                    value={currentMood.mood}
                    onChange={(e) => setCurrentMood(prev => ({ ...prev, mood: parseInt(e.target.value) }))}
                    className="flex-1"
                  />
                  <span className="text-sm">😊</span>
                  <span className="text-sm font-medium">{currentMood.mood}</span>
                </div>
              </div>

              <div>
                <label className="text-sm font-medium mb-2 block">Energy Level (1-5)</label>
                <div className="flex items-center gap-4">
                  <span className="text-sm">😴</span>
                  <input
                    type="range"
                    min="1"
                    max="5"
                    value={currentMood.energy}
                    onChange={(e) => setCurrentMood(prev => ({ ...prev, energy: parseInt(e.target.value) }))}
                    className="flex-1"
                  />
                  <span className="text-sm">⚡</span>
                  <span className="text-sm font-medium">{currentMood.energy}</span>
                </div>
              </div>

              <div>
                <label className="text-sm font-medium mb-2 block">Stress Level (1-5)</label>
                <div className="flex items-center gap-4">
                  <span className="text-sm">😌</span>
                  <input
                    type="range"
                    min="1"
                    max="5"
                    value={currentMood.stress}
                    onChange={(e) => setCurrentMood(prev => ({ ...prev, stress: parseInt(e.target.value) }))}
                    className="flex-1"
                  />
                  <span className="text-sm">😰</span>
                  <span className="text-sm font-medium">{currentMood.stress}</span>
                </div>
              </div>
            </div>

            <Button onClick={logMood} className="w-full">
              Log Today's Mood
            </Button>
          </CardContent>
        </Card>

        {moodEntries.length > 0 && (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <TrendingUp className="h-5 w-5" />
                Mood History
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {moodEntries.slice(-5).reverse().map((entry) => (
                  <div key={entry.id} className="flex items-center justify-between p-3 bg-muted rounded-lg">
                    <div className="flex items-center gap-3">
                      {getMoodIcon(entry.mood)}
                      <div>
                        <div className="text-sm font-medium">
                          {entry.timestamp.toLocaleDateString()}
                        </div>
                        <div className="text-xs text-muted-foreground">
                          Mood: {entry.mood}/5 • Energy: {entry.energy}/5 • Stress: {entry.stress}/5
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Button variant="outline" className="h-auto p-4">
            <div className="flex items-center gap-3">
              <Brain className="h-5 w-5" />
              <div className="text-left">
                <div className="font-medium">Breathing Exercise</div>
                <div className="text-sm text-muted-foreground">Guided meditation</div>
              </div>
            </div>
          </Button>
          <Button variant="outline" className="h-auto p-4">
            <div className="flex items-center gap-3">
              <Heart className="h-5 w-5" />
              <div className="text-left">
                <div className="font-medium">Zen Garden</div>
                <div className="text-sm text-muted-foreground">Relaxation space</div>
              </div>
            </div>
          </Button>
        </div>
      </div>
    </div>
  )

  const renderHealthTips = () => {
    // Group tips by category
    const tipsByCategory = healthTips.reduce((acc, tip) => {
      if (!acc[tip.category]) {
        acc[tip.category] = []
      }
      acc[tip.category].push(tip)
      return acc
    }, {} as Record<string, HealthTip[]>)

    const getCategoryIcon = (category: string) => {
      switch (category) {
        case "nutrition": return <Heart className="h-4 w-4 text-green-600 dark:text-green-400" />
        case "exercise": return <Activity className="h-4 w-4 text-blue-600 dark:text-blue-400" />
        case "mental-health": return <Brain className="h-4 w-4 text-purple-600 dark:text-purple-400" />
        case "prevention": return <Shield className="h-4 w-4 text-orange-600 dark:text-orange-400" />
        default: return <Sparkles className="h-4 w-4 text-primary" />
      }
    }

    const getCategoryColor = (category: string) => {
      switch (category) {
        case "nutrition": return "border-green-200 bg-green-50 dark:border-green-800 dark:bg-green-950/30"
        case "exercise": return "border-blue-200 bg-blue-50 dark:border-blue-800 dark:bg-blue-950/30"
        case "mental-health": return "border-purple-200 bg-purple-50 dark:border-purple-800 dark:bg-purple-950/30"
        case "prevention": return "border-orange-200 bg-orange-50 dark:border-orange-800 dark:bg-orange-950/30"
        default: return "border-gray-200 bg-gray-50 dark:border-gray-700 dark:bg-gray-800/30"
      }
    }

    return (
      <div className="p-6 space-y-6">
        <div className="text-center">
          <Sparkles className="h-12 w-12 text-green-600 mx-auto mb-4" />
          <h2 className="text-2xl font-bold mb-2">Personalized Health Tips</h2>
          <p className="text-muted-foreground">AI-generated health recommendations based on your profile</p>
        </div>

        <div className="max-w-4xl mx-auto space-y-8">
          {Object.entries(tipsByCategory).map(([category, tips]) => (
            <div key={category} className="space-y-4">
              <div className="flex items-center gap-2 mb-4">
                {getCategoryIcon(category)}
                <h3 className="text-lg font-semibold capitalize">
                  {category.replace("-", " ")} Tips
                </h3>
                <Badge variant="outline" className="text-xs">
                  {tips.length} tips
                </Badge>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {tips.map((tip) => (
                  <Card key={tip.id} className={`${getCategoryColor(tip.category)}`}>
                    <CardContent className="p-4">
                      <div className="flex items-start gap-3">
                        <div className="flex items-center justify-center w-8 h-8 rounded-full bg-primary/10 dark:bg-primary/20 flex-shrink-0">
                          {getCategoryIcon(tip.category)}
                        </div>
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-2">
                            <h4 className="font-semibold text-sm">{tip.title}</h4>
                            {tip.personalized && (
                              <Badge variant="secondary" className="text-xs">
                                Personalized
                              </Badge>
                            )}
                          </div>
                          <p className="text-sm text-muted-foreground">{tip.content}</p>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    )
  }

  const renderAppointments = () => (
    <div className="p-6 space-y-6">
      <div className="text-center">
        <Calendar className="h-12 w-12 text-blue-600 mx-auto mb-4" />
        <h2 className="text-2xl font-bold mb-2">Your Appointments</h2>
        <p className="text-muted-foreground">Manage your upcoming medical appointments</p>
      </div>

      <div className="max-w-4xl mx-auto">
        <UpcomingAppointments
          appointments={appointments}
          onCancelAppointment={handleCancelAppointment}
          onRescheduleAppointment={handleRescheduleAppointment}
        />
      </div>
    </div>
  )

  const renderCalendarModal = () => (
    <Dialog open={isCalendarOpen} onOpenChange={setIsCalendarOpen}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Book an Appointment</DialogTitle>
        </DialogHeader>
        <div className="space-y-4">
          <div className="grid grid-cols-7 gap-2 text-center text-sm">
            {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(day => (
              <div key={day} className="font-semibold text-muted-foreground p-2">
                {day}
              </div>
            ))}
            {Array.from({ length: 35 }, (_, i) => {
              const date = new Date()
              date.setDate(date.getDate() - date.getDay() + i)
              const isCurrentMonth = date.getMonth() === new Date().getMonth()
              const isPast = date < new Date()
              const isSelected = selectedDate && date.toDateString() === selectedDate.toDateString()
              
              return (
                <button
                  key={i}
                  onClick={() => !isPast && setSelectedDate(date)}
                  disabled={isPast}
                  className={`p-2 rounded-full transition-colors ${
                    isPast 
                      ? 'text-muted-foreground cursor-not-allowed' 
                      : isSelected
                      ? 'bg-primary text-primary-foreground'
                      : 'hover:bg-primary/10'
                  } ${!isCurrentMonth ? 'text-muted-foreground' : ''}`}
                >
                  {date.getDate()}
                </button>
              )
            })}
          </div>
          
          {selectedDate && (
            <div className="mt-4">
              <h3 className="font-semibold mb-2 text-center">
                Available Times for {selectedDate.toLocaleDateString()}
              </h3>
              <div className="grid grid-cols-3 gap-2">
                {['09:00 AM', '10:00 AM', '11:00 AM', '02:00 PM', '03:00 PM', '04:00 PM'].map(time => (
                  <Button
                    key={time}
                    variant="outline"
                    size="sm"
                    onClick={() => bookAppointment(selectedDate, time)}
                    className="text-xs"
                  >
                    {time}
                  </Button>
                ))}
              </div>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  )

  const bookAppointment = (date: Date, time: string) => {
    setIsCalendarOpen(false)
    
    const confirmationHtml = `
      <div class="p-3 bg-green-900/60 rounded-lg border border-green-700">
        <h3 class="font-bold text-lg text-green-300 flex items-center gap-2">
          <Check className="h-5 w-5" />
          Appointment Confirmed!
        </h3>
        <p class="mt-2">Your appointment is booked for <strong>${date.toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" })} at ${time}</strong>. You will receive a confirmation shortly.</p>
        <Button 
          onClick={generateDoctorsNote} 
          className="mt-4 w-full p-2 bg-green-600 hover:bg-green-500 text-white rounded-lg transition-colors font-semibold flex items-center justify-center gap-2"
        >
          ✨ Draft a note for my doctor
        </Button>
      </div>
    `

    const confirmationMessage: Message = {
      id: Date.now().toString(),
      content: confirmationHtml,
      role: "assistant",
      timestamp: new Date(),
      type: "general",
      isHtml: true
    }
    
    setMessages(prev => [...prev, confirmationMessage])
    setConversationHistory(prev => [...prev, { 
      role: "model", 
      parts: [{ text: `Appointment confirmed for ${date.toLocaleDateString()} at ${time}.` }] 
    }])
  }

  return (
    <div className="h-full bg-background relative">
      <Tabs value={activeTab} onValueChange={(value) => setActiveTab(value as any)} className="h-full flex flex-col">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="chat">Chat</TabsTrigger>
          <TabsTrigger value="mood">Mood</TabsTrigger>
          <TabsTrigger value="tips">Tips</TabsTrigger>
          <TabsTrigger value="appointments">Appointments</TabsTrigger>
        </TabsList>
        
        <div className="flex-1 overflow-hidden">
          <TabsContent value="chat" className="h-full">
            {renderChatInterface()}
          </TabsContent>
          <TabsContent value="mood" className="h-full overflow-y-auto">
            {renderMoodTracking()}
          </TabsContent>
          <TabsContent value="tips" className="h-full overflow-y-auto">
            {renderHealthTips()}
          </TabsContent>
          <TabsContent value="appointments" className="h-full overflow-y-auto">
            {renderAppointments()}
          </TabsContent>
        </div>
      </Tabs>
      
      {/* Floating SOS Button */}
      <Button
        onClick={() => setIsSOSOpen(true)}
        className="fixed bottom-6 right-6 h-16 w-16 rounded-full bg-red-600 hover:bg-red-700 text-white shadow-2xl z-50 animate-pulse"
        size="lg"
      >
        <AlertTriangle className="h-8 w-8" />
      </Button>
      
      {renderCalendarModal()}
      <SOSEmergencyMap 
        isOpen={isSOSOpen} 
        onClose={() => setIsSOSOpen(false)}
        onBookEmergency={handleEmergencyBooking}
      />
    </div>
  )
}
