import { type NextRequest, NextResponse } from "next/server"
import { generateResponse } from "@/lib/google-ai"

export async function POST(request: NextRequest) {
  try {
    const { symptoms, basicInfo, symptomDetails } = await request.json()

    if (!symptoms || !Array.isArray(symptoms) || symptoms.length === 0) {
      return NextResponse.json({ error: "Symptoms are required" }, { status: 400 })
    }

    // Create a detailed prompt for symptom analysis
    const prompt = `
As a medical AI assistant, please analyze the following symptoms and provide guidance:

Patient Information:
- Age: ${basicInfo?.age || "Not provided"}
- Gender: ${basicInfo?.gender || "Not provided"}
- Primary Concern: ${basicInfo?.primaryConcern || "Not provided"}

Symptoms:
${symptoms.map((symptom) => `- ${symptom}`).join("\n")}

Symptom Details:
- Duration: ${symptomDetails?.duration || "Not provided"}
- Severity: ${symptomDetails?.severity || "Not provided"}
- Additional Information: ${symptomDetails?.additionalInfo || "None provided"}

Please provide:
1. A brief assessment of the urgency level (low, medium, high, emergency)
2. Possible explanations for these symptoms
3. Recommended next steps
4. When to seek immediate medical attention

Important: Always emphasize that this is for educational purposes only and professional medical advice should be sought.
`

    const response = await generateResponse(prompt)

    // Parse the response to extract urgency level
    let urgency = "medium"
    if (response.toLowerCase().includes("emergency") || response.toLowerCase().includes("immediate")) {
      urgency = "emergency"
    } else if (response.toLowerCase().includes("high urgency") || response.toLowerCase().includes("urgent")) {
      urgency = "high"
    } else if (response.toLowerCase().includes("low urgency") || response.toLowerCase().includes("mild")) {
      urgency = "low"
    }

    return NextResponse.json({
      assessment: response,
      urgency,
      timestamp: new Date().toISOString(),
    })
  } catch (error) {
    console.error("Symptom checker API error:", error)
    return NextResponse.json({ error: "Failed to analyze symptoms" }, { status: 500 })
  }
}
