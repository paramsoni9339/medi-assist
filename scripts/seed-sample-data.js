import { Client, Databases, ID } from "appwrite"

const client = new Client()
  .setEndpoint("https://cloud.appwrite.io/v1")
  .setProject("mediassist-project")
  .setKey("your-api-key-here") // Replace with your Appwrite API key

const databases = new Databases(client)
const DATABASE_ID = "mediassist-db"

async function seedSampleData() {
  try {
    console.log("🌱 Seeding sample data...")

    // Sample user ID (in real app, this would come from authentication)
    const sampleUserId = "sample-user-123"

    // Create sample appointments
    const sampleAppointments = [
      {
        userId: sampleUserId,
        doctorName: "Dr. Michael Chen",
        doctorSpecialty: "Cardiologist",
        appointmentDate: "2025-01-25",
        appointmentTime: "10:30 AM",
        location: "Heart Center Medical Plaza, Room 205",
        reason: "Follow-up consultation for blood pressure monitoring",
        status: "confirmed",
      },
      {
        userId: sampleUserId,
        doctorName: "Dr. Emily Rodriguez",
        doctorSpecialty: "Dermatologist",
        appointmentDate: "2025-01-28",
        appointmentTime: "2:15 PM",
        location: "Skin Health Clinic, Room 102",
        reason: "Annual skin cancer screening",
        status: "pending",
      },
      {
        userId: sampleUserId,
        doctorName: "Dr. James Wilson",
        doctorSpecialty: "General Practice",
        appointmentDate: "2025-02-02",
        appointmentTime: "9:00 AM",
        location: "Family Health Center, Room 301",
        reason: "Annual physical examination",
        status: "confirmed",
      },
    ]

    for (const appointment of sampleAppointments) {
      try {
        await databases.createDocument(DATABASE_ID, "appointments", ID.unique(), appointment)
        console.log(`✅ Created appointment with ${appointment.doctorName}`)
      } catch (error) {
        console.log(`⚠️ Error creating appointment: ${error.message}`)
      }
    }

    // Create sample chat session
    const sampleMessages = JSON.stringify([
      {
        id: "1",
        content: "Hello, I have some questions about my recent blood work results.",
        role: "user",
        timestamp: new Date().toISOString(),
      },
      {
        id: "2",
        content:
          "I'd be happy to help you understand your blood work results! Please share your report or specific questions you have about the results.",
        role: "assistant",
        timestamp: new Date().toISOString(),
      },
    ])

    try {
      await databases.createDocument(DATABASE_ID, "chat-sessions", ID.unique(), {
        userId: sampleUserId,
        title: "Blood Work Results Discussion",
        messages: sampleMessages,
      })
      console.log("✅ Created sample chat session")
    } catch (error) {
      console.log(`⚠️ Error creating chat session: ${error.message}`)
    }

    console.log("🎉 Sample data seeded successfully!")
  } catch (error) {
    console.error("❌ Error seeding sample data:", error)
    process.exit(1)
  }
}

// Run the seeding
seedSampleData()
