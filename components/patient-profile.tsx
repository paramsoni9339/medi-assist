"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"
import { 
  User, 
  Mail, 
  Phone, 
  MapPin, 
  Calendar, 
  Edit, 
  Save, 
  X, 
  Camera,
  Shield,
  Heart,
  Activity,
  FileText,
  AlertCircle
} from "lucide-react"
import { useToast } from "@/hooks/use-toast"

interface PatientProfile {
  id: string
  name: string
  email: string
  phone: string
  dateOfBirth: string
  gender: "male" | "female" | "other" | "prefer-not-to-say"
  address: {
    street: string
    city: string
    state: string
    zipCode: string
    country: string
  }
  emergencyContact: {
    name: string
    relationship: string
    phone: string
  }
  medicalInfo: {
    bloodType: string
    allergies: string[]
    medications: string[]
    conditions: string[]
    insuranceProvider: string
    insuranceNumber: string
  }
  avatar?: string
  lastUpdated: Date
}

interface HealthRecord {
  id: string
  type: "appointment" | "test" | "vaccination" | "medication"
  title: string
  date: Date
  provider: string
  notes?: string
  attachments?: string[]
}

export function PatientProfile() {
  const [isEditing, setIsEditing] = useState(false)
  const [activeTab, setActiveTab] = useState<"profile" | "medical" | "history">("profile")
  const { toast } = useToast()

  const [profile, setProfile] = useState<PatientProfile>({
    id: "patient-123",
    name: "Sarah Johnson",
    email: "sarah.johnson@email.com",
    phone: "+1 (555) 123-4567",
    dateOfBirth: "1985-03-15",
    gender: "female",
    address: {
      street: "123 Main Street",
      city: "San Francisco",
      state: "CA",
      zipCode: "94102",
      country: "United States"
    },
    emergencyContact: {
      name: "John Johnson",
      relationship: "Spouse",
      phone: "+1 (555) 987-6543"
    },
    medicalInfo: {
      bloodType: "O+",
      allergies: ["Penicillin", "Shellfish"],
      medications: ["Lisinopril 10mg", "Metformin 500mg"],
      conditions: ["Hypertension", "Type 2 Diabetes"],
      insuranceProvider: "Blue Cross Blue Shield",
      insuranceNumber: "BC123456789"
    },
    avatar: "/professional-woman-doctor.png",
    lastUpdated: new Date()
  })

  const [healthRecords, setHealthRecords] = useState<HealthRecord[]>([
    {
      id: "1",
      type: "appointment",
      title: "Annual Physical Exam",
      date: new Date("2024-01-15"),
      provider: "Dr. Michael Chen",
      notes: "All vitals normal, recommended regular exercise"
    },
    {
      id: "2", 
      type: "test",
      title: "Blood Work - Complete Metabolic Panel",
      date: new Date("2024-01-10"),
      provider: "LabCorp",
      notes: "Cholesterol slightly elevated, follow up in 3 months"
    },
    {
      id: "3",
      type: "vaccination",
      title: "Flu Vaccine 2024",
      date: new Date("2023-10-15"),
      provider: "CVS Pharmacy"
    }
  ])

  const [editForm, setEditForm] = useState<PatientProfile>(profile)

  const handleEdit = () => {
    setEditForm(profile)
    setIsEditing(true)
  }

  const handleSave = () => {
    setProfile(editForm)
    setIsEditing(false)
    toast({
      title: "Profile Updated",
      description: "Your profile has been saved successfully."
    })
  }

  const handleCancel = () => {
    setEditForm(profile)
    setIsEditing(false)
  }

  const handleInputChange = (field: string, value: any) => {
    if (field.includes('.')) {
      const [parent, child] = field.split('.')
      setEditForm(prev => ({
        ...prev,
        [parent]: {
          ...prev[parent as keyof PatientProfile],
          [child]: value
        }
      }))
    } else {
      setEditForm(prev => ({
        ...prev,
        [field]: value
      }))
    }
  }

  const getRecordIcon = (type: string) => {
    switch (type) {
      case "appointment": return <Calendar className="h-4 w-4" />
      case "test": return <Activity className="h-4 w-4" />
      case "vaccination": return <Shield className="h-4 w-4" />
      case "medication": return <Heart className="h-4 w-4" />
      default: return <FileText className="h-4 w-4" />
    }
  }

  const getRecordColor = (type: string) => {
    switch (type) {
      case "appointment": return "bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200"
      case "test": return "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200"
      case "vaccination": return "bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-200"
      case "medication": return "bg-pink-100 text-pink-800 dark:bg-pink-900 dark:text-pink-200"
      default: return "bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-200"
    }
  }

  const renderProfileTab = () => (
    <div className="space-y-6">
      {/* Profile Header */}
      <Card>
        <CardContent className="p-6">
          <div className="flex items-start gap-6">
            <div className="relative">
              <Avatar className="h-24 w-24">
                <AvatarImage src={profile.avatar} alt={profile.name} />
                <AvatarFallback className="text-2xl">
                  {profile.name.split(' ').map(n => n[0]).join('')}
                </AvatarFallback>
              </Avatar>
              {isEditing && (
                <Button
                  size="sm"
                  className="absolute -bottom-2 -right-2 h-8 w-8 rounded-full"
                  variant="secondary"
                >
                  <Camera className="h-4 w-4" />
                </Button>
              )}
            </div>
            
            <div className="flex-1">
              <div className="flex items-start justify-between">
                <div>
                  <h2 className="text-2xl font-bold">{profile.name}</h2>
                  <p className="text-muted-foreground">{profile.email}</p>
                  <p className="text-sm text-muted-foreground">
                    Member since {new Date(profile.dateOfBirth).getFullYear()}
                  </p>
                </div>
                {!isEditing && (
                  <Button onClick={handleEdit} variant="outline">
                    <Edit className="h-4 w-4 mr-2" />
                    Edit Profile
                  </Button>
                )}
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Personal Information */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <User className="h-5 w-5" />
            Personal Information
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="name">Full Name</Label>
              {isEditing ? (
                <Input
                  id="name"
                  value={editForm.name}
                  onChange={(e) => handleInputChange('name', e.target.value)}
                />
              ) : (
                <p className="text-sm">{profile.name}</p>
              )}
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              {isEditing ? (
                <Input
                  id="email"
                  type="email"
                  value={editForm.email}
                  onChange={(e) => handleInputChange('email', e.target.value)}
                />
              ) : (
                <p className="text-sm">{profile.email}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="phone">Phone</Label>
              {isEditing ? (
                <Input
                  id="phone"
                  value={editForm.phone}
                  onChange={(e) => handleInputChange('phone', e.target.value)}
                />
              ) : (
                <p className="text-sm">{profile.phone}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="dob">Date of Birth</Label>
              {isEditing ? (
                <Input
                  id="dob"
                  type="date"
                  value={editForm.dateOfBirth}
                  onChange={(e) => handleInputChange('dateOfBirth', e.target.value)}
                />
              ) : (
                <p className="text-sm">{new Date(profile.dateOfBirth).toLocaleDateString()}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="gender">Gender</Label>
              {isEditing ? (
                <Select value={editForm.gender} onValueChange={(value) => handleInputChange('gender', value)}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="male">Male</SelectItem>
                    <SelectItem value="female">Female</SelectItem>
                    <SelectItem value="other">Other</SelectItem>
                    <SelectItem value="prefer-not-to-say">Prefer not to say</SelectItem>
                  </SelectContent>
                </Select>
              ) : (
                <p className="text-sm capitalize">{profile.gender}</p>
              )}
            </div>
          </div>

          {/* Address */}
          <div className="space-y-4">
            <h4 className="font-semibold flex items-center gap-2">
              <MapPin className="h-4 w-4" />
              Address
            </h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="street">Street Address</Label>
                {isEditing ? (
                  <Input
                    id="street"
                    value={editForm.address.street}
                    onChange={(e) => handleInputChange('address.street', e.target.value)}
                  />
                ) : (
                  <p className="text-sm">{profile.address.street}</p>
                )}
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="city">City</Label>
                {isEditing ? (
                  <Input
                    id="city"
                    value={editForm.address.city}
                    onChange={(e) => handleInputChange('address.city', e.target.value)}
                  />
                ) : (
                  <p className="text-sm">{profile.address.city}</p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="state">State</Label>
                {isEditing ? (
                  <Input
                    id="state"
                    value={editForm.address.state}
                    onChange={(e) => handleInputChange('address.state', e.target.value)}
                  />
                ) : (
                  <p className="text-sm">{profile.address.state}</p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="zipCode">ZIP Code</Label>
                {isEditing ? (
                  <Input
                    id="zipCode"
                    value={editForm.address.zipCode}
                    onChange={(e) => handleInputChange('address.zipCode', e.target.value)}
                  />
                ) : (
                  <p className="text-sm">{profile.address.zipCode}</p>
                )}
              </div>
            </div>
          </div>

          {/* Emergency Contact */}
          <div className="space-y-4">
            <h4 className="font-semibold flex items-center gap-2">
              <Phone className="h-4 w-4" />
              Emergency Contact
            </h4>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="space-y-2">
                <Label htmlFor="emergencyName">Name</Label>
                {isEditing ? (
                  <Input
                    id="emergencyName"
                    value={editForm.emergencyContact.name}
                    onChange={(e) => handleInputChange('emergencyContact.name', e.target.value)}
                  />
                ) : (
                  <p className="text-sm">{profile.emergencyContact.name}</p>
                )}
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="relationship">Relationship</Label>
                {isEditing ? (
                  <Input
                    id="relationship"
                    value={editForm.emergencyContact.relationship}
                    onChange={(e) => handleInputChange('emergencyContact.relationship', e.target.value)}
                  />
                ) : (
                  <p className="text-sm">{profile.emergencyContact.relationship}</p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="emergencyPhone">Phone</Label>
                {isEditing ? (
                  <Input
                    id="emergencyPhone"
                    value={editForm.emergencyContact.phone}
                    onChange={(e) => handleInputChange('emergencyContact.phone', e.target.value)}
                  />
                ) : (
                  <p className="text-sm">{profile.emergencyContact.phone}</p>
                )}
              </div>
            </div>
          </div>

          {isEditing && (
            <div className="flex gap-2 pt-4">
              <Button onClick={handleSave}>
                <Save className="h-4 w-4 mr-2" />
                Save Changes
              </Button>
              <Button onClick={handleCancel} variant="outline">
                <X className="h-4 w-4 mr-2" />
                Cancel
              </Button>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )

  const renderMedicalTab = () => (
    <div className="space-y-6">
      {/* Medical Information */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Heart className="h-5 w-5" />
            Medical Information
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-4">
              <div>
                <Label className="text-sm font-medium">Blood Type</Label>
                <p className="text-sm text-muted-foreground mt-1">{profile.medicalInfo.bloodType}</p>
              </div>
              
              <div>
                <Label className="text-sm font-medium">Allergies</Label>
                <div className="flex flex-wrap gap-2 mt-2">
                  {profile.medicalInfo.allergies.map((allergy, index) => (
                    <Badge key={index} variant="destructive" className="text-xs">
                      <AlertCircle className="h-3 w-3 mr-1" />
                      {allergy}
                    </Badge>
                  ))}
                </div>
              </div>
            </div>

            <div className="space-y-4">
              <div>
                <Label className="text-sm font-medium">Current Medications</Label>
                <div className="space-y-1 mt-2">
                  {profile.medicalInfo.medications.map((med, index) => (
                    <p key={index} className="text-sm">{med}</p>
                  ))}
                </div>
              </div>
              
              <div>
                <Label className="text-sm font-medium">Medical Conditions</Label>
                <div className="flex flex-wrap gap-2 mt-2">
                  {profile.medicalInfo.conditions.map((condition, index) => (
                    <Badge key={index} variant="secondary" className="text-xs">
                      {condition}
                    </Badge>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Insurance Information */}
          <div className="border-t pt-6">
            <h4 className="font-semibold mb-4">Insurance Information</h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label className="text-sm font-medium">Provider</Label>
                <p className="text-sm text-muted-foreground mt-1">{profile.medicalInfo.insuranceProvider}</p>
              </div>
              <div>
                <Label className="text-sm font-medium">Policy Number</Label>
                <p className="text-sm text-muted-foreground mt-1">{profile.medicalInfo.insuranceNumber}</p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )

  const renderHistoryTab = () => (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <FileText className="h-5 w-5" />
            Health Records
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {healthRecords.map((record) => (
              <div key={record.id} className="flex items-start gap-4 p-4 border rounded-lg">
                <div className={`p-2 rounded-full ${getRecordColor(record.type)}`}>
                  {getRecordIcon(record.type)}
                </div>
                <div className="flex-1">
                  <div className="flex items-start justify-between">
                    <div>
                      <h4 className="font-semibold">{record.title}</h4>
                      <p className="text-sm text-muted-foreground">
                        {record.date.toLocaleDateString()} • {record.provider}
                      </p>
                      {record.notes && (
                        <p className="text-sm mt-2">{record.notes}</p>
                      )}
                    </div>
                    <Badge variant="outline" className="text-xs">
                      {record.type}
                    </Badge>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  )

  return (
    <div className="max-w-4xl mx-auto p-6">
      <div className="mb-6">
        <h1 className="text-3xl font-bold">My Profile</h1>
        <p className="text-muted-foreground">Manage your personal and medical information</p>
      </div>

      <Tabs value={activeTab} onValueChange={(value) => setActiveTab(value as any)}>
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="profile">Personal Info</TabsTrigger>
          <TabsTrigger value="medical">Medical Info</TabsTrigger>
          <TabsTrigger value="history">Health History</TabsTrigger>
        </TabsList>
        
        <TabsContent value="profile" className="mt-6">
          {renderProfileTab()}
        </TabsContent>
        <TabsContent value="medical" className="mt-6">
          {renderMedicalTab()}
        </TabsContent>
        <TabsContent value="history" className="mt-6">
          {renderHistoryTab()}
        </TabsContent>
      </Tabs>
    </div>
  )
}
