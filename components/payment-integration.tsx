"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Badge } from "@/components/ui/badge"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { 
  CreditCard, 
  Banknote, 
  Smartphone, 
  Shield, 
  CheckCircle, 
  Clock, 
  XCircle,
  Plus,
  Edit,
  Trash2,
  DollarSign,
  Calendar,
  User
} from "lucide-react"
import { useToast } from "@/hooks/use-toast"

interface PaymentMethod {
  id: string
  type: "card" | "bank" | "wallet"
  name: string
  last4: string
  brand?: string
  expiry?: string
  isDefault: boolean
  isVerified: boolean
}

interface Payment {
  id: string
  amount: number
  currency: string
  status: "completed" | "pending" | "failed" | "refunded"
  method: string
  description: string
  date: Date
  appointmentId?: string
  doctorName?: string
}

interface PaymentMethodForm {
  type: "card" | "bank" | "wallet"
  cardNumber: string
  expiryMonth: string
  expiryYear: string
  cvv: string
  name: string
  bankName?: string
  accountNumber?: string
  walletType?: string
}

export function PaymentIntegration() {
  const [activeTab, setActiveTab] = useState<"methods" | "history" | "add">("methods")
  const [isAddMethodOpen, setIsAddMethodOpen] = useState(false)
  const [isProcessing, setIsProcessing] = useState(false)
  const { toast } = useToast()

  const [paymentMethods, setPaymentMethods] = useState<PaymentMethod[]>([
    {
      id: "1",
      type: "card",
      name: "Visa ending in 4242",
      last4: "4242",
      brand: "visa",
      expiry: "12/26",
      isDefault: true,
      isVerified: true
    },
    {
      id: "2",
      type: "bank",
      name: "Chase Bank",
      last4: "1234",
      isDefault: false,
      isVerified: true
    },
    {
      id: "3",
      type: "wallet",
      name: "Apple Pay",
      last4: "****",
      isDefault: false,
      isVerified: true
    }
  ])

  const [payments, setPayments] = useState<Payment[]>([
    {
      id: "1",
      amount: 250,
      currency: "USD",
      status: "completed",
      method: "Visa ending in 4242",
      description: "Appointment with Dr. Michael Chen",
      date: new Date("2024-01-15"),
      appointmentId: "apt-1",
      doctorName: "Dr. Michael Chen"
    },
    {
      id: "2",
      amount: 180,
      currency: "USD",
      status: "completed",
      method: "Chase Bank",
      description: "Appointment with Dr. Emily Rodriguez",
      date: new Date("2024-01-10"),
      appointmentId: "apt-2",
      doctorName: "Dr. Emily Rodriguez"
    },
    {
      id: "3",
      amount: 150,
      currency: "USD",
      status: "pending",
      method: "Apple Pay",
      description: "Appointment with Dr. James Wilson",
      date: new Date("2024-02-20"),
      appointmentId: "apt-3",
      doctorName: "Dr. James Wilson"
    }
  ])

  const [newMethod, setNewMethod] = useState<PaymentMethodForm>({
    type: "card",
    cardNumber: "",
    expiryMonth: "",
    expiryYear: "",
    cvv: "",
    name: "",
    bankName: "",
    accountNumber: "",
    walletType: ""
  })

  const handleAddPaymentMethod = async () => {
    setIsProcessing(true)
    
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 2000))
    
    const method: PaymentMethod = {
      id: Date.now().toString(),
      type: newMethod.type,
      name: newMethod.type === "card" ? `${newMethod.name} ending in ${newMethod.cardNumber.slice(-4)}` : newMethod.name,
      last4: newMethod.cardNumber.slice(-4),
      brand: newMethod.type === "card" ? "visa" : undefined,
      expiry: newMethod.type === "card" ? `${newMethod.expiryMonth}/${newMethod.expiryYear}` : undefined,
      isDefault: paymentMethods.length === 0,
      isVerified: true
    }
    
    setPaymentMethods(prev => [...prev, method])
    setIsAddMethodOpen(false)
    setNewMethod({
      type: "card",
      cardNumber: "",
      expiryMonth: "",
      expiryYear: "",
      cvv: "",
      name: "",
      bankName: "",
      accountNumber: "",
      walletType: ""
    })
    
    toast({
      title: "Payment Method Added",
      description: "Your payment method has been added successfully."
    })
    
    setIsProcessing(false)
  }

  const handleSetDefault = (methodId: string) => {
    setPaymentMethods(prev => prev.map(method => ({
      ...method,
      isDefault: method.id === methodId
    })))
    toast({
      title: "Default Payment Method Updated",
      description: "Your default payment method has been changed."
    })
  }

  const handleDeleteMethod = (methodId: string) => {
    setPaymentMethods(prev => prev.filter(method => method.id !== methodId))
    toast({
      title: "Payment Method Removed",
      description: "Your payment method has been removed."
    })
  }

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "completed": return <CheckCircle className="h-4 w-4 text-green-500" />
      case "pending": return <Clock className="h-4 w-4 text-yellow-500" />
      case "failed": return <XCircle className="h-4 w-4 text-red-500" />
      case "refunded": return <DollarSign className="h-4 w-4 text-blue-500" />
      default: return <Clock className="h-4 w-4 text-gray-500" />
    }
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case "completed": return "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200"
      case "pending": return "bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200"
      case "failed": return "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200"
      case "refunded": return "bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200"
      default: return "bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-200"
    }
  }

  const getMethodIcon = (type: string) => {
    switch (type) {
      case "card": return <CreditCard className="h-5 w-5" />
      case "bank": return <Banknote className="h-5 w-5" />
      case "wallet": return <Smartphone className="h-5 w-5" />
      default: return <CreditCard className="h-5 w-5" />
    }
  }

  const renderPaymentMethods = () => (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold">Payment Methods</h2>
        <Button onClick={() => setIsAddMethodOpen(true)}>
          <Plus className="h-4 w-4 mr-2" />
          Add Payment Method
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {paymentMethods.map((method) => (
          <Card key={method.id} className={`${method.isDefault ? 'ring-2 ring-primary' : ''}`}>
            <CardContent className="p-6">
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
                    {getMethodIcon(method.type)}
                  </div>
                  <div>
                    <h3 className="font-semibold">{method.name}</h3>
                    <p className="text-sm text-muted-foreground">
                      {method.type === "card" ? `**** **** **** ${method.last4}` : `Account ending in ${method.last4}`}
                    </p>
                    {method.expiry && (
                      <p className="text-xs text-muted-foreground">Expires {method.expiry}</p>
                    )}
                  </div>
                </div>
                {method.isDefault && (
                  <Badge variant="default" className="text-xs">
                    Default
                  </Badge>
                )}
              </div>

              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  {method.isVerified ? (
                    <div className="flex items-center gap-1 text-green-600">
                      <Shield className="h-4 w-4" />
                      <span className="text-xs">Verified</span>
                    </div>
                  ) : (
                    <div className="flex items-center gap-1 text-yellow-600">
                      <Clock className="h-4 w-4" />
                      <span className="text-xs">Pending</span>
                    </div>
                  )}
                </div>
                <div className="flex gap-2">
                  {!method.isDefault && (
                    <Button 
                      size="sm" 
                      variant="outline"
                      onClick={() => handleSetDefault(method.id)}
                    >
                      Set Default
                    </Button>
                  )}
                  <Button 
                    size="sm" 
                    variant="outline"
                    onClick={() => {/* Edit functionality */}}
                  >
                    <Edit className="h-4 w-4" />
                  </Button>
                  <Button 
                    size="sm" 
                    variant="destructive"
                    onClick={() => handleDeleteMethod(method.id)}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  )

  const renderPaymentHistory = () => (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold">Payment History</h2>
      
      <div className="space-y-4">
        {payments.map((payment) => (
          <Card key={payment.id}>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center">
                    <DollarSign className="h-6 w-6 text-primary" />
                  </div>
                  <div>
                    <h3 className="font-semibold">{payment.description}</h3>
                    {payment.doctorName && (
                      <p className="text-sm text-muted-foreground">with {payment.doctorName}</p>
                    )}
                    <div className="flex items-center gap-4 mt-1">
                      <span className="text-sm text-muted-foreground">
                        {payment.date.toLocaleDateString()}
                      </span>
                      <span className="text-sm text-muted-foreground">
                        {payment.method}
                      </span>
                    </div>
                  </div>
                </div>
                <div className="text-right">
                  <div className="flex items-center gap-2 mb-2">
                    <span className="text-lg font-bold">${payment.amount}</span>
                    <Badge className={getStatusColor(payment.status)}>
                      {getStatusIcon(payment.status)}
                      <span className="ml-1 capitalize">{payment.status}</span>
                    </Badge>
                  </div>
                  {payment.status === "pending" && (
                    <Button size="sm" variant="outline">
                      Pay Now
                    </Button>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  )

  const renderAddPaymentMethod = () => (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold">Add Payment Method</h2>
      
      <Card>
        <CardHeader>
          <CardTitle>Payment Method Details</CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="space-y-2">
            <Label>Payment Type</Label>
            <Select value={newMethod.type} onValueChange={(value: any) => setNewMethod(prev => ({ ...prev, type: value }))}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="card">Credit/Debit Card</SelectItem>
                <SelectItem value="bank">Bank Account</SelectItem>
                <SelectItem value="wallet">Digital Wallet</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {newMethod.type === "card" && (
            <>
              <div className="space-y-2">
                <Label>Card Number</Label>
                <Input
                  placeholder="1234 5678 9012 3456"
                  value={newMethod.cardNumber}
                  onChange={(e) => setNewMethod(prev => ({ ...prev, cardNumber: e.target.value }))}
                />
              </div>
              <div className="grid grid-cols-3 gap-4">
                <div className="space-y-2">
                  <Label>Expiry Month</Label>
                  <Select value={newMethod.expiryMonth} onValueChange={(value) => setNewMethod(prev => ({ ...prev, expiryMonth: value }))}>
                    <SelectTrigger>
                      <SelectValue placeholder="MM" />
                    </SelectTrigger>
                    <SelectContent>
                      {Array.from({ length: 12 }, (_, i) => (
                        <SelectItem key={i + 1} value={(i + 1).toString().padStart(2, '0')}>
                          {(i + 1).toString().padStart(2, '0')}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>Expiry Year</Label>
                  <Select value={newMethod.expiryYear} onValueChange={(value) => setNewMethod(prev => ({ ...prev, expiryYear: value }))}>
                    <SelectTrigger>
                      <SelectValue placeholder="YYYY" />
                    </SelectTrigger>
                    <SelectContent>
                      {Array.from({ length: 10 }, (_, i) => (
                        <SelectItem key={i} value={(new Date().getFullYear() + i).toString()}>
                          {new Date().getFullYear() + i}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>CVV</Label>
                  <Input
                    placeholder="123"
                    value={newMethod.cvv}
                    onChange={(e) => setNewMethod(prev => ({ ...prev, cvv: e.target.value }))}
                  />
                </div>
              </div>
              <div className="space-y-2">
                <Label>Cardholder Name</Label>
                <Input
                  placeholder="John Doe"
                  value={newMethod.name}
                  onChange={(e) => setNewMethod(prev => ({ ...prev, name: e.target.value }))}
                />
              </div>
            </>
          )}

          {newMethod.type === "bank" && (
            <>
              <div className="space-y-2">
                <Label>Bank Name</Label>
                <Input
                  placeholder="Chase Bank"
                  value={newMethod.bankName}
                  onChange={(e) => setNewMethod(prev => ({ ...prev, bankName: e.target.value }))}
                />
              </div>
              <div className="space-y-2">
                <Label>Account Number</Label>
                <Input
                  placeholder="1234567890"
                  value={newMethod.accountNumber}
                  onChange={(e) => setNewMethod(prev => ({ ...prev, accountNumber: e.target.value }))}
                />
              </div>
            </>
          )}

          {newMethod.type === "wallet" && (
            <div className="space-y-2">
              <Label>Wallet Type</Label>
              <Select value={newMethod.walletType} onValueChange={(value) => setNewMethod(prev => ({ ...prev, walletType: value }))}>
                <SelectTrigger>
                  <SelectValue placeholder="Select wallet" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="apple">Apple Pay</SelectItem>
                  <SelectItem value="google">Google Pay</SelectItem>
                  <SelectItem value="paypal">PayPal</SelectItem>
                </SelectContent>
              </Select>
            </div>
          )}

          <Button 
            onClick={handleAddPaymentMethod} 
            className="w-full"
            disabled={isProcessing}
          >
            {isProcessing ? "Adding..." : "Add Payment Method"}
          </Button>
        </CardContent>
      </Card>
    </div>
  )

  const renderAddMethodDialog = () => (
    <Dialog open={isAddMethodOpen} onOpenChange={setIsAddMethodOpen}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>Add Payment Method</DialogTitle>
        </DialogHeader>
        {renderAddPaymentMethod()}
      </DialogContent>
    </Dialog>
  )

  return (
    <div className="max-w-6xl mx-auto p-6">
      <div className="mb-6">
        <h1 className="text-3xl font-bold">Payment & Billing</h1>
        <p className="text-muted-foreground">Manage your payment methods and view payment history</p>
      </div>

      <Tabs value={activeTab} onValueChange={(value) => setActiveTab(value as any)}>
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="methods">Payment Methods</TabsTrigger>
          <TabsTrigger value="history">Payment History</TabsTrigger>
          <TabsTrigger value="add">Add Method</TabsTrigger>
        </TabsList>
        
        <TabsContent value="methods" className="mt-6">
          {renderPaymentMethods()}
        </TabsContent>
        <TabsContent value="history" className="mt-6">
          {renderPaymentHistory()}
        </TabsContent>
        <TabsContent value="add" className="mt-6">
          {renderAddPaymentMethod()}
        </TabsContent>
      </Tabs>

      {renderAddMethodDialog()}
    </div>
  )
}
