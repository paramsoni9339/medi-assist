"use client"

import { useState } from "react"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { FileText, Upload, X, AlertCircle, CheckCircle } from "lucide-react"
import { cn } from "@/lib/utils"

interface ReportAnalyzerProps {
  isOpen: boolean
  onClose: () => void
}

interface UploadedFile {
  id: string
  name: string
  size: number
  type: string
  file: File
}

export function ReportAnalyzer({ isOpen, onClose }: ReportAnalyzerProps) {
  const [uploadedFiles, setUploadedFiles] = useState<UploadedFile[]>([])
  const [isDragOver, setIsDragOver] = useState(false)
  const [isAnalyzing, setIsAnalyzing] = useState(false)
  const [analysis, setAnalysis] = useState<string | null>(null)

  const handleFileSelect = (files: FileList | null) => {
    if (!files) return

    const newFiles: UploadedFile[] = Array.from(files).map((file) => ({
      id: Math.random().toString(36).substr(2, 9),
      name: file.name,
      size: file.size,
      type: file.type,
      file,
    }))

    setUploadedFiles((prev) => [...prev, ...newFiles])
  }

  const removeFile = (fileId: string) => {
    setUploadedFiles((prev) => prev.filter((f) => f.id !== fileId))
  }

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return "0 Bytes"
    const k = 1024
    const sizes = ["Bytes", "KB", "MB", "GB"]
    const i = Math.floor(Math.log(bytes) / Math.log(k))
    return Number.parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + " " + sizes[i]
  }

  const analyzeReports = async () => {
    if (uploadedFiles.length === 0) return

    setIsAnalyzing(true)

    try {
      // In a real app, you would extract text from PDFs and send to AI
      // For demo purposes, we'll simulate the analysis
      setTimeout(() => {
        const mockAnalysis = `## Medical Report Analysis

**Report Summary:**
Your recent blood work shows several key findings that are worth discussing:

**Key Findings:**
• **Complete Blood Count (CBC)**: All values within normal ranges
• **Lipid Panel**: Total cholesterol slightly elevated at 210 mg/dL (normal <200)
• **Blood Glucose**: Fasting glucose at 95 mg/dL (normal range)
• **Liver Function**: All enzymes within normal limits

**Areas of Attention:**
1. **Cholesterol Levels**: Your total cholesterol is mildly elevated. Consider dietary modifications and discuss with your doctor about lifestyle changes.

2. **Vitamin D**: Level at 25 ng/mL is on the lower end of normal. You may benefit from supplementation.

**Recommendations:**
• Follow up with your healthcare provider to discuss cholesterol management
• Consider increasing physical activity and reducing saturated fat intake
• Discuss vitamin D supplementation with your doctor
• Repeat lipid panel in 3-6 months

**Important Note:** This analysis is for educational purposes only. Please discuss these results with your healthcare provider for proper medical interpretation and treatment recommendations.`

        setAnalysis(mockAnalysis)
        setIsAnalyzing(false)
      }, 3000)
    } catch (error) {
      console.error("Error analyzing report:", error)
      setIsAnalyzing(false)
    }
  }

  const resetAnalyzer = () => {
    setUploadedFiles([])
    setAnalysis(null)
    setIsAnalyzing(false)
  }

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Medical Report Analyzer</DialogTitle>
        </DialogHeader>

        <div className="py-4 space-y-6">
          {!analysis ? (
            <>
              {/* Upload Area */}
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Upload Your Medical Reports</CardTitle>
                  <CardDescription>
                    Upload PDF, DOC, or image files of your medical reports for AI analysis
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div
                    className={cn(
                      "border-2 border-dashed rounded-lg p-8 text-center transition-colors",
                      isDragOver ? "border-primary bg-primary/5" : "border-muted-foreground/25",
                    )}
                    onDragOver={(e) => {
                      e.preventDefault()
                      setIsDragOver(true)
                    }}
                    onDragLeave={(e) => {
                      e.preventDefault()
                      setIsDragOver(false)
                    }}
                    onDrop={(e) => {
                      e.preventDefault()
                      setIsDragOver(false)
                      handleFileSelect(e.dataTransfer.files)
                    }}
                  >
                    <Upload className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                    <h3 className="text-lg font-semibold mb-2">Drop your files here</h3>
                    <p className="text-muted-foreground mb-4">or click to browse your computer</p>
                    <Button
                      variant="outline"
                      onClick={() => {
                        const input = document.createElement("input")
                        input.type = "file"
                        input.multiple = true
                        input.accept = ".pdf,.doc,.docx,.txt,.jpg,.jpeg,.png"
                        input.onchange = (e) => {
                          const target = e.target as HTMLInputElement
                          handleFileSelect(target.files)
                        }
                        input.click()
                      }}
                    >
                      Browse Files
                    </Button>
                    <p className="text-xs text-muted-foreground mt-2">
                      Supported formats: PDF, DOC, DOCX, TXT, JPG, PNG
                    </p>
                  </div>
                </CardContent>
              </Card>

              {/* Uploaded Files */}
              {uploadedFiles.length > 0 && (
                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg">Uploaded Files</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-3">
                      {uploadedFiles.map((file) => (
                        <div key={file.id} className="flex items-center gap-3 p-3 bg-muted rounded-lg">
                          <FileText className="h-5 w-5 text-muted-foreground flex-shrink-0" />
                          <div className="flex-1 min-w-0">
                            <p className="text-sm font-medium truncate">{file.name}</p>
                            <p className="text-xs text-muted-foreground">{formatFileSize(file.size)}</p>
                          </div>
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => removeFile(file.id)}
                            className="h-8 w-8 flex-shrink-0"
                          >
                            <X className="h-4 w-4" />
                          </Button>
                        </div>
                      ))}
                    </div>

                    <Button onClick={analyzeReports} className="w-full mt-4" disabled={isAnalyzing}>
                      {isAnalyzing ? (
                        <>
                          <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                          Analyzing Reports...
                        </>
                      ) : (
                        "Analyze Reports"
                      )}
                    </Button>
                  </CardContent>
                </Card>
              )}
            </>
          ) : (
            /* Analysis Results */
            <div className="space-y-6">
              <Card className="border-green-200 bg-green-50">
                <CardHeader>
                  <div className="flex items-center gap-3">
                    <CheckCircle className="h-6 w-6 text-green-600" />
                    <div>
                      <CardTitle className="text-green-800">Analysis Complete</CardTitle>
                      <CardDescription className="text-green-700">
                        Your medical reports have been analyzed successfully
                      </CardDescription>
                    </div>
                  </div>
                </CardHeader>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Report Analysis</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="prose prose-sm max-w-none">
                    {analysis.split("\n").map((line, index) => {
                      if (line.startsWith("##")) {
                        return (
                          <h2 key={index} className="text-lg font-semibold mt-4 mb-2">
                            {line.replace("##", "").trim()}
                          </h2>
                        )
                      } else if (line.startsWith("**") && line.endsWith("**")) {
                        return (
                          <h3 key={index} className="font-medium mt-3 mb-1">
                            {line.replace(/\*\*/g, "")}
                          </h3>
                        )
                      } else if (line.startsWith("•")) {
                        return (
                          <li key={index} className="ml-4">
                            {line.replace("•", "").trim()}
                          </li>
                        )
                      } else if (line.match(/^\d+\./)) {
                        return (
                          <p key={index} className="font-medium mt-2">
                            {line}
                          </p>
                        )
                      } else if (line.trim()) {
                        return (
                          <p key={index} className="mb-2">
                            {line}
                          </p>
                        )
                      }
                      return <br key={index} />
                    })}
                  </div>
                </CardContent>
              </Card>

              <Card className="border-amber-200 bg-amber-50">
                <CardContent className="pt-6">
                  <div className="flex items-start gap-3">
                    <AlertCircle className="h-5 w-5 text-amber-600 mt-0.5 flex-shrink-0" />
                    <div>
                      <p className="text-sm text-amber-800">
                        <strong>Medical Disclaimer:</strong> This AI analysis is for educational purposes only and
                        should not replace professional medical advice. Always consult with your healthcare provider for
                        proper diagnosis, treatment, and medical decisions.
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <div className="flex gap-3">
                <Button onClick={resetAnalyzer} variant="outline" className="flex-1 bg-transparent">
                  Analyze Another Report
                </Button>
                <Button onClick={onClose} className="flex-1">
                  Done
                </Button>
              </div>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  )
}
