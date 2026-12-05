# FlowPilot AI — React Native Mobile Application

> **Automate Smarter. Work Faster.**
> Complete production-grade React Native (Expo) AI Workspace & Automation app matching the FlowPilot AI digital blueprint.

---

## 📱 Features

- **Authentication (Customized per requirement)**:
  - 📧 Email & Password Login / Registration / Verification / Forgot Password
  - 🌐 Google Sign-In
  - 📱 Phone Number Login with 6-digit OTP verification & resend timer
  - ❌ **Apple Login has been completely removed** as requested.
- **5 Bottom Navigation Tabs**:
  1. 🏠 **Home**: Daily greeting, AI prompt hero card, AI Assistant shortcut, Quick Action grid, Usage Overview metrics, Recent Activity feed.
  2. 🔀 **Workflows**: Search & filter by status (All, Active, Paused, Draft, Failed), Run, Delete, Workflow details, Step reordering & execution.
  3. ✨ **Content Studio**: 6 AI generation tools:
     - Social Media Caption
     - Video Script
     - Video Title
     - Video Description
     - Hashtag Generator
     - Content Ideas
     - *Multi-language support (English, Urdu, Roman Urdu)*, platform selector, tone selector, copy, save, regenerate, and share.
  4. 📑 **Templates**: Filter by categories (Content Creation, Productivity, AI Writing, Study, General), view template details with steps, and 1-tap "Use Template" workflow creator.
  5. 👤 **Profile**: Profile management, Appearance theme switcher (Dark, Light, System), Account Info, Usage & Limits, Subscription, Security, Privacy (Delete account), Help & Support, About.
- **AI Chat Assistant**:
  - Live conversation engine powered by Google Gemini API with smart intelligent fallback.
  - Multi-turn conversation capability.
- **Supabase Backend**:
  - Complete PostgreSQL schema located in `supabase/schema.sql`.
  - Row Level Security (RLS) policies on every table.
  - Auto-profile creation trigger upon signup.

---

## 🚀 Getting Started

### 1. Install Dependencies
```bash
npm install --legacy-peer-deps
```

### 2. Configure Environment Variables
Copy `.env.example` to `.env`:
```bash
cp .env.example .env
```
Add your credentials:
```env
EXPO_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
EXPO_PUBLIC_SUPABASE_ANON_KEY=your-anon-key-here
EXPO_PUBLIC_GEMINI_API_KEY=your-gemini-api-key-here
```
*(Note: If no keys are provided, the app will seamlessly run using its built-in offline engine and local persistence, so you can test every screen immediately!)*

### 3. Run the App
```bash
npm start
# or
npx expo start
```
- Press `a` for Android Emulator / connected device
- Press `w` for Web preview
- Scan the QR code using the **Expo Go** app on your physical iOS or Android phone.

---

## 🗄️ Database Setup (Supabase)

1. Open your [Supabase Dashboard](https://supabase.com/dashboard).
2. Go to the **SQL Editor**.
3. Copy the entire contents of [`supabase/schema.sql`](./supabase/schema.sql).
4. Click **Run** to execute the script.
5. In **Authentication > Providers**:
   - Enable **Email / Password**
   - Enable **Google** (add Client ID & Secret)
   - Enable **Phone** (Twilio or MessageBird for SMS OTP)
