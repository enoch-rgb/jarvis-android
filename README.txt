JARVIS FOR ANDROID — QUICK START
================================

WHAT IS INCLUDED
- Installable web app (PWA) with a futuristic JARVIS dashboard
- Voice input and spoken responses
- "Hey Jarvis" wake phrase while the page is open and active
- Basic commands: time, date, Google/YouTube, web search, calculator, notes
- Reminders stored on this device
- Optional Gemini AI connection for open-ended answers

IMPORTANT LIMITATION
This is a browser-based Android PWA, not a native always-on assistant.
Chrome/Android may pause microphone listening when the screen is locked,
the app is backgrounded, battery saver is active, or the browser is closed.
For reliable always-on wake-word detection, a native Android foreground
service and a dedicated on-device wake-word engine are required.

HOW TO RUN
1. Extract this ZIP.
2. Upload the contents of the jarvis-android folder to a static web host
   that supports HTTPS (GitHub Pages is free).
3. Open the published HTTPS URL in Chrome on your Android phone.
4. Allow microphone permission when prompted.
5. Use Chrome menu > Add to Home screen (or Install app).
6. Open JARVIS and tap ACTIVATE JARVIS. Keep the page open to listen.
7. Say "Hey Jarvis" followed by a command.

FREE AI OPTION
1. Visit https://aistudio.google.com/app/apikey
2. Sign in and create an API key under the free tier if available in your region.
3. In JARVIS > AI Connection, paste the key and save.
4. AI usage is subject to Google's current free-tier limits and availability.
5. The key is stored in this browser's local storage. Do not share this device
   or publish the key. For a public multi-user app, use a secure backend proxy.

EXAMPLE COMMANDS
- "Hey Jarvis, what time is it?"
- "Hey Jarvis, what is today's date?"
- "Hey Jarvis, search Ghana news"
- "Hey Jarvis, calculate 45 times 12"
- "Hey Jarvis, open YouTube"
- "Hey Jarvis, remember buy groceries"

NOTES
- Notes and reminders are stored locally in this browser on this device.
- Reminder checks run while the app is open; they are not guaranteed to fire
  after Android suspends or closes the browser.
- Voice recognition depends on browser support and may require internet.
- This project does not access private phone data or control phone settings.
