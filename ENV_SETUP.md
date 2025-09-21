# Environment Setup Instructions

## Create .env file

Create a `.env` file in your project root with the following content:

```env
# Google Gemini API Key
# Get your API key from: https://makersuite.google.com/app/apikey
NEXT_PUBLIC_GEMINI_API_KEY=your_actual_api_key_here

# Appwrite Configuration (if using)
NEXT_PUBLIC_APPWRITE_ENDPOINT=your_appwrite_endpoint
NEXT_PUBLIC_APPWRITE_PROJECT_ID=your_project_id

# Payment Integration (if using)
STRIPE_PUBLISHABLE_KEY=your_stripe_publishable_key
STRIPE_SECRET_KEY=your_stripe_secret_key
RAZORPAY_KEY_ID=your_razorpay_key_id
RAZORPAY_KEY_SECRET=your_razorpay_key_secret
```

## Steps to set up:

1. **Get your Gemini API key:**
   - Go to https://makersuite.google.com/app/apikey
   - Create a new API key
   - Copy the key

2. **Create the .env file:**
   - In your project root directory, create a file named `.env`
   - Add the content above
   - Replace `your_actual_api_key_here` with your actual API key

3. **Restart your development server:**
   ```bash
   npm run dev
   ```

## Security Notes:

- Never commit the `.env` file to version control
- The `.env` file is already in `.gitignore`
- Keep your API keys secure and don't share them publicly

## Current API Key (for testing):

The app currently uses a fallback API key for testing, but you should replace it with your own for production use.
