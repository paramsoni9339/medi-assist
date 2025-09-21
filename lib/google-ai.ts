import { GoogleGenerativeAI } from "@google/generative-ai"

const API_KEY = "1PAZeAHfzZjyQkoNne9UkqnXLpcFbKGW5D"

if (!API_KEY) {
  throw new Error("Google API key is required")
}

const genAI = new GoogleGenerativeAI(API_KEY)

export const model = genAI.getGenerativeModel({
  model: "gemini-1.5-flash",
  generationConfig: {
    temperature: 0.7,
    topP: 0.8,
    topK: 40,
    maxOutputTokens: 2048,
  },
})

export async function generateResponse(prompt: string, context?: string) {
  try {
    const fullPrompt = context
      ? `Context: ${context}\n\nUser Question: ${prompt}\n\nPlease provide a helpful medical information response. Remember to always advise consulting healthcare professionals for medical decisions.`
      : `${prompt}\n\nPlease provide helpful medical information. Always advise consulting healthcare professionals for medical decisions.`

    const result = await model.generateContent(fullPrompt)
    const response = await result.response
    return response.text()
  } catch (error) {
    console.error("Error generating AI response:", error)
    throw new Error("Failed to generate AI response")
  }
}

export async function analyzeDocument(text: string, userQuestion?: string) {
  try {
    const prompt = userQuestion
      ? `Please analyze this medical document and answer the user's question: "${userQuestion}"\n\nDocument content:\n${text}\n\nProvide a clear, educational response while emphasizing the importance of consulting healthcare professionals.`
      : `Please analyze this medical document and provide key insights:\n\n${text}\n\nProvide a summary of key findings, explain any medical terms, and emphasize consulting healthcare professionals for interpretation.`

    const result = await model.generateContent(prompt)
    const response = await result.response
    return response.text()
  } catch (error) {
    console.error("Error analyzing document:", error)
    throw new Error("Failed to analyze document")
  }
}
