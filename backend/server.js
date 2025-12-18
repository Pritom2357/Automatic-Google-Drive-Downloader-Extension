import express from 'express';
import cors from 'cors';
import { spawn } from 'child_process';
import axios from 'axios';
import path from 'path';
import { fileURLToPath } from 'url';
import fs from 'fs'

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = 3001;

app.use(cors());
app.use(express.json());

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', message: 'Drive Sync API is running' });
});

// Verify Google token
app.post('/api/verify-token', async (req, res) => {
  try {
    const { accessToken } = req.body;
    
    // Verify token with Google
    const response = await axios.get(
      `https://www.googleapis.com/oauth2/v1/tokeninfo?access_token=${accessToken}`
    );
    
    res.json({
      valid: true,
      email: response.data.email,
      expiresIn: response.data.expires_in
    });
  } catch (error) {
    res.status(401).json({
      valid: false,
      error: error.message
    });
  }
});

// Get Drive folder structure
app.post('/api/drive/scan', async (req, res) => {
  try {
    const { folderId, accessToken } = req.body;
    
    if (!folderId || !accessToken) {
      return res.status(400).json({ error: 'Missing folderId or accessToken' });
    }
    
    const files = await scanDriveFolder(folderId, accessToken);
    
    res.json({
      success: true,
      totalFiles: files.length,
      files: files
    });
  } catch (error) {
    console.error('Scan error:', error);
    res.status(500).json({ error: error.message });
  }
});

// Check delta between Drive and local folder
app.post('/api/sync/check-delta', async (req, res) => {
  try {
    const { driveFiles, localPath } = req.body;
    
    if (!driveFiles || !localPath) {
      return res.status(400).json({ error: 'Missing driveFiles or localPath' });
    }
    
    console.log(`Checking delta for ${driveFiles.length} Drive files against local path: ${localPath}`);
    
    // Check if local path exists
    if (!fs.existsSync(localPath)) {
      console.log('Local path does not exist, creating it...');
      fs.mkdirSync(localPath, { recursive: true });
    }
    
    const missing = [];
    const existing = [];
    const localFiles = [];
    
    // Scan local directory to get all files
    function scanLocalDirectory(dir, baseDir) {
      const entries = fs.readdirSync(dir, { withFileTypes: true });
      
      for (const entry of entries) {
        const fullPath = path.join(dir, entry.name);
        const relativePath = path.relative(baseDir, fullPath);
        
        if (entry.isDirectory()) {
          scanLocalDirectory(fullPath, baseDir);
        } else {
          const stats = fs.statSync(fullPath);
          localFiles.push({
            path: relativePath.replace(/\\/g, '/'),
            size: stats.size,
            modified: stats.mtime.toISOString()
          });
        }
      }
    }
    
    // Scan local directory
    if (fs.existsSync(localPath)) {
      scanLocalDirectory(localPath, localPath);
    }
    
    console.log(`Found ${localFiles.length} files in local directory`);
    
    // Create a map of local files for quick lookup
    const localFileMap = new Map(localFiles.map(f => [f.path, f]));
    
    // Check which Drive files are missing locally
    for (const file of driveFiles) {
      const fullPath = path.join(localPath, file.path);
      if (!fs.existsSync(fullPath)) {
        missing.push(file);
      } else {
        existing.push(file);
      }
    }
    
    // Find files that exist locally but not in Drive (deleted from Drive)
    const driveFileMap = new Map(driveFiles.map(f => [f.path, f]));
    const deletedFromDrive = localFiles.filter(localFile => !driveFileMap.has(localFile.path));
    
    console.log(`Delta results: ${missing.length} missing, ${existing.length} existing, ${deletedFromDrive.length} deleted from Drive`);
    
    res.json({
      success: true,
      missing: missing,
      existing: existing,
      deletedFromDrive: deletedFromDrive,
      localFiles: localFiles,
      total: driveFiles.length
    });
  } catch (error) {
    console.error('Delta check error:', error);
    res.status(500).json({ error: error.message });
  }
});

// Sync files to local directory
app.post('/api/sync/execute', async (req, res) => {
  try {
    const { files, localPath, accessToken } = req.body;
    
    console.log('=== SYNC EXECUTE REQUEST ===');
    console.log('Number of files:', files?.length);
    console.log('Local path:', localPath);
    console.log('Has access token:', !!accessToken);
    
    if (!files || !localPath || !accessToken) {
      return res.status(400).json({ error: 'Missing required parameters' });
    }
    
    console.log('Calling Python script...');
    // Calling python script in here
    const result = await executePythonSync(files, localPath, accessToken);
    
    console.log('Python script result:', result);
    console.log('New files:', result.newFiles?.length);
    console.log('Updated files:', result.updatedFiles?.length);
    console.log('Errors:', result.errors?.length);
    
    res.json({
      success: true,
      result: result
    });
  } catch (error) {
    console.error('Sync error:', error);
    res.status(500).json({ error: error.message });
  }
});

// Get sync logs
app.get('/api/sync/logs', (req, res) => {
  const pythonScript = path.join(__dirname, 'python', 'get_logs.py');
  
  const python = spawn('python', [pythonScript]); // calling python scripts in here.
  let logs = '';
  
  python.stdout.on('data', (data) => {
    logs += data.toString();
  });
  
  python.on('close', (code) => {
    if (code === 0) {
      res.json({ logs: logs });
    } else {
      res.status(500).json({ error: 'Failed to retrieve logs' });
    }
  });
});

// Get sync progress
app.get('/api/sync/progress', (req, res) => {
  const progressFile = path.join(__dirname, 'python', 'sync_progress.json');
  
  if (fs.existsSync(progressFile)) {
    try {
      const progressData = JSON.parse(fs.readFileSync(progressFile, 'utf8'));
      res.json(progressData);
    } catch (error) {
      res.json({ currentFile: null, currentIndex: 0, totalFiles: 0, fileProgress: 0 });
    }
  } else {
    res.json({ currentFile: null, currentIndex: 0, totalFiles: 0, fileProgress: 0 });
  }
});

// List local files
app.post('/api/files/local', (req, res) => {
  try {
    const { localPath } = req.body;
    
    if (!localPath || !fs.existsSync(localPath)) {
      return res.json({ files: [] });
    }
    
    const files = [];
    
    function scanDirectory(dirPath, relativePath = '') {
      const entries = fs.readdirSync(dirPath, { withFileTypes: true });
      
      for (const entry of entries) {
        const fullPath = path.join(dirPath, entry.name);
        const relPath = relativePath ? `${relativePath}/${entry.name}` : entry.name;
        
        if (entry.isDirectory()) {
          scanDirectory(fullPath, relPath);
        } else {
          const stats = fs.statSync(fullPath);
          files.push({
            path: relPath,
            size: stats.size,
            modified: stats.mtime.toISOString()
          });
        }
      }
    }
    
    scanDirectory(localPath);
    res.json({ success: true, files });
  } catch (error) {
    console.error('List files error:', error);
    res.status(500).json({ error: error.message });
  }
});

// Delete local files
app.post('/api/files/delete', (req, res) => {
  try {
    const { localPath, files } = req.body;
    
    if (!localPath || !files || !Array.isArray(files)) {
      return res.status(400).json({ error: 'Missing localPath or files' });
    }
    
    let deleted = 0;
    const errors = [];
    
    for (const relativePath of files) {
      const fullPath = path.join(localPath, relativePath);
      
      try {
        if (fs.existsSync(fullPath)) {
          fs.unlinkSync(fullPath);
          deleted++;
          console.log(`Deleted file: ${relativePath}`);
        }
      } catch (err) {
        errors.push({ file: relativePath, error: err.message });
      }
    }
    
    // Update Python state file to remove deleted files
    try {
      const stateFile = path.join(__dirname, 'python', 'sync_state.json');
      if (fs.existsSync(stateFile)) {
        const stateData = JSON.parse(fs.readFileSync(stateFile, 'utf-8'));
        
        // Remove deleted files from state
        for (const fileId in stateData.files) {
          const fileInfo = stateData.files[fileId];
          if (files.includes(fileInfo.path)) {
            delete stateData.files[fileId];
            console.log(`Removed from state: ${fileInfo.path}`);
          }
        }
        
        fs.writeFileSync(stateFile, JSON.stringify(stateData, null, 2));
        console.log(`Updated sync state after deleting ${deleted} files`);
      }
    } catch (stateErr) {
      console.error('Error updating state file:', stateErr);
      // Don't fail the request if state update fails
    }
    
    res.json({ success: true, deleted, errors });
  } catch (error) {
    console.error('Delete files error:', error);
    res.status(500).json({ error: error.message });
  }
});

// Control download (pause/skip)
app.post('/api/sync/control', (req, res) => {
  try {
    const { action } = req.body; // 'pause', 'resume', 'skip'
    
    const controlFile = path.join(__dirname, 'python', 'sync_control.json');
    
    const controlData = {
      action,
      timestamp: new Date().toISOString()
    };
    
    fs.writeFileSync(controlFile, JSON.stringify(controlData));
    
    res.json({ success: true, action });
  } catch (error) {
    console.error('Control error:', error);
    res.status(500).json({ error: error.message });
  }
});

// Get download control status
app.get('/api/sync/control-status', (req, res) => {
  try {
    const controlFile = path.join(__dirname, 'python', 'sync_control.json');
    
    if (fs.existsSync(controlFile)) {
      const data = JSON.parse(fs.readFileSync(controlFile, 'utf-8'));
      res.json(data);
    } else {
      res.json({ action: 'none' });
    }
  } catch (error) {
    res.json({ action: 'none' });
  }
});

// Helper: Recursively scan Drive folder
async function scanDriveFolder(folderId, accessToken, path = '') {
  const files = [];
  let pageToken = null;
  
  do {
    const url = new URL('https://www.googleapis.com/drive/v3/files');
    url.searchParams.append('q', `'${folderId}' in parents and trashed=false`);
    url.searchParams.append('pageSize', '1000');
    url.searchParams.append('fields', 'nextPageToken,files(id,name,mimeType,modifiedTime,size)');
    if (pageToken) url.searchParams.append('pageToken', pageToken);
    
    const response = await axios.get(url.toString(), {
      headers: { 'Authorization': `Bearer ${accessToken}` }
    });
    
    const data = response.data;
    
    for (const file of data.files) {
      const filePath = path ? `${path}/${file.name}` : file.name;
      
      // Skip folders - recursively scan them
      if (file.mimeType === 'application/vnd.google-apps.folder') {
        console.log(`Scanning subfolder: ${filePath}`);
        const subFiles = await scanDriveFolder(file.id, accessToken, filePath);
        files.push(...subFiles);
      } 
      // Skip Google Workspace files (Docs, Sheets, Slides, etc.)
      else if (file.mimeType.startsWith('application/vnd.google-apps.')) {
        console.log(`Skipping Google Workspace file: ${filePath} (${file.mimeType})`);
        // These need export API, not download API - skip for now
      }
      // Skip shortcuts
      else if (file.mimeType === 'application/vnd.google-apps.shortcut') {
        console.log(`Skipping shortcut: ${filePath}`);
      }
      // Only include downloadable files
      else {
        files.push({
          id: file.id,
          name: file.name,
          path: filePath,
          mimeType: file.mimeType,
          modifiedTime: file.modifiedTime,
          size: parseInt(file.size || 0)
        });
      }
    }
    
    pageToken = data.nextPageToken;
  } while (pageToken);
  
  return files;
}

// Helper: Execute Python sync script
function executePythonSync(files, localPath, accessToken) {
  return new Promise((resolve, reject) => {
    const pythonScript = path.join(__dirname, 'python', 'drive_sync.py');
    
    console.log('Python script path:', pythonScript);
    console.log('Spawning Python process...');
    
    const python = spawn('python', [
      pythonScript,
      JSON.stringify({ files, localPath, accessToken })
    ]);
    
    let result = '';
    let error = '';
    
    python.stdout.on('data', (data) => {
      const output = data.toString();
      console.log('Python stdout:', output);
      result += output;
    });
    
    python.stderr.on('data', (data) => {
      const errOutput = data.toString();
      console.error('Python stderr:', errOutput);
      error += errOutput;
    });
    
    python.on('close', (code) => {
      console.log('Python process closed with code:', code);
      if (code === 0) {
        try {
          const parsed = JSON.parse(result);
          console.log('Parsed Python result:', parsed);
          resolve(parsed);
        } catch (e) {
          console.error('Failed to parse Python response:', e);
          console.error('Raw result:', result);
          reject(new Error('Invalid Python response'));
        }
      } else {
        console.error('Python script failed with code:', code);
        console.error('Error output:', error);
        reject(new Error(error || 'Python script failed'));
      }
    });
  });
}

app.listen(PORT, () => {
  console.log(`🚀 Drive Sync API running on http://localhost:${PORT}`);
});