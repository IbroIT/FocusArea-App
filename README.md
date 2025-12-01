# Anti-Procrastination AI Assistant

An intelligent mobile app to help users combat procrastination using AI-powered recommendations, task management, and habit analysis.

## Features

- **Daily Mood & State Diagnosis**: AI analyzes user mood and provides personalized insights.
- **Task Management**: Break down complex tasks into manageable steps.
- **Focus Sessions**: Track productivity with AI-generated reports.
- **Supportive AI Chat**: Get motivation and advice from Gemini-powered chatbot.
- **Habit Analytics**: Analyze productivity patterns and receive recommendations.
- **Notifications**: Gentle reminders to stay focused.

## Tech Stack

- **Frontend**: React Native with Expo
- **Backend**: Firebase (Authentication, Firestore, Functions)
- **AI**: Google Gemini for intelligent responses and analysis
- **Storage**: Local device storage for caching

## Getting Started

1. Install dependencies:
   ```
   npm install
   ```

2. Set up Firebase:
   - Create a Firebase project
   - Enable Authentication, Firestore, and Functions
   - Add your Firebase config to `firebaseConfig.js`

3. Start the development server:
   ```
   npm start
   ```

4. Run on device/emulator:
   - For Android: `npm run android`
   - For iOS: `npm run ios` (requires macOS)
   - For web: `npm run web`

## Project Structure

- `App.js`: Main app component
- `screens/`: App screens (Home, Tasks, Chat, etc.)
- `components/`: Reusable UI components
- `services/`: Firebase and AI service integrations
- `utils/`: Helper functions
- `assets/`: Static assets