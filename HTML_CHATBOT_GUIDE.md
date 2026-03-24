# HTML Chatbot Troubleshooting Guide

## Getting "Sorry, I could not process your request"?

This error means the chatbot widget isn't receiving a proper response from the API. Follow these steps:

## IMPORTANT: Common Supabase Cache Issue

If you see this error in the server terminal:
```
Error in /message: {
  code: 'PGRST205',
  message: "Could not find the table 'public.chat_sessions' in the schema cache"
}
```

**Quick Fix:** Restart the server!
```bash
# Press Ctrl+C to stop the server
# Wait 2 seconds
# Start again
npm start
```

This refreshes Supabase's schema cache. The error will disappear!

See `TROUBLESHOOTING.md` for more details on this issue.

---

## Step 1: Make Sure the Server is Running

```bash
npm start
```

You should see:
```
Chatbot API server running on port 3000
```

Keep this terminal open!

## Step 2: Test the API Directly

### Option A: Use the Test Page

Open in your browser:
```
wordpress-examples/test-api-direct.html
```

1. Click "Test Health Endpoint" - Should show ✅ Success
2. Click "Send Message" - Should show bot response
3. Click "Get History" - Should show conversation

### Option B: Use curl

```bash
# Test health
curl http://localhost:3000/health

# Test message
curl -X POST http://localhost:3000/api/chat/message \
  -H "Content-Type: application/json" \
  -d '{
    "userId": "test123",
    "message": "How much does it cost?"
  }'
```

## Step 3: Use the Improved Widget

We created an improved widget with better error handling:

```
wordpress-examples/improved-chat-widget.html
```

This widget will:
- ✅ Show connection status
- ✅ Display detailed error messages
- ✅ Log to browser console
- ✅ Check server health on load

## Common Issues & Solutions

### Issue 1: "Cannot connect to server"

**Cause:** Server isn't running or wrong port

**Solution:**
```bash
# Check if server is running on port 3000
lsof -i:3000

# If nothing shows, start the server
npm start

# If port is in use by something else
lsof -ti:3000 | xargs kill -9
npm start
```

### Issue 2: CORS Error in Browser Console

**Cause:** Browser blocking requests

**Solution:**
The server already has CORS enabled. If you still see CORS errors:

1. Check server logs for errors
2. Make sure you're opening the HTML file via http:// (not file://)
3. Use a local server:
   ```bash
   # In wordpress-examples/ directory
   python3 -m http.server 8080
   # Then open: http://localhost:8080/improved-chat-widget.html
   ```

### Issue 3: "userId is required" Error

**Cause:** API endpoint expects userId but it's missing

**Solution:**
Check the widget is sending userId. In the HTML:
```javascript
const userId = getOrCreateUserId(); // Should create a userId
```

### Issue 4: Server Returns 500 Error

**Cause:** Database error or server crash

**Solution:**
1. Check server terminal for error messages
2. Look for "chat_sessions" error (see below)
3. Run diagnostics:
   ```bash
   npm run diagnose
   ```

### Issue 5: "Could not find table 'chat_sessions'"

**Cause:** Node.js cache issue

**Solution:**
```bash
# Stop the server (Ctrl+C)
# Restart it
npm start
```

## Testing Checklist

Use this checklist to verify everything:

- [ ] Server starts without errors: `npm start`
- [ ] Health check works: `curl http://localhost:3000/health`
- [ ] Database connected: `npm run diagnose`
- [ ] Prompts loaded: `npm run test:prompts`
- [ ] API endpoint works: Test with `test-api-direct.html`
- [ ] Widget connects: Open `improved-chat-widget.html`

## Understanding the Error

The original error "Sorry, I could not process your request" appears when:

```javascript
// In the widget code:
if (data.response) {
  // Show bot response
} else {
  // Show error message ← YOU ARE HERE
}
```

This means:
- ✅ Request reached the server
- ❌ Server didn't return `response` field
- Possible causes:
  - Server returned error instead
  - Response format is wrong
  - Network error occurred

## Debugging Steps

### 1. Open Browser Console (F12)

Look for error messages in the Console tab. You should see:
```
Sending message to: http://localhost:3000/api/chat/message
Response status: 200
Response data: { response: "...", sessionId: "..." }
```

If you see errors instead, that's your clue!

### 2. Check Network Tab (F12)

1. Open DevTools (F12)
2. Go to Network tab
3. Send a message in the chatbot
4. Click on the "message" request
5. Look at:
   - **Status:** Should be 200
   - **Response:** Should have `{ response: "...", sessionId: "..." }`
   - **Request Payload:** Should have `{ userId: "...", message: "..." }`

### 3. Check Server Logs

Look at the terminal where the server is running. You should see:
```
Chatbot API server running on port 3000
```

If you see errors like:
```
Error in /message: { code: 'PGRST205' ... }
```

Then restart the server (Ctrl+C, then `npm start`)

## Widget Comparison

### Original Widget (`simple-chat-widget.html`)
- Basic error handling
- Shows generic error message
- No connection check

### Improved Widget (`improved-chat-widget.html`)
- ✅ Connection status display
- ✅ Detailed error messages
- ✅ Health check on load
- ✅ Console logging
- ✅ Better error styling
- ✅ Helpful suggestions

**Recommendation:** Use the improved widget for easier debugging!

## API Response Format

The API should return this format:

```json
{
  "response": "Our pricing is flexible and tailored to your needs...",
  "sessionId": "session_user123_1234567890"
}
```

If you're getting a different format, check:
1. Server code in `routes/chat.js`
2. Service code in `services/chatbot.js`
3. Database tables exist

## Quick Fix Command

Try this sequence:

```bash
# 1. Stop server
# Press Ctrl+C

# 2. Verify setup
npm run diagnose

# 3. Start server
npm start

# 4. In new terminal, test API
npm run test:api

# 5. Open improved widget
open wordpress-examples/improved-chat-widget.html
```

## Still Not Working?

### Check These Files:

1. **`.env`** - Database credentials correct?
2. **`routes/chat.js`** - Returns `{ response, sessionId }`?
3. **`services/chatbot.js`** - generateResponse() returns string?
4. **Database** - Tables exist? Prompts loaded?

### Run Full Test Suite:

```bash
npm run diagnose       # Check database & prompts
npm test              # Test chatbot logic
npm start             # Start server
npm run test:api      # Test API (in new terminal)
```

### Get Detailed Logs:

In the improved widget, open browser console (F12) and you'll see:
```
Sending message to: ...
Payload: { userId: ..., sessionId: ..., message: ... }
Response status: 200
Response data: { ... }
```

## Success Indicators

When everything works, you should see:

**Server terminal:**
```
Chatbot API server running on port 3000
```

**Browser console:**
```
Response data: {
  response: "Hello! How can I help you today?",
  sessionId: "session_user_1234567890"
}
```

**Widget:**
- Connection status: ✅ Connected
- Bot responds to messages
- No error messages

## Example Working Request

```javascript
// Request
POST http://localhost:3000/api/chat/message
{
  "userId": "user123",
  "message": "Hello"
}

// Response
{
  "response": "Hello! How can I help you today?",
  "sessionId": "session_user123_1234567890"
}
```

## Need More Help?

1. Check `TROUBLESHOOTING.md` for server issues
2. Check `QUICK_START.md` for setup
3. Check `RUN_ALL_TESTS.md` for testing
4. Run `npm run diagnose` to check everything

## Testing Different Messages

Try these test messages:

- "Hello" → Should get greeting
- "How much does it cost?" → Should get pricing info
- "I need help" → Should get support info
- "What features do you have?" → Should get features info
- "Thanks" → Should get thanks response

If any of these fail, check:
```bash
npm run test:prompts  # View all prompts
npm test              # Test chatbot logic
```
