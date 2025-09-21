"use client"

import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { MessageSquare, FileText, Calendar, Activity } from "lucide-react"
import { ChatModal } from "@/components/chat-modal"
import { SymptomChecker } from "@/components/symptom-checker"
import { ReportAnalyzer } from "@/components/report-analyzer"
import { AppointmentBooking } from "@/components/appointment-booking"

export function FeatureCards() {
  const [isChatOpen, setIsChatOpen] = useState(false)
  const [isSymptomCheckerOpen, setIsSymptomCheckerOpen] = useState(false)
  const [isReportAnalyzerOpen, setIsReportAnalyzerOpen] = useState(false)
  const [isAppointmentBookingOpen, setIsAppointmentBookingOpen] = useState(false)

  const features = [
    {
      icon: MessageSquare,
      title: "AI Medical Assistant",
      description: "Chat with our AI assistant for medical questions and guidance",
      action: "Start Chat",
      onClick: () => setIsChatOpen(true),
      gradient: "from-blue-500/10 to-cyan-500/10",
      iconColor: "text-blue-600 dark:text-blue-400",
    },
    {
      icon: Activity,
      title: "Check Your Symptoms",
      description: "AI-powered symptom checker to help understand your health concerns",
      action: "Start Triage",
      onClick: () => setIsSymptomCheckerOpen(true),
      gradient: "from-green-500/10 to-emerald-500/10",
      iconColor: "text-green-600 dark:text-green-400",
    },
    {
      icon: FileText,
      title: "Understand Your Report",
      description: "Upload and analyze your medical reports with AI assistance",
      action: "Upload Report",
      onClick: () => setIsReportAnalyzerOpen(true),
      gradient: "from-purple-500/10 to-violet-500/10",
      iconColor: "text-purple-600 dark:text-purple-400",
    },
    {
      icon: Calendar,
      title: "Book an Appointment",
      description: "Schedule appointments with healthcare providers in your area",
      action: "Find a Doctor",
      onClick: () => setIsAppointmentBookingOpen(true),
      gradient: "from-orange-500/10 to-red-500/10",
      iconColor: "text-orange-600 dark:text-orange-400",
    },
  ]

  return (
    <>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {features.map((feature, index) => {
          const IconComponent = feature.icon
          return (
            <Card
              key={index}
              className={`relative overflow-hidden transition-all duration-200 hover:shadow-lg hover:scale-[1.02] cursor-pointer bg-gradient-to-br ${feature.gradient}`}
              onClick={feature.onClick}
            >
              <CardHeader className="pb-3">
                <div className={`w-12 h-12 rounded-lg bg-background/50 flex items-center justify-center mb-3`}>
                  <IconComponent className={`h-6 w-6 ${feature.iconColor}`} />
                </div>
                <CardTitle className="text-lg font-semibold text-balance">{feature.title}</CardTitle>
                <CardDescription className="text-sm text-muted-foreground text-pretty">
                  {feature.description}
                </CardDescription>
              </CardHeader>
              <CardContent className="pt-0">
                <Button
                  className="w-full"
                  variant="default"
                  onClick={(e) => {
                    e.stopPropagation()
                    feature.onClick()
                  }}
                >
                  {feature.action}
                </Button>
              </CardContent>
            </Card>
          )
        })}
      </div>

      {/* Modals */}
      <ChatModal isOpen={isChatOpen} onClose={() => setIsChatOpen(false)} />

      <SymptomChecker isOpen={isSymptomCheckerOpen} onClose={() => setIsSymptomCheckerOpen(false)} />

      <ReportAnalyzer isOpen={isReportAnalyzerOpen} onClose={() => setIsReportAnalyzerOpen(false)} />

      <AppointmentBooking isOpen={isAppointmentBookingOpen} onClose={() => setIsAppointmentBookingOpen(false)} />
    </>
  )
}
