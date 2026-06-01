# PDF & Image Library Management System

A production-ready full-stack web application for managing and sharing PDFs and images.

## Features

- **Public Access:** Browse, search, filter, and download files.
- **Admin Dashboard:** Protected by Firebase Auth.
- **Dual Storage:** 
    - PDFs stored in **Firebase Storage**.
    - Images stored and optimized in **Cloudinary**.
- **Modern UI:** Built with Tailwind CSS, Framer Motion, and Glassmorphism effects.
- **Dark Mode:** Fully responsive with persistent theme toggle.
- **PDF Viewer:** Dedicated page with embedded viewer.
- **Real-time Updates:** Powered by Firestore snapshots.

## Tech Stack

- **Frontend:** React (Vite), Tailwind CSS, Framer Motion, React Router DOM, React Icons.
- **Backend:** Firebase Authentication, Firestore, Storage.
- **Media:** Cloudinary.

## Setup Instructions

1.  **Environment Variables:**
    Create a `.env` file based on `.env.example` and fill in your Firebase and Cloudinary credentials.

2.  **Firebase Security Rules:**
    Apply the following rules in your Firebase Console.

### Firestore Rules
```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /files/{fileId} {
      allow read: if true;
      allow create, update, delete: if request.auth != null;
    }
  }
}
```

### Storage Rules
```javascript
rules_version = '2';
service firebase.storage {
  match /b/{bucket}/o {
    match /pdfs/{allPaths=**} {
      allow read: if true;
      allow write: if request.auth != null;
    }
  }
}
```

3.  **Cloudinary Setup:**
    Ensure you have an **Unsigned Upload Preset** created in your Cloudinary settings and add it to your `.env` file.

4.  **Install & Run:**
    ```bash
    npm install
    npm run dev
    ```

## Folder Structure

- `src/firebase`: Configuration and initialization.
- `src/context`: Auth and Theme state management.
- `src/services`: Integration with Cloudinary.
- `src/pages`: Individual page components (Home, Login, Admin, etc.).
- `src/layouts`: Main application layouts (Admin Sidebar).
- `src/components`: Reusable UI elements.
