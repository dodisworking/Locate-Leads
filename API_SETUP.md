# API Setup Guide

This document explains exactly what APIs you need to connect and where to get them.

## Required APIs

You need 4 API services to run this platform:

1. **Google Maps API** - For displaying maps
2. **Google Places API (New)** - For searching businesses
3. **OpenAI API** - For generating emails
4. **Gmail API** - For sending emails (OAuth 2.0)

---

## 1. Google Maps & Places API Setup

### Where to Get It:
- **Website**: https://console.cloud.google.com/
- **Documentation**: https://developers.google.com/maps

### Steps:

1. **Create/Select Project**:
   - Go to Google Cloud Console
   - Create a new project or select existing one
   - Note your project name

2. **Enable APIs**:
   - Go to "APIs & Services" → "Library"
   - Search and enable these APIs:
     - **Maps JavaScript API** (for map display)
     - **Places API (New)** ⚠️ **IMPORTANT: Use the NEW Places API, not the legacy one**
     - **Geocoding API** (for address conversion)

3. **Create API Key**:
   - Go to "APIs & Services" → "Credentials"
   - Click "Create Credentials" → "API Key"
   - Copy the API key
   - (Optional) Restrict the API key to specific APIs for security

4. **Add to .env file**:
   ```env
   NEXT_PUBLIC_GOOGLE_MAPS_API_KEY=your_api_key_here
   GOOGLE_PLACES_API_KEY=your_api_key_here
   NEXT_PUBLIC_GOOGLE_PLACES_API_KEY=your_api_key_here
   ```

**Note**: You can use the same API key for all three variables, or create separate keys for better security.

**Cost**: Google offers $200 free credit per month. After that, you pay per API call. See pricing: https://developers.google.com/maps/billing/understanding-cost-of-use

---

## 2. OpenAI API Setup

### Where to Get It:
- **Website**: https://platform.openai.com/
- **Documentation**: https://platform.openai.com/docs

### Steps:

1. **Create Account**:
   - Go to OpenAI Platform
   - Sign up or log in
   - Add payment method (required - they charge per token)

2. **Create API Key**:
   - Go to "API Keys" section (left sidebar)
   - Click "Create new secret key"
   - Copy the key immediately (you won't see it again)
   - Save it securely

3. **Add to .env file**:
   ```env
   OPENAI_API_KEY=sk-your_api_key_here
   ```

**Cost**: Pay-as-you-go. The platform uses `gpt-4o-mini` model which is very affordable (~$0.15 per 1M input tokens). See pricing: https://openai.com/pricing

---

## 3. Gmail API Setup (OAuth 2.0)

### Where to Get It:
- **Website**: https://console.cloud.google.com/ (same Google Cloud Console)
- **Documentation**: https://developers.google.com/gmail/api

### Steps:

1. **Use Same Google Cloud Project**:
   - Use the same project you created for Maps/Places API
   - Or create a new project (your choice)

2. **Enable Gmail API**:
   - Go to "APIs & Services" → "Library"
   - Search for "Gmail API"
   - Click "Enable"

3. **Configure OAuth Consent Screen**:
   - Go to "APIs & Services" → "OAuth consent screen"
   - Choose "External" (unless you have a Google Workspace)
   - Fill in required fields:
     - App name: "Business Lead Generator" (or your choice)
     - User support email: Your email
     - Developer contact: Your email
   - Click "Save and Continue"
   - Add scopes:
     - `https://www.googleapis.com/auth/gmail.send`
     - `https://www.googleapis.com/auth/gmail.readonly`
   - Click "Save and Continue"
   - Add test users (your Gmail address) if app is in testing mode
   - Click "Save and Continue" → "Back to Dashboard"

4. **Create OAuth 2.0 Credentials**:
   - Go to "APIs & Services" → "Credentials"
   - Click "Create Credentials" → "OAuth client ID"
   - Application type: **Web application**
   - Name: "Business Lead Generator" (or your choice)
   - Authorized redirect URIs:
     - For local development: `http://localhost:3000/api/gmail/callback`
     - For production: `https://yourdomain.com/api/gmail/callback`
   - Click "Create"
   - Copy the **Client ID** and **Client Secret**

5. **Add to .env file**:
   ```env
   GMAIL_CLIENT_ID=your_client_id_here.apps.googleusercontent.com
   GMAIL_CLIENT_SECRET=your_client_secret_here
   GMAIL_REDIRECT_URI=http://localhost:3000/api/gmail/callback
   ```

**Cost**: Free (Gmail API is free to use)

**Important Notes**:
- For production, update `GMAIL_REDIRECT_URI` to your production URL
- Add your production URL to "Authorized redirect URIs" in Google Cloud Console
- If you get "redirect_uri_mismatch" error, check that the redirect URI matches exactly
- The OAuth consent screen may need verification if you plan to publish the app publicly

---

## Complete .env File Example

Create a `.env` file in the root directory with all your API keys:

```env
# Google Maps API (can use same key for all three)
NEXT_PUBLIC_GOOGLE_MAPS_API_KEY=AIzaSyXXXXXXXXXXXXXXXXXXXXXXXXXXXXXX
GOOGLE_PLACES_API_KEY=AIzaSyXXXXXXXXXXXXXXXXXXXXXXXXXXXXXX
NEXT_PUBLIC_GOOGLE_PLACES_API_KEY=AIzaSyXXXXXXXXXXXXXXXXXXXXXXXXXXXXXX

# OpenAI API
OPENAI_API_KEY=sk-XXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXX

# Gmail OAuth
GMAIL_CLIENT_ID=123456789-abcdefghijklmnop.apps.googleusercontent.com
GMAIL_CLIENT_SECRET=GOCSPX-XXXXXXXXXXXXXXXXXXXXXXXX
GMAIL_REDIRECT_URI=http://localhost:3000/api/gmail/callback

# Database (default - no changes needed)
DATABASE_URL="file:./dev.db"
```

---

## Testing Your Setup

After adding all API keys:

1. **Start the development server**:
   ```bash
   npm run dev
   ```

2. **Test Google Maps**:
   - Open http://localhost:3000
   - You should see a map (if not, check browser console for errors)
   - Try searching for a location

3. **Test Places API**:
   - Search for businesses
   - If you get errors, check the API key is correct and Places API (New) is enabled

4. **Test OpenAI**:
   - Select a business
   - Get contact info
   - Try generating an email
   - If you get errors, check your OpenAI API key and billing status

5. **Test Gmail**:
   - Click "Connect Gmail" button
   - You should be redirected to Google's OAuth page
   - After authorizing, you should be redirected back
   - Try sending a test email

---

## Troubleshooting

### Google Maps/Places API Errors:
- **"This API project is not authorized to use this API"**: Enable the required APIs in Google Cloud Console
- **"API key not valid"**: Check that you copied the key correctly
- **"Request denied"**: Check API restrictions in Google Cloud Console
- **"Places API error"**: Make sure you're using Places API (New), not the legacy one

### OpenAI API Errors:
- **"Invalid API key"**: Check that you copied the key correctly (starts with `sk-`)
- **"Insufficient quota"**: Add payment method in OpenAI dashboard
- **"Rate limit exceeded"**: Wait a moment and try again

### Gmail API Errors:
- **"redirect_uri_mismatch"**: Check that the redirect URI in .env matches exactly with Google Cloud Console
- **"Access blocked"**: Make sure you added your email as a test user in OAuth consent screen
- **"Invalid client"**: Check Client ID and Client Secret are correct

---

## Security Notes

- **Never commit .env file to git** (it's already in .gitignore)
- **Restrict API keys** in Google Cloud Console to specific APIs/IPs for production
- **Use environment variables** in your hosting platform (don't hardcode keys)
- **Rotate API keys** periodically for security
- **Monitor API usage** to prevent unexpected charges

---

## Cost Summary

| Service | Free Tier | Paid Tier |
|---------|-----------|-----------|
| Google Maps/Places | $200 credit/month | Pay per use after |
| OpenAI | No free tier | ~$0.15 per 1M tokens (gpt-4o-mini) |
| Gmail API | Free | Free |

**Estimated monthly cost** (for moderate use):
- Google Maps: $0-50 (usually covered by free credit)
- OpenAI: $5-20 (depends on number of emails generated)
- Gmail API: Free
- **Total: ~$5-20/month** for moderate usage

---

## Need Help?

- Google Maps/Places: https://developers.google.com/maps/help
- OpenAI: https://platform.openai.com/docs/guides
- Gmail API: https://developers.google.com/gmail/api/guides
