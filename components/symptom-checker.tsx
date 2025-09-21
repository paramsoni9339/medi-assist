"use client"

import { useState } from "react"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Checkbox } from "@/components/ui/checkbox"
import { AlertTriangle, Activity, ArrowRight, ArrowLeft } from "lucide-react"

interface SymptomCheckerProps {
  isOpen: boolean
  onClose: () => void
}

interface Symptom {
  id: string
  name: string
  category: string
}

interface Assessment {
  urgency: "low" | "medium" | "high" | "emergency"
  title: string
  description: string
  recommendations: string[]
  nextSteps: string[]
}

export function SymptomChecker({ isOpen, onClose }: SymptomCheckerProps) {
  const [step, setStep] = useState<"basic" | "symptoms" | "details" | "results">("basic")
  const [basicInfo, setBasicInfo] = useState({
    age: "",
    gender: "",
    primaryConcern: "",
  })
  const [selectedSymptoms, setSelectedSymptoms] = useState<string[]>([])
  const [symptomDetails, setSymptomDetails] = useState({
    duration: "",
    severity: "",
    additionalInfo: "",
  })
  const [assessment, setAssessment] = useState<Assessment | null>(null)
  const [isLoading, setIsLoading] = useState(false)

  const commonSymptoms: Symptom[] = [
    { id: "headache", name: "Headache", category: "Neurological" },
    { id: "fever", name: "Fever", category: "General" },
    { id: "cough", name: "Cough", category: "Respiratory" },
    { id: "fatigue", name: "Fatigue", category: "General" },
    { id: "nausea", name: "Nausea", category: "Digestive" },
    { id: "chest-pain", name: "Chest Pain", category: "Cardiovascular" },
    { id: "shortness-breath", name: "Shortness of Breath", category: "Respiratory" },
    { id: "dizziness", name: "Dizziness", category: "Neurological" },
    { id: "stomach-pain", name: "Stomach Pain", category: "Digestive" },
    { id: "joint-pain", name: "Joint Pain", category: "Musculoskeletal" },
    { id: "skin-rash", name: "Skin Rash", category: "Dermatological" },
    { id: "sore-throat", name: "Sore Throat", category: "Respiratory" },
  ]

  const handleSymptomToggle = (symptomId: string) => {
    setSelectedSymptoms((prev) =>
      prev.includes(symptomId) ? prev.filter((id) => id !== symptomId) : [...prev, symptomId],
    )
  }

  const generateAssessment = async () => {
    setIsLoading(true)

    // Simulate AI assessment - in real app, this would call the Google AI API
    setTimeout(() => {
      const hasEmergencySymptoms =
        selectedSymptoms.includes("chest-pain") || selectedSymptoms.includes("shortness-breath")
      const hasHighSeverity = symptomDetails.severity === "severe"

      let urgency: Assessment["urgency"] = "low"
      let title = "Monitor Your Symptoms"
      let description = "Your symptoms appear to be mild and may resolve with self-care."
      let recommendations = ["Get plenty of rest", "Stay hydrated", "Monitor your symptoms"]
      let nextSteps = ["Contact your doctor if symptoms worsen", "Seek care if symptoms persist beyond a few days"]

      if (hasEmergencySymptoms) {
        urgency = "emergency"
        title = "Seek Immediate Medical Attention"
        description = "Your symptoms may indicate a serious condition that requires immediate medical evaluation."
        recommendations = [
          "Call 911 or go to the nearest emergency room immediately",
          "Do not drive yourself",
          "Have someone stay with you",
        ]
        nextSteps = ["Seek emergency care now", "Call emergency services if symptoms worsen"]
      } else if (hasHighSeverity || selectedSymptoms.length > 3) {
        urgency = "high"
        title = "Schedule Medical Appointment Soon"
        description = "Your symptoms suggest you should see a healthcare provider within the next day or two."
        recommendations = [
          "Contact your doctor today",
          "Rest and avoid strenuous activities",
          "Monitor symptoms closely",
        ]
        nextSteps = ["Schedule appointment with your primary care doctor", "Consider urgent care if symptoms worsen"]
      } else if (selectedSymptoms.length > 1 || symptomDetails.severity === "moderate") {
        urgency = "medium"
        title = "Consider Medical Consultation"
        description = "Your symptoms may benefit from medical evaluation, especially if they persist."
        recommendations = [
          "Schedule appointment with your doctor",
          "Continue self-care measures",
          "Keep track of symptom changes",
        ]
        nextSteps = ["Contact your doctor if symptoms don't improve in 2-3 days", "Seek care if new symptoms develop"]
      }

      setAssessment({
        urgency,
        title,
        description,
        recommendations,
        nextSteps,
      })

      setStep("results")
      setIsLoading(false)
    }, 2000)
  }

  const resetChecker = () => {
    setStep("basic")
    setBasicInfo({ age: "", gender: "", primaryConcern: "" })
    setSelectedSymptoms([])
    setSymptomDetails({ duration: "", severity: "", additionalInfo: "" })
    setAssessment(null)
  }

  const getUrgencyColor = (urgency: Assessment["urgency"]) => {
    switch (urgency) {
      case "emergency":
        return "text-red-600 bg-red-50 border-red-200"
      case "high":
        return "text-orange-600 bg-orange-50 border-orange-200"
      case "medium":
        return "text-yellow-600 bg-yellow-50 border-yellow-200"
      case "low":
        return "text-green-600 bg-green-50 border-green-200"
    }
  }

  const renderBasicInfo = () => (
    <div className="space-y-6">
      <div className="text-center">
        <Activity className="h-12 w-12 text-primary mx-auto mb-4" />
        <h3 className="text-lg font-semibold mb-2">Let's start with some basic information</h3>
        <p className="text-muted-foreground text-sm">This helps us provide more accurate guidance</p>
      </div>

      <div className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="age">Age</Label>
          <Input
            id="age"
            type="number"
            placeholder="Enter your age"
            value={basicInfo.age}
            onChange={(e) => setBasicInfo((prev) => ({ ...prev, age: e.target.value }))}
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="gender">Gender</Label>
          <Select
            value={basicInfo.gender}
            onValueChange={(value) => setBasicInfo((prev) => ({ ...prev, gender: value }))}
          >
            <SelectTrigger>
              <SelectValue placeholder="Select gender" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="male">Male</SelectItem>
              <SelectItem value="female">Female</SelectItem>
              <SelectItem value="other">Other</SelectItem>
              <SelectItem value="prefer-not-to-say">Prefer not to say</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-2">
          <Label htmlFor="concern">What's your main concern today?</Label>
          <Textarea
            id="concern"
            placeholder="Briefly describe what's bothering you..."
            value={basicInfo.primaryConcern}
            onChange={(e) => setBasicInfo((prev) => ({ ...prev, primaryConcern: e.target.value }))}
            rows={3}
          />
        </div>
      </div>

      <Button
        onClick={() => setStep("symptoms")}
        className="w-full"
        disabled={!basicInfo.age || !basicInfo.gender || !basicInfo.primaryConcern}
      >
        Continue <ArrowRight className="h-4 w-4 ml-2" />
      </Button>
    </div>
  )

  const renderSymptomSelection = () => (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <Button variant="ghost" onClick={() => setStep("basic")} className="p-0 h-auto">
          <ArrowLeft className="h-4 w-4 mr-2" /> Back
        </Button>
      </div>

      <div className="text-center">
        <h3 className="text-lg font-semibold mb-2">Select your symptoms</h3>
        <p className="text-muted-foreground text-sm">Choose all symptoms you're currently experiencing</p>
      </div>

      <div className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {commonSymptoms.map((symptom) => (
            <div key={symptom.id} className="flex items-center space-x-2">
              <Checkbox
                id={symptom.id}
                checked={selectedSymptoms.includes(symptom.id)}
                onCheckedChange={() => handleSymptomToggle(symptom.id)}
              />
              <Label htmlFor={symptom.id} className="flex-1 cursor-pointer">
                <div>
                  <span className="font-medium">{symptom.name}</span>
                  <Badge variant="outline" className="ml-2 text-xs">
                    {symptom.category}
                  </Badge>
                </div>
              </Label>
            </div>
          ))}
        </div>
      </div>

      <Button onClick={() => setStep("details")} className="w-full" disabled={selectedSymptoms.length === 0}>
        Continue <ArrowRight className="h-4 w-4 ml-2" />
      </Button>
    </div>
  )

  const renderSymptomDetails = () => (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <Button variant="ghost" onClick={() => setStep("symptoms")} className="p-0 h-auto">
          <ArrowLeft className="h-4 w-4 mr-2" /> Back
        </Button>
      </div>

      <div className="text-center">
        <h3 className="text-lg font-semibold mb-2">Tell us more about your symptoms</h3>
        <p className="text-muted-foreground text-sm">This helps us provide better guidance</p>
      </div>

      <div className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="duration">How long have you had these symptoms?</Label>
          <Select
            value={symptomDetails.duration}
            onValueChange={(value) => setSymptomDetails((prev) => ({ ...prev, duration: value }))}
          >
            <SelectTrigger>
              <SelectValue placeholder="Select duration" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="less-than-day">Less than a day</SelectItem>
              <SelectItem value="1-3-days">1-3 days</SelectItem>
              <SelectItem value="4-7-days">4-7 days</SelectItem>
              <SelectItem value="1-2-weeks">1-2 weeks</SelectItem>
              <SelectItem value="more-than-2-weeks">More than 2 weeks</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-2">
          <Label htmlFor="severity">How would you rate the severity?</Label>
          <Select
            value={symptomDetails.severity}
            onValueChange={(value) => setSymptomDetails((prev) => ({ ...prev, severity: value }))}
          >
            <SelectTrigger>
              <SelectValue placeholder="Select severity" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="mild">Mild - Barely noticeable</SelectItem>
              <SelectItem value="moderate">Moderate - Noticeable but manageable</SelectItem>
              <SelectItem value="severe">Severe - Significantly affecting daily activities</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-2">
          <Label htmlFor="additional">Any additional information?</Label>
          <Textarea
            id="additional"
            placeholder="Anything else you think might be relevant..."
            value={symptomDetails.additionalInfo}
            onChange={(e) => setSymptomDetails((prev) => ({ ...prev, additionalInfo: e.target.value }))}
            rows={3}
          />
        </div>
      </div>

      <Button
        onClick={generateAssessment}
        className="w-full"
        disabled={!symptomDetails.duration || !symptomDetails.severity || isLoading}
      >
        {isLoading ? (
          <>
            <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
            Analyzing...
          </>
        ) : (
          <>
            Get Assessment <ArrowRight className="h-4 w-4 ml-2" />
          </>
        )}
      </Button>
    </div>
  )

  const renderResults = () => (
    <div className="space-y-6">
      {assessment && (
        <>
          <Card className={`border-2 ${getUrgencyColor(assessment.urgency)}`}>
            <CardHeader>
              <div className="flex items-center gap-3">
                <AlertTriangle className="h-6 w-6" />
                <div>
                  <CardTitle className="text-lg">{assessment.title}</CardTitle>
                  <CardDescription className="text-current opacity-80">{assessment.description}</CardDescription>
                </div>
              </div>
            </CardHeader>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-base">Recommendations</CardTitle>
            </CardHeader>
            <CardContent>
              <ul className="space-y-2">
                {assessment.recommendations.map((rec, index) => (
                  <li key={index} className="flex items-start gap-2">
                    <div className="w-2 h-2 rounded-full bg-primary mt-2 flex-shrink-0"></div>
                    <span className="text-sm">{rec}</span>
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-base">Next Steps</CardTitle>
            </CardHeader>
            <CardContent>
              <ul className="space-y-2">
                {assessment.nextSteps.map((step, index) => (
                  <li key={index} className="flex items-start gap-2">
                    <div className="w-2 h-2 rounded-full bg-muted-foreground mt-2 flex-shrink-0"></div>
                    <span className="text-sm">{step}</span>
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>

          <div className="bg-muted/50 p-4 rounded-lg">
            <p className="text-sm text-muted-foreground">
              <strong>Important:</strong> This assessment is for informational purposes only and should not replace
              professional medical advice. Always consult with a healthcare provider for proper diagnosis and treatment.
            </p>
          </div>

          <div className="flex gap-3">
            <Button onClick={resetChecker} variant="outline" className="flex-1 bg-transparent">
              Start Over
            </Button>
            <Button onClick={onClose} className="flex-1">
              Done
            </Button>
          </div>
        </>
      )}
    </div>
  )

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>AI Symptom Checker</DialogTitle>
        </DialogHeader>

        <div className="py-4">
          {step === "basic" && renderBasicInfo()}
          {step === "symptoms" && renderSymptomSelection()}
          {step === "details" && renderSymptomDetails()}
          {step === "results" && renderResults()}
        </div>
      </DialogContent>
    </Dialog>
  )
}
