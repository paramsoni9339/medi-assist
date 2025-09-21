import { Client, Databases, Permission, Role } from "appwrite"

const client = new Client()
  .setEndpoint("https://cloud.appwrite.io/v1")
  .setProject("mediassist-project")
  .setKey("your-api-key-here") // Replace with your Appwrite API key

const databases = new Databases(client)

const DATABASE_ID = "mediassist-db"

async function setupDatabase() {
  try {
    console.log("🚀 Setting up MediAssist database...")

    // Create database
    try {
      await databases.create(DATABASE_ID, "MediAssist Database")
      console.log("✅ Database created successfully")
    } catch (error) {
      if (error.code === 409) {
        console.log("ℹ️ Database already exists")
      } else {
        throw error
      }
    }

    // Create Users collection
    try {
      await databases.createCollection(DATABASE_ID, "users", "Users", [
        Permission.read(Role.any()),
        Permission.create(Role.users()),
        Permission.update(Role.users()),
        Permission.delete(Role.users()),
      ])
      console.log("✅ Users collection created")

      // Add attributes to Users collection
      await databases.createStringAttribute(DATABASE_ID, "users", "name", 255, true)
      await databases.createEmailAttribute(DATABASE_ID, "users", "email", true)
      await databases.createStringAttribute(DATABASE_ID, "users", "avatar", 500, false)

      console.log("✅ Users collection attributes created")
    } catch (error) {
      if (error.code === 409) {
        console.log("ℹ️ Users collection already exists")
      } else {
        throw error
      }
    }

    // Create Appointments collection
    try {
      await databases.createCollection(DATABASE_ID, "appointments", "Appointments", [
        Permission.read(Role.any()),
        Permission.create(Role.users()),
        Permission.update(Role.users()),
        Permission.delete(Role.users()),
      ])
      console.log("✅ Appointments collection created")

      // Add attributes to Appointments collection
      await databases.createStringAttribute(DATABASE_ID, "appointments", "userId", 255, true)
      await databases.createStringAttribute(DATABASE_ID, "appointments", "doctorName", 255, true)
      await databases.createStringAttribute(DATABASE_ID, "appointments", "doctorSpecialty", 255, true)
      await databases.createStringAttribute(DATABASE_ID, "appointments", "appointmentDate", 50, true)
      await databases.createStringAttribute(DATABASE_ID, "appointments", "appointmentTime", 50, true)
      await databases.createStringAttribute(DATABASE_ID, "appointments", "location", 500, true)
      await databases.createStringAttribute(DATABASE_ID, "appointments", "reason", 1000, false)
      await databases.createEnumAttribute(
        DATABASE_ID,
        "appointments",
        "status",
        ["pending", "confirmed", "completed", "cancelled"],
        true,
        "pending",
      )

      console.log("✅ Appointments collection attributes created")
    } catch (error) {
      if (error.code === 409) {
        console.log("ℹ️ Appointments collection already exists")
      } else {
        throw error
      }
    }

    // Create Chat Sessions collection
    try {
      await databases.createCollection(DATABASE_ID, "chat-sessions", "Chat Sessions", [
        Permission.read(Role.any()),
        Permission.create(Role.users()),
        Permission.update(Role.users()),
        Permission.delete(Role.users()),
      ])
      console.log("✅ Chat Sessions collection created")

      // Add attributes to Chat Sessions collection
      await databases.createStringAttribute(DATABASE_ID, "chat-sessions", "userId", 255, true)
      await databases.createStringAttribute(DATABASE_ID, "chat-sessions", "title", 255, true)
      await databases.createStringAttribute(DATABASE_ID, "chat-sessions", "messages", 10000, true)

      console.log("✅ Chat Sessions collection attributes created")
    } catch (error) {
      if (error.code === 409) {
        console.log("ℹ️ Chat Sessions collection already exists")
      } else {
        throw error
      }
    }

    // Create indexes for better query performance
    try {
      // Index for appointments by userId
      await databases.createIndex(DATABASE_ID, "appointments", "userId_index", "key", ["userId"])

      // Index for appointments by date
      await databases.createIndex(DATABASE_ID, "appointments", "date_index", "key", ["appointmentDate"])

      // Index for chat sessions by userId
      await databases.createIndex(DATABASE_ID, "chat-sessions", "userId_index", "key", ["userId"])

      console.log("✅ Database indexes created")
    } catch (error) {
      if (error.code === 409) {
        console.log("ℹ️ Indexes already exist")
      } else {
        console.log("⚠️ Error creating indexes:", error.message)
      }
    }

    console.log("🎉 Database setup completed successfully!")
  } catch (error) {
    console.error("❌ Error setting up database:", error)
    process.exit(1)
  }
}

// Run the setup
setupDatabase()
