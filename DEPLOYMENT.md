# GPA Tracker Deployment Guide

## Prerequisites

1. Node.js and npm installed
2. A Firebase account (free tier is sufficient)

## Step 1: Set up Firebase Project

1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Create a new project
3. Enable the following services:
   - Authentication (Email/Password and Google sign-in)
   - Firestore Database
   - Storage
   - Hosting

## Step 2: Configure Firebase in the App

1. In Firebase Console, go to Project Settings → General → Your apps
2. Add a web app (register app)
3. Copy the Firebase config object
4. Replace the config in `src/app/firebase.ts` with your own:
   ```typescript
   const firebaseConfig = {
     apiKey: "YOUR_API_KEY",
     authDomain: "YOUR_AUTH_DOMAIN",
     projectId: "YOUR_PROJECT_ID",
     storageBucket: "YOUR_STORAGE_BUCKET",
     messagingSenderId: "YOUR_MESSAGING_SENDER_ID",
     appId: "YOUR_APP_ID"
   };
   ```

## Step 3: Set up Firestore Security Rules

1. In Firebase Console, go to Firestore Database → Rules
2. Copy the rules from `firestore.rules` in this project and paste them
3. Publish the rules

## Step 4: Install Firebase CLI

```bash
npm install -g firebase-tools
```

## Step 5: Log in to Firebase

```bash
firebase login
```

## Step 6: Initialize Firebase in your project

```bash
firebase init
```

Select the following options:
- Hosting: Configure files for Firebase Hosting and (optionally) set up GitHub Action deploys
- Use an existing project
- Select your Firebase project
- What do you want to use as your public directory? `dist`
- Configure as a single-page app (rewrite all urls to /index.html)? Yes
- Set up automatic builds and deploys with GitHub? No
- File dist/index.html already exists. Overwrite? No

## Step 7: Build the app

```bash
npm run build
```

## Step 8: Deploy to Firebase

```bash
firebase deploy
```

Your app is now live! 🎉

## Optional: PWA Setup

The app is already configured as a PWA. For production:
1. Update the `manifest.json` (if needed)
2. Ensure HTTPS is enabled (Firebase Hosting does this by default)
