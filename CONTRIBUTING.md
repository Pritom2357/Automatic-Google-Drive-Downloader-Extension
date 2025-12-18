# Contributing to Google Drive Auto Downloader

Thank you for considering contributing to this project. Whether you're fixing bugs, adding features, or improving documentation, your help is appreciated.

---

## Table of Contents

- [Getting Started](#getting-started)
- [Development Setup](#development-setup)
- [Project Structure](#project-structure)
- [Making Changes](#making-changes)
- [Coding Standards](#coding-standards)
- [Testing](#testing)
- [Submitting Changes](#submitting-changes)
- [Reporting Issues](#reporting-issues)
- [Feature Requests](#feature-requests)

---

## Getting Started

### Prerequisites

Before you begin, ensure you have:

- **Node.js** v16 or higher
- **Python** 3.7 or higher
- **Git** installed
- **Google Cloud Project** with Drive API enabled (for testing)
- Basic knowledge of:
  - React and TypeScript (for extension UI)
  - Node.js and Express (for backend)
  - Python (for file operations)

### First Steps

1. **Fork the repository** on GitHub
2. **Clone your fork** locally:
   ```bash
   git clone https://github.com/YOUR_USERNAME/google_drive_auto_downloader.git
   cd google_drive_auto_downloader
   ```
3. **Create a branch** for your changes:
   ```bash
   git checkout -b feature/your-feature-name
   ```

---

## Development Setup

### 1. Backend Setup

```bash
cd backend
npm install
cd python
pip install -r requirements.txt
cd ..
```

### 2. Extension Setup

```bash
cd extension
npm install
```

### 3. Configure OAuth Credentials

Follow the instructions in [EXTENSION_SETUP.md](EXTENSION_SETUP.md) to:
- Create a Google Cloud project
- Enable Google Drive API
- Generate OAuth2 Client ID
- Add Client ID to `extension/manifest.json`

### 4. Build the Extension

```bash
cd extension
npm run build
```

### 5. Load Extension in Chrome

1. Open `chrome://extensions/`
2. Enable "Developer mode"
3. Click "Load unpacked"
4. Select the `extension/dist` folder

### 6. Start the Backend

```bash
cd backend
npm run dev
```

Server starts on `http://localhost:3001`

---

## Project Structure

```
google_drive_auto_downloader/
├── extension/          # Chrome Extension (React + TypeScript)
│   ├── src/
│   │   ├── App.tsx                # Main popup UI
│   │   ├── details.tsx            # File management page
│   │   ├── components/ui/         # Reusable components
│   │   └── services/              # API service layer
│   └── manifest.json              # Extension configuration
│
├── backend/            # Node.js + Express API
│   ├── server.js                  # REST API endpoints
│   └── python/
│       ├── drive_sync.py          # Download script
│       └── requirements.txt       # Python dependencies
│
└── docs/               # Documentation
```

---

## Making Changes

### What to Work On

**Good first contributions:**
- Documentation improvements
- Bug fixes
- UI/UX enhancements
- Error handling improvements
- Test coverage

**Requires discussion first:**
- New features
- Architecture changes
- Breaking changes
- Major refactors

### Before Starting

1. **Check existing issues** to avoid duplicate work
2. **Open an issue** to discuss your idea (for features)
3. **Ask questions** if anything is unclear

### Development Workflow

1. **Make your changes** in your feature branch
2. **Test thoroughly** (see Testing section)
3. **Update documentation** if needed
4. **Commit with clear messages** (see Commit Guidelines)
5. **Push to your fork**
6. **Open a Pull Request**

---

## Coding Standards

### TypeScript/JavaScript (Extension)

**Code Style:**
- Use TypeScript for new code
- Follow existing patterns in the codebase
- Use functional components with hooks (React)
- Prefer `const` over `let`, avoid `var`
- Use meaningful variable names

**Example:**
```typescript
// Good
const handleDownload = async () => {
  const selectedFiles = getSelectedFiles()
  if (selectedFiles.length === 0) {
    setMessage({ type: 'error', text: 'No files selected' })
    return
  }
  // ... rest of logic
}

// Avoid
async function d() {
  let f = get()
  if (!f.length) alert('error')
  // ... messy logic
}
```

**React Components:**
- Keep components focused and single-purpose
- Extract reusable logic into custom hooks
- Use proper TypeScript interfaces for props
- Handle loading and error states

### Node.js (Backend)

**Code Style:**
- Use ES6+ features (async/await, arrow functions)
- Handle errors properly (try-catch)
- Validate inputs
- Use meaningful endpoint names

**Example:**
```javascript
// Good
app.post('/api/sync/execute', async (req, res) => {
  try {
    const { files, localPath, accessToken } = req.body
    
    if (!files || !localPath || !accessToken) {
      return res.status(400).json({ error: 'Missing required fields' })
    }
    
    const result = await executePythonSync(files, localPath, accessToken)
    res.json({ success: true, result })
  } catch (error) {
    console.error('Sync execution error:', error)
    res.status(500).json({ error: error.message })
  }
})
```

### Python (File Operations)

**Code Style:**
- Follow PEP 8 style guide
- Use descriptive function names
- Add docstrings for functions
- Handle exceptions properly
- Log important operations

**Example:**
```python
def download_file(file_id, access_token, destination, file_name):
    """
    Download file from Google Drive with progress tracking.
    
    Args:
        file_id: Google Drive file ID
        access_token: OAuth2 access token
        destination: Local file path
        file_name: Name of the file
    
    Returns:
        Number of bytes downloaded
    """
    try:
        url = f'https://www.googleapis.com/drive/v3/files/{file_id}?alt=media'
        headers = {'Authorization': f'Bearer {access_token}'}
        
        # ... download logic
        
    except Exception as e:
        log_message(f"❌ Error downloading {file_name}: {str(e)}")
        raise
```

### General Principles

- **DRY (Don't Repeat Yourself)**: Extract common logic
- **KISS (Keep It Simple)**: Avoid over-engineering
- **Error Handling**: Always handle edge cases
- **Comments**: Explain why, not what
- **Naming**: Be descriptive and consistent

---

## Testing

### Manual Testing

Before submitting, test these scenarios:

**Authentication:**
- [ ] Sign in with Google works
- [ ] Token persists across popup closes
- [ ] Re-authentication works after token expiry

**Delta Check:**
- [ ] Correctly identifies new files
- [ ] Handles nested folders
- [ ] Filters blacklisted files
- [ ] Shows accurate counts

**Downloads:**
- [ ] Files download to correct paths
- [ ] Folder structure is preserved
- [ ] Progress updates work
- [ ] Pause/resume functions correctly
- [ ] Skip works as expected

**File Management:**
- [ ] Details page opens correctly
- [ ] Local files list is accurate
- [ ] File deletion works
- [ ] Blacklist add/remove works

**Edge Cases:**
- [ ] Empty folders
- [ ] Special characters in filenames
- [ ] Large files (>100MB)
- [ ] Network interruptions
- [ ] Invalid paths


---

## Submitting Changes

### Commit Guidelines

**Format:**
```
<type>: <short description>

<optional longer description>

<optional footer>
```

**Types:**
- `feat`: New feature
- `fix`: Bug fix
- `docs`: Documentation changes
- `style`: Code formatting (no logic change)
- `refactor`: Code restructuring (no behavior change)
- `test`: Adding or updating tests
- `chore`: Maintenance tasks

**Examples:**
```
feat: add pause/resume controls to downloads

Added pause and resume buttons to the download progress UI.
Downloads can now be paused mid-transfer and resumed later.
Control signals are sent via sync_control.json.

Closes #42
```

```
fix: handle special characters in file paths

Fixed issue where files with special characters (e.g., #, &, %)
would fail to download. Now properly encoding paths before
sending to backend.

Fixes #38
```

```
docs: improve installation instructions

Added troubleshooting section for common OAuth errors.
Clarified steps for adding test users in Google Cloud Console.
```

### Pull Request Process

1. **Update documentation** if you changed behavior
2. **Ensure all tests pass** (manual testing)
3. **Update CHANGELOG.md** if applicable
4. **Push to your fork**
5. **Open a Pull Request** with:
   - Clear title describing the change
   - Description of what changed and why
   - Reference to related issues
   - Screenshots (for UI changes)

**PR Template:**
```markdown
## Description
Brief description of changes

## Type of Change
- [ ] Bug fix
- [ ] New feature
- [ ] Documentation update
- [ ] Refactoring

## Related Issues
Closes #123

## Testing Done
- Tested authentication flow
- Verified delta check with 100+ files
- Tested on Windows 10, Chrome 120

## Screenshots (if applicable)
[Add screenshots here]

## Checklist
- [ ] Code follows project style
- [ ] Documentation updated
- [ ] Tested manually
- [ ] No console errors
```

### Review Process

- Maintainer will review your PR
- May request changes or clarifications
- Address feedback and push updates
- Once approved, your PR will be merged

---

## Reporting Issues

### Before Reporting

1. **Search existing issues** to avoid duplicates
2. **Try the latest version** to see if it's already fixed
3. **Gather information** about your environment

### Creating an Issue

**For Bugs:**
```markdown
**Describe the bug**
Clear description of what went wrong

**To Reproduce**
1. Go to '...'
2. Click on '...'
3. See error

**Expected behavior**
What should have happened

**Screenshots**
If applicable

**Environment:**
- OS: [e.g., Windows 10]
- Browser: [e.g., Chrome 120]
- Extension Version: [e.g., 1.0.0]

**Additional context**
Any other relevant information
```

**For Feature Requests:**
```markdown
**Is your feature request related to a problem?**
Clear description of the problem

**Describe the solution you'd like**
What you want to happen

**Describe alternatives you've considered**
Other solutions you thought about

**Additional context**
Any other relevant information
```

---

## Feature Requests

We welcome feature ideas. When suggesting:

1. **Explain the use case** - why is this useful?
2. **Describe the behavior** - what should it do?
3. **Consider the scope** - does it fit the project goals?
4. **Be open to feedback** - maintainers may suggest alternatives

### Project Goals

This project aims to:
- Simplify Google Drive file syncing
- Maintain folder structure integrity
- Provide selective download control
- Keep it simple and user-friendly

Features that align with these goals are more likely to be accepted.

---

## Code Review Guidelines

When reviewing PRs:

**Look for:**
- Code quality and readability
- Proper error handling
- Edge case handling
- Documentation updates
- No breaking changes (unless intentional)

**Be constructive:**
- Explain why changes are needed
- Suggest improvements
- Appreciate the contribution
- Be respectful and friendly

---

## Development Tips

### Debugging

**Extension:**
- Open Chrome DevTools (F12) in popup
- Check console for errors
- Use `console.log()` liberally
- Inspect network requests

**Backend:**
- Check terminal output
- Use `console.log()` in server.js
- Monitor Python script output
- Check log files in `backend/python/`

**Common Issues:**
- OAuth not configured: Check manifest.json
- Backend not responding: Verify localhost:3001
- Files not downloading: Check Python path and permissions
- CORS errors: Ensure backend is running

### Hot Reloading

**Extension:**
- Changes to code require rebuild: `npm run build`
- Click "Reload" in chrome://extensions/ after build
- Or use `npm run dev` for development mode

**Backend:**
- Using `nodemon` - changes auto-reload
- Just save your file, server restarts

### Useful Commands

```bash
# Build extension
cd extension && npm run build

# Start backend with auto-reload
cd backend && npm run dev

# Check for TypeScript errors
cd extension && npx tsc --noEmit

# Format code (if eslint configured)
cd extension && npm run lint

# View backend logs
cd backend && tail -f python/sync_log.txt
```

---

## Communication

### Questions

- **Issues tab**: For bugs and feature requests
- **Pull Request comments**: For code-related questions
- **README**: Check existing documentation first

### Response Time

- Contributors help when they can
- Be patient, responses may take a few days
- Provide complete information to get faster help

---

## License

By contributing, you agree that your contributions will be licensed under the MIT License.

---

## Thank You

Every contribution, no matter how small, makes a difference. Thank you for helping improve this project.

**Happy coding!**
