# Business Lead Generator Platform

A modern web platform that helps you find businesses without websites in a specified location/radius, generates AI-powered outreach emails, and tracks responses via Gmail API.

## Features

- **Location Search**: Enter a location and set a radius to search for businesses
- **Google Maps Integration**: Visual map with radius overlay showing businesses
- **Business Filtering**: Automatically filters businesses that don't have websites linked to their Google listings
- **Contact Extraction**: Gets contact information for selected businesses
- **AI Email Generation**: Uses OpenAI to generate personalized outreach emails
- **Gmail Integration**: Send emails directly from your Gmail account
- **Response Tracking**: Monitor email responses and get notified of positive replies
- **Dashboard**: Track all sent emails and view conversation threads

## Tech Stack

- **Frontend**: Next.js 14 (App Router), React, TypeScript
- **Styling**: Tailwind CSS
- **Maps**: Google Maps JavaScript API
- **Database**: SQLite with Prisma ORM
- **APIs**: 
  - Google Places API
  - Google Maps API
  - Gmail API
  - OpenAI API

## Getting Started

### Prerequisites

- Node.js 18+ installed
- npm or yarn package manager
- API keys for:
  - Google Maps API
  - Google Places API (New)
  - OpenAI API
  - Gmail API (OAuth credentials)

### Installation

1. Clone the repository and install dependencies:

```bash
npm install
```

2. Set up environment variables:

Create a `.env` file in the root directory:

```env
# Google Maps API Key (for map display)
NEXT_PUBLIC_GOOGLE_MAPS_API_KEY=your_google_maps_api_key_here

# Google Places API Key (for business search)
GOOGLE_PLACES_API_KEY=your_google_places_api_key_here
NEXT_PUBLIC_GOOGLE_PLACES_API_KEY=your_google_places_api_key_here

# OpenAI API Key (for email generation)
OPENAI_API_KEY=your_openai_api_key_here

# Gmail API OAuth (get from Google Cloud Console)
GMAIL_CLIENT_ID=your_gmail_client_id_here
GMAIL_CLIENT_SECRET=your_gmail_client_secret_here
GMAIL_REDIRECT_URI=http://localhost:3000/api/gmail/callback

# Database
DATABASE_URL="file:./dev.db"
```

3. Set up the database:

```bash
npx prisma generate
npx prisma migrate dev
```

4. Run the development server:

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## API Setup Instructions

### 1. Google Maps API

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Create a new project or select an existing one
3. Enable the following APIs:
   - **Maps JavaScript API** (for map display)
   - **Places API (New)** (for business search)
   - **Geocoding API** (for address conversion)
4. Go to "Credentials" → "Create Credentials" → "API Key"
5. Copy the API key and add it to `.env` as `NEXT_PUBLIC_GOOGLE_MAPS_API_KEY` and `GOOGLE_PLACES_API_KEY`

**Important**: For the Places API, you need to use the **new Places API (New)**, not the legacy one. The endpoint is `https://places.googleapis.com/v1/places:searchNearby`

### 2. OpenAI API

1. Go to [OpenAI Platform](https://platform.openai.com/)
2. Sign up or log in
3. Go to "API Keys" section
4. Create a new API key
5. Copy the key and add it to `.env` as `OPENAI_API_KEY`

**Note**: You need a paid OpenAI account to use the API. The email generation uses GPT-4o-mini model.

### 3. Gmail API (OAuth 2.0)

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Select your project (same one used for Maps API)
3. Go to "APIs & Services" → "Credentials"
4. Click "Create Credentials" → "OAuth client ID"
5. If prompted, configure the OAuth consent screen:
   - Choose "External" user type
   - Fill in the required information
   - Add scopes: `https://www.googleapis.com/auth/gmail.send` and `https://www.googleapis.com/auth/gmail.readonly`
   - Add test users (your email)
6. Create OAuth client ID:
   - Application type: "Web application"
   - Name: "Business Lead Generator"
   - Authorized redirect URIs: `http://localhost:3000/api/gmail/callback` (add your production URL if deploying)
7. Copy the Client ID and Client Secret
8. Add them to `.env` as `GMAIL_CLIENT_ID` and `GMAIL_CLIENT_SECRET`

### Environment Variables Summary

| Variable | Description | Where to Get It |
|----------|-------------|-----------------|
| `NEXT_PUBLIC_GOOGLE_MAPS_API_KEY` | Google Maps API key | Google Cloud Console |
| `GOOGLE_PLACES_API_KEY` | Google Places API key (same as Maps key usually) | Google Cloud Console |
| `NEXT_PUBLIC_GOOGLE_PLACES_API_KEY` | Same as above (for client-side) | Google Cloud Console |
| `OPENAI_API_KEY` | OpenAI API key | OpenAI Platform |
| `GMAIL_CLIENT_ID` | Gmail OAuth Client ID | Google Cloud Console |
| `GMAIL_CLIENT_SECRET` | Gmail OAuth Client Secret | Google Cloud Console |
| `GMAIL_REDIRECT_URI` | OAuth redirect URI | Set to `http://localhost:3000/api/gmail/callback` |
| `DATABASE_URL` | SQLite database path | Set to `file:./dev.db` |

## Usage

1. **Connect Gmail**: Click "Connect Gmail" button in the header to authorize the app to send emails from your Gmail account
2. **Search for Businesses**: 
   - Enter a location (address or place name)
   - Set the radius (1-25 miles)
   - Select business types (restaurants, cafes, etc.)
   - Click "Search Businesses"
3. **View Results**: Businesses without websites will appear on the map and in the list
4. **Select a Business**: Click on a business to select it
5. **Get Contact Info**: Click "Get Contact Info" to fetch contact details
6. **Generate Email**: Click "Generate & Send Email" to create an AI-powered outreach email
7. **Send Email**: Review and edit the email, then click "Send Email"
8. **Track Responses**: Go to the Dashboard to see all sent emails and check for replies
9. **Check Replies**: Click "Check Replies" in the dashboard to check for new responses
10. **View Thread**: Click on any email in the dashboard to view the full conversation thread

## Project Structure

```
/
├── app/
│   ├── api/              # API routes
│   ├── components/       # React components
│   ├── dashboard/        # Dashboard pages
│   ├── layout.tsx        # Root layout
│   └── page.tsx          # Home page
├── lib/
│   ├── google/           # Google API clients
│   ├── ai/               # AI/OpenAI utilities
│   └── db/               # Database client
├── prisma/
│   └── schema.prisma     # Database schema
└── public/               # Static assets
```

## Database Schema

- **Search**: Stores search queries (location, radius, business types)
- **Business**: Stores business information from Google Places
- **Email**: Stores sent emails with Gmail thread IDs
- **Reply**: Stores email replies and their sentiment

## Development

- Run development server: `npm run dev`
- Open database studio: `npm run db:studio`
- Run migrations: `npm run db:migrate`
- Generate Prisma client: `npm run db:generate`

## Production Deployment

1. Update `GMAIL_REDIRECT_URI` in `.env` to your production URL
2. Add production URL to Gmail OAuth redirect URIs in Google Cloud Console
3. Set all environment variables in your hosting platform
4. Run database migrations: `npx prisma migrate deploy`
5. Build and deploy: `npm run build && npm start`

## Notes

- The platform uses SQLite for MVP - consider PostgreSQL for production
- Email response tracking uses polling - Gmail API doesn't support webhooks directly
- Contact information extraction relies on Google Places API data
- Some businesses may not have email addresses in Google Places data

## License

MIT
