# OpenAI Setup Guide

Your app is now ready to use OpenAI! Follow these simple steps to get it working.

---

## Step 1: Get Your OpenAI API Key

1. Go to [platform.openai.com](https://platform.openai.com)
2. Sign up or log in
3. Click on your profile (top right) → "API keys"
4. Click "Create new secret key"
5. **Copy the key** (it looks like: `sk-proj-...`)
   - ⚠️ Save it somewhere safe! You can't see it again after closing the window

---

## Step 2: Add the API Key to Supabase

**Option A: Using Supabase Dashboard (Easiest)**
1. Go to [supabase.com](https://supabase.com) and log in
2. Open your project: `xygwotixenvcemvjgqsw`
3. Click "Edge Functions" in the left menu
4. Click "Manage secrets" (or "Secrets" tab)
5. Add a new secret:
   - **Name:** `OPENAI_API_KEY`
   - **Value:** Your OpenAI API key (the `sk-proj-...` key you copied)
6. Click "Save"

**Option B: Using Supabase CLI**
```bash
# Install Supabase CLI if you haven't
npm install -g supabase

# Login to Supabase
supabase login

# Link your project
supabase link --project-ref xygwotixenvcemvjgqsw

# Set the secret (replace YOUR_KEY with your actual OpenAI key)
supabase secrets set OPENAI_API_KEY=sk-proj-YOUR_ACTUAL_KEY_HERE
```

---

## Step 3: Deploy the Edge Function

Run this command in your project folder:

```bash
# Deploy the companion-chat function
supabase functions deploy companion-chat
```

---

## Step 4: Test Your App

1. Run your app: `npm run dev`
2. Open it in your browser
3. Start chatting with KAI!

---

## What Changed?

✅ **Removed:** Fake responses (mockKaiApi.ts)  
✅ **Added:** Real OpenAI integration  
✅ **Created:** Supabase Edge Function (`companion-chat`)  
✅ **Connected:** Your app now calls OpenAI through Supabase

---

## Cost Information

- OpenAI charges per message
- The app uses `gpt-4o-mini` model (very cheap!)
- Typical cost: **~$0.0001 per message** (about 10,000 messages for $1)
- You can check your usage at [platform.openai.com/usage](https://platform.openai.com/usage)

---

## Troubleshooting

### "API configuration error"
- Your OpenAI API key isn't set in Supabase
- Go back to Step 2 and add it

### "Failed to get response"
- Check your OpenAI account has credits
- Go to [platform.openai.com/settings/organization/billing](https://platform.openai.com/settings/organization/billing)
- Add $5-10 to start (you can set spending limits)

### Edge function not found
- Make sure you deployed it (Step 3)
- Run: `supabase functions deploy companion-chat`

---

## Need Help?

If something isn't working:
1. Check the browser console (F12) for errors
2. Check Supabase Edge Function logs in your dashboard
3. Make sure you have credits in your OpenAI account

---

That's it! Your app is now powered by real AI. 🎉
