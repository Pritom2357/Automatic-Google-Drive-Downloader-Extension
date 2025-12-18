# Google Drive Auto Downloader

A Chrome extension that automatically syncs Google Drive folders to your local machine while maintaining the exact folder structure. Built for anyone dealing with frequently updated shared folders who needs offline access without the manual hassle.

---

## The Problem

I am a University Student and working with shared Google Drive folders can be frustrating when files are constantly being added or updated. Here's the typical scenario:

**Daily Reality:**
- 5 new lecture files uploaded across 5 different folders
- Navigate to each folder individually in Drive
- Download files one by one
- Manually recreate the folder structure on your computer
- Repeat this process every single day
- Miss a few days? Now you have dozens of files to reorganize

**Why not use Drive's native sync?**
- Requires constant internet connection
- Consumes your Drive storage quota (limited for free users)
- Syncs everything automatically—no control over what you download
- No efficient way to track what's new versus what you already have

**The core issue:** Downloading organized files shouldn't require this much manual work.

---

## The Solution

This extension streamlines the entire process:

**Initial Setup:**
1. Paste your Drive folder URL
2. Specify where you want files saved locally
3. Select which files to download (or download all)
4. Extension mirrors the exact Drive folder structure

**Every Time After:**
1. Open the extension
2. Click "Check Delta"
3. See exactly which files are new or updated
4. Click download—files go to their correct locations automatically

No restructuring. No guessing what's new. Just efficient syncing.

**Key Features:**
- Smart delta checking—only shows new/changed files
- Selective downloading—choose what you need
- Background downloads—switch tabs freely
- Pause/resume capability—control bandwidth usage
- Blacklist system—permanently ignore unwanted files
- Dark mode support—for late-night study sessions

---

## Tech Stack

### Frontend (Chrome Extension)
- **React 18** with TypeScript for the UI components
- **Tailwind CSS** for styling with custom shadcn/ui components
- **Framer Motion** for smooth icon animations
- **Chrome Extension APIs** (Manifest V3)
  - `chrome.identity` for Google OAuth2 authentication
  - `chrome.storage` for persistent configuration and state
  - `chrome.tabs` for multi-page functionality

### Backend (Sync Engine)
- **Node.js** with Express.js REST API
  - Handles Drive API communication
  - Manages file comparison logic
  - Coordinates download operations
- **Python 3** for file system operations
  - Executes actual file downloads
  - Creates local folder structures
  - Tracks download progress and state
- **Axios** for HTTP requests to Google Drive API

### Architecture Overview
```
┌─────────────────────┐
│  Chrome Extension   │  (React UI)
│   (User Interface)  │
└──────────┬──────────┘
           │ OAuth2 Token
           ↓
┌─────────────────────┐
│   Backend Server    │  (Node.js + Express)
│  (localhost:3001)   │
└──────────┬──────────┘
           │ Spawns Python
           ↓
┌─────────────────────┐
│   Python Scripts    │  (File Operations)
│  (drive_sync.py)    │
└──────────┬──────────┘
           │ Writes to
           ↓
┌─────────────────────┐
│  Local File System  │
└─────────────────────┘
```

**Why this architecture?**
- **Chrome Extension:** Provides native browser integration and OAuth support
- **Node.js Backend:** Fast I/O for API calls and file path management
- **Python Layer:** Robust file system operations and reliable chunk downloads
- **Separation of concerns:** Each layer handles what it does best

---

## File Structure

```
google_drive_auto_downloader/
│
├── extension/                      # Chrome Extension Source
│   ├── manifest.json               # Extension configuration
│   │                               # Contains OAuth Client ID
│   ├── public/
│   │   └── icons/                  # Extension icons (16-128px)
│   │
│   ├── src/
│   │   ├── App.tsx                 # Main popup interface
│   │   │                           # Auth, delta check, downloads
│   │   ├── details.tsx             # File management page
│   │   │                           # Local files, blacklist manager
│   │   ├── background.js           # Service worker
│   │   │                           # Handles OAuth, side panel
│   │   │
│   │   ├── components/ui/          # Reusable UI components
│   │   │   ├── animated-icons.tsx  # Custom Framer Motion icons
│   │   │   ├── button.tsx          # Styled button component
│   │   │   ├── card.tsx            # Card layout component
│   │   │   ├── input.tsx           # Form input component
│   │   │   ├── label.tsx           # Form label component
│   │   │   └── alert.tsx           # Alert message component
│   │   │
│   │   ├── services/
│   │   │   └── GoogleDriveService.ts  # Drive API wrapper
│   │   │                              # Token management, API calls
│   │   │
│   │   ├── hooks/
│   │   │   └── useTheme.ts         # Dark/light theme hook
│   │   │
│   │   ├── lib/
│   │   │   └── utils.ts            # Utility functions (cn, etc.)
│   │   │
│   │   └── index.css               # Global styles, Tailwind imports
│   │
│   ├── dist/                       # Built extension (generated)
│   │                               # Load this folder in Chrome
│   ├── package.json                # NPM dependencies
│   ├── vite.config.ts              # Vite build configuration
│   ├── tailwind.config.js          # Tailwind CSS config
│   └── tsconfig.json               # TypeScript configuration
│
├── backend/                        # Sync Backend Server
│   ├── server.js                   # Express REST API
│   │                               # Endpoints for all operations
│   │
│   ├── python/                     # File operation scripts
│   │   ├── drive_sync.py           # Main download script
│   │   │                           # Handles chunked downloads
│   │   ├── get_logs.py             # Log retrieval script
│   │   │
│   │   ├── sync_state.json         # Persistent download state
│   │   │                           # Tracks completed downloads
│   │   ├── sync_progress.json      # Real-time progress data
│   │   │                           # Current file, percentage
│   │   ├── sync_control.json       # Download control signals
│   │   │                           # Pause, resume, skip commands
│   │   ├── sync_log.txt            # Download activity log
│   │   │                           # Timestamped operations
│   │   └── requirements.txt        # Python dependencies
│   │
│   └── package.json                # NPM dependencies
│
├── docs/                           # Documentation
│   ├── EXTENSION_SETUP.md          # Initial setup guide
│   ├── ADVANCED_FEATURES.md        # Feature documentation
│   ├── USER_GUIDE_NEW_FEATURES.md  # User guide
│   ├── TESTING_GUIDE.md            # Testing procedures
│   ├── PERSISTENCE_GUIDE.md        # State persistence info
│   ├── ANIMATED_ICONS_UPDATE.md    # Icon implementation
│   └── IMPLEMENTATION_SUMMARY_V2.md # Implementation details
│
├── build-extension.bat             # Windows: Build extension
├── start-backend.bat               # Windows: Start backend server
│
└── README.md                       # This file
```

### Key Components Explained

**Extension Files:**
- `App.tsx`: Main UI with authentication, delta checking, and download controls. Handles state persistence across popup closes.
- `details.tsx`: Separate full-page interface for managing local files, viewing not-downloaded files, and managing the blacklist.
- `GoogleDriveService.ts`: Abstraction layer for all Drive API interactions. Manages OAuth tokens and backend communication.
- `manifest.json`: Extension configuration including permissions, OAuth client ID, and icon paths.

**Backend Files:**
- `server.js`: Express server with REST endpoints for all operations (auth, scan, delta, download, control, file management).
- `drive_sync.py`: Python script that performs actual file downloads using the Google Drive API. Downloads in chunks for progress tracking.
- `sync_state.json`: Tracks which files have been successfully downloaded to avoid re-downloading.
- `sync_progress.json`: Real-time progress data updated during downloads for UI feedback.
- `sync_control.json`: Control file for pause/resume/skip commands during active downloads.

---

## Operation Flows

### 1. Initial Authentication

**User Action:** Click "Sign in with Google"

**Process:**
```
Extension calls chrome.identity.getAuthToken()
         ↓
Google OAuth consent screen appears
         ↓
User grants Drive read-only permission
         ↓
Google returns access token
         ↓
Extension stores token in chrome.storage.local
         ↓
Token sent to backend for verification
         ↓
Backend validates with Google's token info endpoint
         ↓
Extension shows authenticated status
```

**Technical Details:**
- Token is encrypted and stored in Chrome's secure storage
- Token auto-refreshes when expired (handled by Chrome)
- Backend never permanently stores the token
- All subsequent API calls include this token in headers
- Token can be revoked by user at any time

---

### 2. Delta Checking (Finding New Files)

**User Action:** Enter Drive URL and local path, click "Check Delta"

**Process:**
```
Extension extracts folder ID from URL
         ↓
Backend receives folder ID and access token
         ↓
Backend recursively scans Drive folder:
  - Lists all files and subfolders
  - Builds complete file path for each item
  - Captures file ID, name, path, mimeType
         ↓
Backend recursively scans local folder:
  - Lists all files and subfolders
  - Records file path, size, modified date
         ↓
Backend compares Drive vs Local:
  - Missing: In Drive but not local
  - Existing: Already downloaded
  - Deleted: In local but removed from Drive
         ↓
Extension receives delta results
         ↓
Extension filters out blacklisted files
         ↓
Extension builds file tree for UI display
         ↓
Shows count: "50 files to download (10 blacklisted)"
```

**Key Logic:**
- Comparison is by relative file path, not just filename
- Preserves exact Drive folder hierarchy
- Handles nested subdirectories correctly
- Blacklist filtering happens client-side
- Results are cached in Chrome storage for persistence

---

### 3. File Download

**User Action:** Select files, click "Download Selected"

**Process:**
```
Extension sends selected file IDs to backend
         ↓
Backend spawns Python script with:
  - File list (IDs, paths, names)
  - Local destination path
  - Access token
         ↓
Python script for each file:
  ┌─────────────────────────────┐
  │ 1. Parse file path          │
  │ 2. Create local directories │
  │ 3. Request file from Drive  │
  │ 4. Download in 8KB chunks   │
  │ 5. After each chunk:        │
  │    - Check for pause/skip   │
  │    - Update progress.json   │
  │    - Emit progress to stderr│
  │ 6. Write complete file      │
  │ 7. Update sync_state.json   │
  │ 8. Log success              │
  └─────────────────────────────┘
         ↓
Extension polls progress every 500ms
         ↓
UI updates:
  - Progress bar (0-100%)
  - Current file name
  - File counter (5/20)
         ↓
On completion:
  - Clears delta from storage
  - Shows success message
  - Ready for next sync
```

**Download Features:**
- **Chunked downloads:** 8KB chunks allow precise progress tracking
- **Background operation:** Downloads continue even if popup closed
- **State persistence:** Progress saved every chunk
- **Error recovery:** Failed files logged, others continue
- **Automatic folder creation:** Parent directories created as needed

---

### 4. Pause & Resume

**User Action:** Click "Pause" or "Resume" button during download

**Pause Process:**
```
Extension sends POST /api/sync/control {action: "pause"}
         ↓
Backend writes to sync_control.json:
  {"action": "pause", "timestamp": "..."}
         ↓
Python script checks control file after each 8KB chunk
         ↓
Script detects pause signal
         ↓
Script enters wait loop:
  - Sleeps for 1 second
  - Checks control file
  - Repeats until "resume" or timeout
         ↓
Extension UI updates to show "Paused" state
```

**Resume Process:**
```
Extension sends POST /api/sync/control {action: "resume"}
         ↓
Backend clears sync_control.json
         ↓
Python script exits wait loop
         ↓
Download continues from next chunk
         ↓
Extension UI updates to show "Downloading" state
```

**Technical Notes:**
- Current chunk must finish before pause takes effect
- No data loss—partial file remains intact
- State persists if browser closes during pause
- Resume works even after system restart (if backend still running)
- Timeout after 30 minutes of pause to prevent hanging

---

### 5. Skip Current File

**User Action:** Click "Skip" button during download

**Process:**
```
Extension sends POST /api/sync/control {action: "skip"}
         ↓
Backend writes skip signal to sync_control.json
         ↓
Python script checks control file after next chunk
         ↓
Script detects skip signal
         ↓
Script stops downloading current file:
  - Deletes partial file from disk
  - Logs skip action to sync_log.txt
  - Does NOT update sync_state.json
         ↓
Script moves to next file in queue
         ↓
Extension updates progress display
```

**Use Cases:**
- Large file taking too long
- Realized file isn't needed
- Want to prioritize other files
- Bandwidth needed for other tasks

---

### 6. File Blacklisting

**User Action:** Open Details page, select files, click "Blacklist Selected"

**Process:**
```
User clicks "Details" button
         ↓
New tab opens with details.html
         ↓
Page loads three sections:
  - Local Files (from sync folder)
  - Not Downloaded (from delta)
  - Blacklisted Files (from storage)
         ↓
User selects files in "Not Downloaded" section
         ↓
Clicks "Blacklist Selected (X)"
         ↓
Extension saves to chrome.storage.local:
  [
    {
      id: "abc123",
      name: "large-video.mp4",
      path: "lectures/week1/large-video.mp4",
      blacklistedAt: "2025-12-18T10:30:00Z"
    },
    ...
  ]
         ↓
UI moves files to "Blacklisted Files" section
         ↓
User returns to main popup
         ↓
Clicks "Check Delta" again
         ↓
Extension filters out blacklisted file IDs
         ↓
Filtered files don't appear in delta results
```

**Blacklist Behavior:**
- Persists across browser sessions
- Specific to Chrome profile
- Can be removed anytime (un-blacklist)
- Not synced to Drive (local preference only)
- Applies automatically to all future delta checks

**Common Use Cases:**
- Large media files not needed locally
- Temporary/cache files
- Files from old semesters/projects
- Duplicate files in different locations

---

### 7. Local File Deletion

**User Action:** Open Details page, select local files, click "Delete Selected"

**Process:**
```
User views "Local Files" section in Details page
         ↓
Backend lists all files in sync folder:
  - Recursively scans local directory
  - Returns file paths, sizes, dates
         ↓
User selects files with checkboxes
         ↓
Clicks "Delete Selected (X)"
         ↓
Browser shows confirmation dialog
         ↓
Extension sends POST /api/files/delete:
  {
    localPath: "C:\\Users\\...\\Sync",
    files: ["folder/file1.pdf", "folder/file2.docx"]
  }
         ↓
Backend processes each file:
  - Validates file is within localPath
  - Uses fs.unlinkSync() to delete
  - Logs success or error for each
         ↓
Returns results:
  {
    success: true,
    deleted: 2,
    errors: []
  }
         ↓
Details page updates:
  - Removes deleted files from list
  - Shows success message
```

**Safety Measures:**
- Confirmation required before deletion
- Only deletes from local sync folder
- Does NOT delete from Google Drive
- Path validation prevents deleting outside sync folder
- Error handling for locked/in-use files

---

### 8. Real-time Progress Tracking

**How Progress Updates Work:**

**Python Side (Writing Progress):**
```
For each 8KB chunk downloaded:
  ┌───────────────────────────────┐
  │ Calculate percentage:         │
  │ (bytes_downloaded / total) × 100 │
  ├───────────────────────────────┤
  │ Write to sync_progress.json:  │
  │ {                             │
  │   currentFile: "lecture.pdf", │
  │   currentIndex: 5,            │
  │   totalFiles: 20,             │
  │   fileProgress: 67,           │
  │   timestamp: "2025-..."       │
  │ }                             │
  ├───────────────────────────────┤
  │ Emit to stderr for immediate  │
  │ capture by Node.js            │
  └───────────────────────────────┘
```

**Extension Side (Reading Progress):**
```
While download is active:
  ┌───────────────────────────────┐
  │ Every 500ms:                  │
  │   GET /api/sync/progress      │
  │         ↓                     │
  │   Backend reads progress.json │
  │         ↓                     │
  │   Returns current progress    │
  │         ↓                     │
  │   Extension updates UI:       │
  │     - Progress bar width      │
  │     - Percentage text         │
  │     - Current file name       │
  │     - File counter            │
  │         ↓                     │
  │   Saves to chrome.storage     │
  └───────────────────────────────┘
```

**State Persistence Logic:**
```
If popup closes during download:
  ┌───────────────────────────────┐
  │ Progress saved in storage     │
  │ Python continues downloading  │
  │ Backend keeps running         │
  └───────────────────────────────┘

When popup reopens:
  ┌───────────────────────────────┐
  │ Extension reads from storage: │
  │   - isDownloading: true       │
  │   - downloadProgress: {...}   │
  │         ↓                     │
  │ Detects active download       │
  │         ↓                     │
  │ Resumes progress polling      │
  │         ↓                     │
  │ Polls backend for 10 seconds  │
  │         ↓                     │
  │ If still active: shows progress│
  │ If complete: shows success    │
  └───────────────────────────────┘
```

**Why This Works:**
- Frequent polling (500ms) creates smooth progress bar
- Storage persistence survives popup closes
- Backend independence means downloads don't stop
- Timeout mechanism (10s) handles completion detection
- Chunk-based updates provide accurate percentage

---

## Features Summary

- **Smart Delta Sync:** Only downloads new or changed files
- **Selective Control:** Choose exactly which files to download
- **Progress Persistence:** Close the extension, downloads continue
- **Blacklist System:** Permanently ignore unwanted files
- **File Management:** View and delete local files easily
- **Pause/Resume:** Control bandwidth usage anytime
- **Skip Files:** Skip large or unwanted files mid-download
- **Dark Mode:** Comfortable viewing in any lighting
- **Folder Mirroring:** Perfect replication of Drive hierarchy
- **Real-time Progress:** See exactly what's downloading and when

---

## Getting Started

See [`EXTENSION_SETUP.md`](EXTENSION_SETUP.md) for complete setup instructions.

**Quick Setup:**
1. Get OAuth2 credentials from Google Cloud Console
2. Add Client ID to `extension/manifest.json`
3. Build extension: `cd extension && npm run build`
4. Load `extension/dist` folder in Chrome
5. Start backend: `cd backend && npm run dev`
6. Authenticate and start syncing

---

## Documentation

- **[EXTENSION_SETUP.md](EXTENSION_SETUP.md)** - Complete setup walkthrough
- **[USER_GUIDE_NEW_FEATURES.md](USER_GUIDE_NEW_FEATURES.md)** - Usage guide with examples


---

## Requirements

- **Chrome Browser:** Version 114+ (for side panel support)
- **Node.js:** Version 16 or higher
- **Python:** Version 3.7 or higher
- **Google Account:** With access to target Drive folders

---

## License

MIT License - feel free to use, modify, and distribute.

---

## Contributing

Contributions are welcome. Please open an issue first to discuss proposed changes.

---

Built with frustration over manual file management and a desire for better automation.