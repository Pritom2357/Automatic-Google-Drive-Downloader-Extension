# Advanced Features User Guide

This guide covers three powerful features that give you complete control over your Google Drive sync.

---

## Feature 1: File Management Page

**What it does:** Gives you a complete view of everything—what's synced, what's available, and what you've chosen to ignore.

### Opening the File Management Page

1. Click the extension icon to open the popup
2. Click the **"Details"** button (next to "Check Delta")
3. A new tab opens with three sections

### The Three Sections

**Local Files**
- Shows everything currently in your sync folder
- See file sizes and when they were last modified
- Delete files you no longer need

**Not Downloaded**
- Shows files available in Drive but not on your computer
- Files from your most recent delta check
- Add unwanted files to blacklist from here

**Blacklisted Files**
- Files you've permanently excluded from syncing
- Remove files from blacklist if you change your mind
- Shows when each file was blacklisted

### Managing Your Files

**To delete local files:**
1. Go to the "Local Files" section
2. Check the boxes next to files you want to remove
3. Click "Delete Selected (X)"
4. Confirm the deletion

**Important:** This permanently deletes files from your computer (no recycle bin), but they remain safely in Google Drive.

**To blacklist files:**
1. Go to "Not Downloaded Files" section
2. Select files you never want to download
3. Click "Blacklist Selected (X)"
4. These files won't appear in future delta checks

**To remove from blacklist:**
1. Go to "Blacklisted Files" section
2. Click "Remove" next to any file
3. File will reappear in your next delta check

---

## Feature 2: Download Controls

**What it does:** Lets you pause or skip downloads while they're running.

### Pausing Downloads

**When you need to pause:**
- Video call or online meeting starting
- Need bandwidth for something else
- Computer slowing down
- Want to continue later

**How to pause:**
1. While download is running, look at the progress section
2. Click the "Pause" button
3. Current chunk finishes, then download pauses
4. Extension shows "Paused" status

**How to resume:**
1. Click the "Resume" button
2. Download continues exactly where it left off
3. No data loss or corruption

**Note:** The current chunk (8KB) needs to finish before the pause takes effect, so it might take a second.

### Skipping Files

**When you need to skip:**
- Large file taking too long
- Realized you don't need that specific file
- Want to get to other files first
- Bandwidth needed urgently

**How to skip:**
1. During download, you'll see the current file name
2. Click the "Skip" button
3. Current file stops immediately
4. Next file in queue starts downloading

**Note:** Skipped files aren't marked as downloaded. You can get them later by running delta check again.

---

## Feature 3: Blacklist System

**What it does:** Permanently excludes files from appearing in your delta results.

### Understanding Blacklist

Think of it as a "never show me these" list. Once you blacklist files, they won't clutter your delta results anymore.

**Before blacklisting:**
```
Check Delta → Shows 100 files
```

**After blacklisting 20 files:**
```
Check Delta → Shows 80 files (20 blacklisted)
```

### Why Use Blacklist?

**Common scenarios:**
- Large video recordings you don't need locally
- Temporary or cache files
- Old project files you've moved on from
- Duplicate files in different locations
- System files or configs

**Better than deleting:** Instead of downloading and then deleting, just blacklist so they never download in the first place.

### How Blacklist Works

1. Files you blacklist are stored in your browser
2. Every time you check delta, blacklisted files are filtered out
3. They don't show up in the file tree
4. The delta count shows how many are hidden
5. You can remove files from blacklist anytime

---

## Practical Examples

### Example 1: Managing a Large Drive Folder

**Situation:** Your shared Drive has 500 files, but you only need 50.

**Solution:**
1. Run your first delta check
2. Click "Details" to open file management
3. Go to "Not Downloaded Files"
4. Select the 450 files you don't want (use Ctrl+Click for multiple)
5. Click "Blacklist Selected (450)"
6. Return to the extension
7. Run delta check again
8. Now you see only the 50 files you actually need

### Example 2: Controlling Bandwidth

**Situation:** Large download started, but you have a video call in 2 minutes.

**Solution:**
1. Click "Pause" in the extension
2. Download pauses after current chunk
3. Have your video call
4. Come back later
5. Click "Resume" to continue
6. Download picks up where it stopped

### Example 3: Skipping Large Files

**Situation:** Downloading multiple files, but a 2GB video is slowing everything down.

**Solution:**
1. Notice the large video in progress
2. Click "Skip" to cancel it
3. Extension moves to next file
4. Smaller files download quickly
5. Later, you can either:
   - Blacklist the video if you don't need it
   - Download it separately when you have time

### Example 4: Cleaning Up Old Files

**Situation:** You've been syncing for months, and your local folder is full of old files.

**Solution:**
1. Click "Details" to open file management
2. Go to "Local Files"
3. Sort by date or scan the list
4. Select old files you no longer need
5. Click "Delete Selected"
6. Free up disk space instantly

### Example 5: Undoing a Blacklist Mistake

**Situation:** You accidentally blacklisted a file you actually need.

**Solution:**
1. Click "Details"
2. Go to "Blacklisted Files"
3. Find the file in the list
4. Click "Remove" next to it
5. Return to extension
6. Run delta check
7. File appears in the results again

---

## Tips for Best Results

### Blacklist Strategy

**Start conservative:**
- Download a small batch first to see what you get
- Review the file types and patterns
- Blacklist entire categories if needed

**Be strategic:**
- Blacklist file extensions: `*.tmp`, `*.cache`, `*.bak`
- Blacklist old folders: "2023 Archive", "Old Projects"
- Blacklist large media you don't need locally

**Remember:**
- Blacklist is reversible—remove files anytime
- It's stored locally, not synced to Drive
- Recheck delta after blacklisting to see updated list

### Download Control Strategy

**Pause smartly:**
- Before meetings or calls
- Overnight if you need morning bandwidth
- During peak usage hours
- When system performance matters

**Skip strategically:**
- Skip large files when you're in a hurry
- Get small important files first
- Come back to large files during low-activity times

**Monitor progress:**
- Watch the file counter to see where you are
- Check file names to know what's downloading
- Use percentage to estimate time remaining

### File Management Strategy

**Keep it organized:**
- Open Details page in a pinned tab
- Review periodically (weekly or monthly)
- Delete files you've finished working with
- Keep sync folder lean and relevant

**Regular maintenance:**
- Check "Local Files" monthly
- Remove completed projects
- Update blacklist as needs change
- Verify blacklist hasn't grown too large

---

## Important Things to Know

### About Deleting Files

- **Permanent:** Files are deleted immediately, not sent to recycle bin
- **Local only:** Your Google Drive files are completely safe
- **Reversible:** You can always re-download from Drive
- **No limit:** Delete as many files as you want

### About Pausing

- **Safe:** No risk of file corruption
- **Persistent:** Pause state survives if you close the extension
- **Chunk-based:** Finishes current 8KB chunk before pausing
- **Resumable:** Continue from exact position, even after browser restart

### About Skipping

- **Immediate:** Current file stops right away
- **Clean:** Partial file is deleted automatically
- **No record:** Skipped files aren't marked as downloaded
- **Repeatable:** Can skip as many files as needed

### About Blacklist

- **Browser storage:** Stored in Chrome's local storage
- **Profile-specific:** Different Chrome profiles have different blacklists
- **Not synced:** Doesn't affect your Drive or other devices
- **Persistent:** Survives browser restarts and updates
- **Unlimited:** No limit on blacklist size

---

## Troubleshooting

### Details Button Not Working

**Check these:**
- Extension is properly loaded in Chrome
- No popup blockers preventing new tabs
- Try clicking the extension icon again
- Check Chrome console (F12) for errors

**Alternative:**
- Right-click the extension icon
- Select "Open details page" if available

### Pause/Resume Not Responding

**Check these:**
- Backend server is running on localhost:3001
- Wait a few seconds for current chunk to finish
- Check backend terminal for error messages
- Try clicking Resume if stuck in paused state

**To verify backend:**
- Open browser to `http://localhost:3001/api/health`
- Should see `{"status":"ok"}`
- If not, restart backend with `npm run dev`

### Blacklist Not Filtering

**Check these:**
- After blacklisting, you must run "Check Delta" again
- Filtering happens during delta check, not automatically
- Verify files appear in "Blacklisted Files" section
- Check if you blacklisted by correct file ID

**To verify:**
1. Open Details page
2. Go to "Blacklisted Files"
3. Confirm files are listed there
4. Return and run delta check

### Files Won't Delete

**Check these:**
- Files aren't open in any program
- You have folder write permissions
- Antivirus isn't blocking the operation
- File isn't locked by Windows

**Solutions:**
- Close all programs that might use those files
- Run Chrome as administrator (rarely needed)
- Check file properties to ensure it's not read-only
- Try restarting your computer if files are locked

---

## Quick Reference

**File Management:**
- Open: Click "Details" button
- Delete: Local Files → Select → Delete Selected
- Blacklist: Not Downloaded → Select → Blacklist Selected
- Remove: Blacklisted Files → Remove button

**Download Controls:**
- Pause: Click "Pause" during download
- Resume: Click "Resume" when paused
- Skip: Click "Skip" during download

**Best Practices:**
- Review files before first download
- Blacklist unwanted patterns early
- Use pause for temporary stops
- Use skip for urgent situations
- Delete old files regularly

---

## Summary

These three features work together to give you complete control:

1. **File Management:** See everything, decide what to keep
2. **Download Controls:** Control timing and priority
3. **Blacklist System:** Permanently ignore unwanted files

**Key Benefits:**
- Save bandwidth by controlling downloads
- Save disk space by deleting unneeded files
- Save time by filtering out unwanted files
- Stay organized with regular maintenance

---

**Need More Help?**

- [ADVANCED_FEATURES.md](ADVANCED_FEATURES.md) - Technical details and implementation
- [README.md](README.md) - Main documentation and operation flows
- [EXTENSION_SETUP.md](EXTENSION_SETUP.md) - Initial setup instructions
- [TESTING_GUIDE.md](TESTING_GUIDE.md) - Testing and verification procedures
