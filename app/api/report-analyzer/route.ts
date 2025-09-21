import { type NextRequest, NextResponse } from "next/server"
import { analyzeDocument } from "@/lib/google-ai"

export async function POST(request: NextRequest) {
  try {
    const { documentText, fileName, analysisType } = await request.json()

    if (!documentText) {
      return NextResponse.json({ error: "Document text is required" }, { status: 400 })
    }

    // Create specialized prompts based on analysis type
    let prompt = ""

    switch (analysisType) {
      case "blood-work":
        prompt = `Please analyze this blood work report and provide:
1. Summary of key findings
2. Values outside normal ranges (if any)
3. Explanation of what each test measures
4. Recommendations for follow-up
5. Important notes about the results

Document: ${documentText}

Please format the response in a clear, educational manner for patients.`
        break

      case "imaging":
        prompt = `Please analyze this medical imaging report and provide:
1. Summary of findings
2. Explanation of medical terminology
3. Clinical significance of findings
4. Recommended follow-up actions
5. Questions to ask your doctor

Document: ${documentText}

Please explain in patient-friendly language while maintaining accuracy.`
        break

      default:
        prompt = `Please analyze this medical report and provide a comprehensive summary:
1. Key findings and results
2. Explanation of medical terms
3. Clinical significance
4. Recommended next steps
5. Important questions for healthcare provider

Document: ${documentText}

Please provide clear, educational information while emphasizing the importance of professional medical interpretation.`
    }

    const analysis = await analyzeDocument(documentText, prompt)

    return NextResponse.json({
      analysis,
      fileName: fileName || "Medical Report",
      analysisType: analysisType || "general",
      timestamp: new Date().toISOString(),
    })
  } catch (error) {
    console.error("Report analyzer API error:", error)
    return NextResponse.json({ error: "Failed to analyze report" }, { status: 500 })
  }
}
