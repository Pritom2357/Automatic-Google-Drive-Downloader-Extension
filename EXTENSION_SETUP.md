# Google Drive Auto Downloader - Complete Setup Guide

##  Quick Start

This project includes a **Chrome Extension** for syncing Google Drive folders to your local machine.

### What You Need

1. **Google OAuth2 Client ID** (from Google Cloud Console)
2. **Node.js** v16+ installed
3. **Python** v3.7+ installed (for backend file operations)

---

##  Step-by-Step Setup

### Part 1: Get Google OAuth2 Credentials

1. **Go to Google Cloud Console**
   - Visit: https://console.cloud.google.com/

2. **Create a Project**
   - Click "Select a project" → "New Project"
   - Name: "Drive Auto Downloader"
   - Click "Create"

3. **Enable Google Drive API**
   - Left menu: **APIs & Services** → **Library**
   - Search: "Google Drive API"
   - Click and press **Enable**

4. **Configure OAuth Consent Screen**
   - **APIs & Services** → **OAuth consent screen**
   - User Type: **External** (unless you have Google Workspace)
   - App name: "Drive Auto Downloader"
   - User support email: your email
   - Developer contact: your email
   - Click **Save and Continue**
   > Essential: Add yourself as a test user ('Cause the app is not published)
   - In the **OAuth Consent Screen**, go to Audience.
   - Then in the **Test Users** part, add your email. (Otherwise, you will get 403 authentication failed error)

5. **Create OAuth2 Client ID**
   - **APIs & Services** → **Credentials**
   - Click **Create Credentials** → **OAuth client ID**
   - Application type: **Chrome Extension**
   - Name: "Drive Auto Downloader Extension"
   - Click **Create**

6. **Copy Your Client ID**
   - Format: `123456789-abcdefg.apps.googleusercontent.com`
   - You'll need this in the next step!

---

### Part 2: Configure the Extension

1. **Open the manifest file**
   ```
   extension/manifest.json
   ```

2. **Replace the placeholder Client ID**
   Find this section:
   ```json
   "oauth2": {
     "client_id": "YOUR_CLIENT_ID.apps.googleusercontent.com",
     ...
   }
   ```
   
   Replace `YOUR_CLIENT_ID.apps.googleusercontent.com` with your actual Client ID.

---

### Part 3: Build the Extension

#### Windows

**Option A: Use the build script**
```cmd
build-extension.bat
```

**Option B: Manual build**
```cmd
cd extension
npm install
npm run build
cd ..
```

The extension will be built in `extension/dist` folder.

---

### Part 4: Load Extension in Chrome

1. Open Chrome and go to: `chrome://extensions/` (copy and paste this in browser)

2. **Enable Developer Mode**
   - Toggle switch in the top-right corner

3. **Load the extension**
   - Click **Load unpacked**
   - Navigate to: `google_drive_auto_downloader/extension/dist`
   - Select the `dist` folder

4. **Verify installation**
   - You should see "Google Drive Auto Downloader" in your extensions list
   - Pin it to your toolbar for easy access

---

### Part 5: Start the Backend Server

The extension needs the backend server running to function.

#### Windows

**Option A: Use the start script**
```cmd
start-backend.bat
```

**Option B: Manual start**
```cmd
cd backend
npm install
npm run dev
```

The server will start on `http://localhost:3001`

**Keep this terminal window open** while using the extension!

---

### Part 6: Add Extension Icons (Optional)

1. Create or download 4 PNG icons:
   - 16x16, 32x32, 48x48, 128x128 pixels

2. Place them in:
   ```
   extension/public/icons/
   ```

3. Name them:
   - `icon16.png`
   - `icon32.png`
   - `icon48.png`
   - `icon128.png`

You can use placeholder colored squares for testing.

---

##  How to Use the Extension

### First Time Use

1. **Click the extension icon** in your Chrome toolbar

2. **Sign in with Google**
   - Click "Sign in with Google"
   - Select your Google account

### Syncing Files

1. **Get your Drive folder URL**
   - Go to Google Drive
   - Open the folder you want to sync
   - Copy the URL from the address bar
   
   Example:
   ```
   https://drive.google.com/drive/folders/1mAtoJPeplEoW7W2p7Lfh8Gm6LU-rkbKj
   ```

2. **In the extension popup:**
   - Paste the Drive folder URL
   - Enter your local folder path:
     ```
     C:\Users\YourName\Documents\DriveSync
     ```
   - Click **Check Delta**

3. **Review missing files**
   - The extension shows how many files are missing
   - You'll see a preview of files to download

4. **Download files**
   - Click **Download All**
   - Files will be downloaded to your local path
   - Folder structure mirrors Drive exactly

---

## 🔧 Troubleshooting

### "Not authenticated" Error

**Solution:**
1. Click "Sign in with Google" again
2. Clear browser cache
3. Verify your Client ID in `manifest.json`
4. Check Google Drive API is enabled in Cloud Console
5. Check if you added yourself as a test user.

---

### "Invalid folder URL" Error

**Solution:**
- Ensure URL contains `/folders/` followed by folder ID
- Remove tracking parameters like `?fbclid=...`
- Use format: `https://drive.google.com/drive/folders/FOLDER_ID`

---

### Backend Connection Failed

**Solution:**
1. Check backend is running:
   - Open browser: `http://localhost:3001/api/health`
   - Should show: `{"status":"ok",...}`

2. Restart the backend:
   ```cmd
   cd backend
   npm run dev
   ```

3. Check terminal for error messages

---

### Files Not Downloading

**Solution:**
1. Verify local path exists:
   - The folder must already exist on your computer
   - You must have write permissions

2. Check path format:
   - Windows: `C:\Users\Name\Folder`
   - Use backslashes `\`

3. Review backend logs in terminal

4. Ensure Python is installed and in PATH

---

### Extension Won't Load in Chrome

**Solution:**
1. Rebuild the extension:
   ```cmd
   cd extension
   npm run build
   ```

2. Check for errors in `chrome://extensions/`

3. Verify all files exist in `dist` folder

4. Remove and re-add the extension

---

##  Project Structure

```
google_drive_auto_downloader/
│
├── extension/              # Chrome extension
│   ├── manifest.json      # Extension config (add Client ID here!)
│   ├── package.json       # Dependencies
│   ├── src/
│   │   ├── App.tsx       # Main UI
│   │   ├── background.js # Service worker
│   │   └── services/
│   │       └── GoogleDriveService.ts  # Drive API integration
│   └── dist/             # Built extension (load this in Chrome)
│
├── backend/               # Node.js server
│   ├── server.js         # API endpoints
│   ├── python/           # File operations
│   └── package.json
│
├── build-extension.bat   # Windows: Build extension
└── start-backend.bat     # Windows: Start server
```

---

##  Security & Privacy

- **Read-only access**: Extension only reads Drive files, never writes
- **Secure storage**: OAuth tokens stored in Chrome's secure storage
- **Local processing**: Backend runs on your machine only
- **No tracking**: No analytics or data collection
- **Open source**: All code is visible and auditable

---

##  Quick Checklist

Before using the extension, ensure:

- [ ] Google Cloud project created
- [ ] Google Drive API enabled
- [ ] OAuth2 Client ID obtained
- [ ] Client ID added to `manifest.json`
- [ ] Extension built (`npm run build`)
- [ ] Extension loaded in Chrome
- [ ] Backend server running on port 3001
- [ ] Icons added (optional but recommended)

---

## 🆘 Still Having Issues?

1. **Check browser console** (F12) for JavaScript errors
2. **Review backend terminal** for server errors
3. **Verify all prerequisites** are installed
4. **Double-check OAuth credentials** in Google Cloud Console
5. **Ensure port 3001 is not blocked** by firewall

---

##  Success!

Once everything is set up:
- Authenticate once with Google
- Paste any Drive folder URL
- Click to check missing files
- Download with one click!

The extension remembers your settings for next time.

---

**Enjoy automatic Drive syncing!** 🚀
