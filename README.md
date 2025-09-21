# MediAssist AI - Medical Assistant Platform

A comprehensive AI-powered medical assistant platform with emergency SOS functionality, appointment management, and health analytics.

## 🚀 Features

- **Emergency SOS System** - Real-time hospital and ambulance location with interactive map
- **AI Health Assistant** - Powered by Google Gemini for health guidance
- **Appointment Management** - Book, manage, and track medical appointments
- **Patient Profile** - Comprehensive health record management
- **Payment Integration** - Secure payment processing
- **Real-time Analytics** - Health insights and progress tracking

## 🛠️ Tech Stack

- **Frontend**: Next.js 14, React 18, TypeScript
- **Styling**: Tailwind CSS, Radix UI
- **AI**: Google Gemini API
- **Maps**: OpenStreetMap integration
- **Deployment**: Vercel-ready

## 🚀 Quick Start

### Prerequisites

- Node.js 18+ 
- npm or yarn
- Google Gemini API key

### Installation

1. **Clone the repository**
   ```bash
   git clone <your-repo-url>
   cd z-who
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up environment variables**
   ```bash
   cp ENV_SETUP.md .env
   # Edit .env with your actual API keys
   ```

4. **Run development server**
   ```bash
   npm run dev
   ```

5. **Open your browser**
   Navigate to `http://localhost:3000`

## 🌐 Deployment

### Vercel Deployment

1. **Push to GitHub**
   ```bash
   git add .
   git commit -m "Initial commit"
   git push origin main
   ```

2. **Deploy to Vercel**
   - Connect your GitHub repository to Vercel
   - Set environment variables in Vercel dashboard
   - Deploy automatically

### Environment Variables for Production

Set these in your Vercel dashboard:

```
NEXT_PUBLIC_GEMINI_API_KEY=your_gemini_api_key
NEXT_PUBLIC_APPWRITE_ENDPOINT=your_appwrite_endpoint
NEXT_PUBLIC_APPWRITE_PROJECT_ID=your_project_id
```

## 📱 Key Components

### Emergency SOS System
- **Global SOS Button** - Floating button available on all pages
- **Interactive Map** - Real OpenStreetMap with hospital markers
- **Moving Ambulances** - Animated ambulance tracking
- **Emergency Booking** - Direct appointment booking with triage levels

### AI Health Assistant
- **Symptom Checker** - AI-powered symptom analysis
- **Report Analyzer** - Medical report interpretation
- **Health Tips** - Personalized wellness recommendations

### Appointment Management
- **Booking System** - Easy appointment scheduling
- **Emergency Appointments** - Special handling for urgent cases
- **Payment Integration** - Secure payment processing

## 🔧 Configuration

### API Keys Required

1. **Google Gemini API**
   - Get from: https://makersuite.google.com/app/apikey
   - Used for AI health assistant features

2. **Appwrite (Optional)**
   - For user authentication and data storage
   - Configure in `lib/appwrite.ts`

3. **Payment Providers (Optional)**
   - Stripe or Razorpay for payment processing
   - Configure in payment components

## 📁 Project Structure

```
├── app/                    # Next.js app directory
│   ├── api/               # API routes
│   ├── login/             # Authentication pages
│   └── page.tsx           # Main dashboard
├── components/            # React components
│   ├── ui/               # UI components
│   ├── sos-emergency-map.tsx
│   ├── global-sos-button.tsx
│   └── ...
├── lib/                  # Utility functions
├── public/               # Static assets
└── styles/              # Global styles
```

## 🚨 Emergency Features

The platform includes a comprehensive emergency system:

- **Global SOS Button** - Always visible floating button
- **Real-time Map** - OpenStreetMap with live data
- **Hospital Locator** - Find nearest hospitals with ETA
- **Ambulance Tracking** - Moving ambulance animations
- **Emergency Booking** - Immediate appointment scheduling
- **Triage System** - Emergency/Urgent/Non-urgent classification

## 🔒 Security

- Environment variables properly configured
- API keys secured
- HTTPS enforced in production
- Content Security Policy headers
- XSS protection enabled

## 📊 Performance

- Optimized for Vercel deployment
- Image optimization enabled
- Lazy loading implemented
- Responsive design for all devices

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## 📄 License

This project is licensed under the MIT License.

## 🆘 Support

For support and questions:
- Create an issue in the repository
- Check the documentation
- Review the ENV_SETUP.md file

---

**Ready for deployment!** 🚀

This application is fully configured for GitHub and Vercel deployment with all necessary files and configurations in place.
