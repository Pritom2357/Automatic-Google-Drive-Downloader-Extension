import { useState, useEffect } from 'react'
import axios from 'axios'
import './App.css'

const API_BASE_URL = 'http://localhost:3001/api'
const GOOGLE_CLIENT_ID = 'YOUR_GOOGLE_CLIENT_ID.apps.googleusercontent.com'
const SCOPES = 'https://www.googleapis.com/auth/drive.readonly'

function App() {
  const [accessToken, setAccessToken] = useState(null)
  const [isAuthenticated, setIsAuthenticated] = useState(false)
  const [driveUrl, setDriveUrl] = useState('')
  const [localPath, setLocalPath] = useState('')
  const [scanning, setScanning] = useState(false)
  const [syncing, setSyncing] = useState(false)
  const [files, setFiles] = useState([])
  const [syncResult, setSyncResult] = useState(null)
  const [logs, setLogs] = useState([])

  // Load saved configuration
  useEffect(() => {
    const savedConfig = localStorage.getItem('syncConfig')
    if (savedConfig) {
      const config = JSON.parse(savedConfig)
      setDriveUrl(config.driveUrl || '')
      setLocalPath(config.localPath || '')
    }
  }, [])

  // Save config on change
  useEffect(() => {
    if (driveUrl || localPath) {
      localStorage.setItem('syncConfig', JSON.stringify({ driveUrl, localPath }))
    }
  }, [driveUrl, localPath])

  // Initialize Google Sign-In
  useEffect(() => {
    const script = document.createElement('script')
    script.src = 'https://accounts.google.com/gsi/client'
    script.async = true
    script.defer = true
    document.body.appendChild(script)

    return () => {
      document.body.removeChild(script)
    }
  }, [])

  const handleGoogleAuth = () => {
    const client = window.google.accounts.oauth2.initTokenClient({
      client_id: GOOGLE_CLIENT_ID,
      scope: SCOPES,
      callback: async (response) => {
        if (response.access_token) {
          setAccessToken(response.access_token)
          
          // Verify token with backend
          try {
            const verifyResponse = await axios.post(`${API_BASE_URL}/verify-token`, {
              accessToken: response.access_token
            })
            
            if (verifyResponse.data.valid) {
              setIsAuthenticated(true)
              addLog(`✅ Authenticated as ${verifyResponse.data.email}`, 'success')
            }
          } catch (error) {
            addLog(`❌ Authentication failed: ${error.message}`, 'error')
          }
        }
      },
    })

    client.requestAccessToken()
  }

  const extractFolderId = (url) => {
    const match = url.match(/folders\/([a-zA-Z0-9_-]+)/)
    return match ? match[1] : url
  }

  const handleScan = async () => {
    if (!driveUrl) {
      alert('Please enter Drive URL')
      return
    }

    setScanning(true)
    addLog('🔍 Scanning Drive folder...', 'info')

    try {
      const folderId = extractFolderId(driveUrl)
      const response = await axios.post(`${API_BASE_URL}/drive/scan`, {
        folderId,
        accessToken
      })

      setFiles(response.data.files)
      addLog(`✅ Found ${response.data.totalFiles} files`, 'success')
    } catch (error) {
      addLog(`❌ Scan failed: ${error.message}`, 'error')
    } finally {
      setScanning(false)
    }
  }

  const handleSync = async () => {
    if (!localPath) {
      alert('Please enter local path')
      return
    }

    if (files.length === 0) {
      alert('Please scan Drive folder first')
      return
    }

    setSyncing(true)
    setSyncResult(null)
    addLog(`🔄 Starting sync to ${localPath}...`, 'info')

    try {
      const response = await axios.post(`${API_BASE_URL}/sync/execute`, {
        files,
        localPath,
        accessToken
      })

      setSyncResult(response.data.result)
      
      const { newFiles, updatedFiles, skippedFiles, errors } = response.data.result
      
      addLog(`✅ Sync complete!`, 'success')
      addLog(`📥 New: ${newFiles.length} | 🔄 Updated: ${updatedFiles.length} | ⏭️ Skipped: ${skippedFiles.length}`, 'info')
      
      if (errors.length > 0) {
        addLog(`❌ Errors: ${errors.length}`, 'error')
      }
    } catch (error) {
      addLog(`❌ Sync failed: ${error.message}`, 'error')
    } finally {
      setSyncing(false)
    }
  }

  const addLog = (message, type = 'info') => {
    const timestamp = new Date().toLocaleTimeString()
    setLogs(prev => [{ timestamp, message, type }, ...prev].slice(0, 100))
  }

  return (
    <div className="app">
      <header className="header">
        <h1>📥 Google Drive Auto Downloader</h1>
        <p>Sync your Drive folders to local directory</p>
      </header>

      <div className="container">
        {/* Authentication Section */}
        <div className="card">
          <h2>🔐 Authentication</h2>
          {!isAuthenticated ? (
            <button onClick={handleGoogleAuth} className="btn btn-primary">
              Sign in with Google
            </button>
          ) : (
            <div className="status-badge success">✅ Authenticated</div>
          )}
        </div>

        {/* Configuration Section */}
        {isAuthenticated && (
          <>
            <div className="card">
              <h2>⚙️ Configuration</h2>
              <div className="form-group">
                <label>Google Drive Folder URL</label>
                <input
                  type="text"
                  value={driveUrl}
                  onChange={(e) => setDriveUrl(e.target.value)}
                  placeholder="https://drive.google.com/drive/folders/..."
                  className="input"
                />
              </div>
              <div className="form-group">
                <label>Local Folder Path</label>
                <input
                  type="text"
                  value={localPath}
                  onChange={(e) => setLocalPath(e.target.value)}
                  placeholder="D:/mewmew/lectures"
                  className="input"
                />
              </div>
            </div>

            {/* Action Buttons */}
            <div className="card">
              <h2>🎯 Actions</h2>
              <div className="button-group">
                <button
                  onClick={handleScan}
                  disabled={scanning || !driveUrl}
                  className="btn btn-secondary"
                >
                  {scanning ? '🔍 Scanning...' : '🔍 Scan Drive Folder'}
                </button>
                <button
                  onClick={handleSync}
                  disabled={syncing || files.length === 0 || !localPath}
                  className="btn btn-success"
                >
                  {syncing ? '🔄 Syncing...' : '🔄 Check & Download'}
                </button>
              </div>
              
              {files.length > 0 && (
                <div className="info-box">
                  📊 Ready to sync <strong>{files.length}</strong> files
                </div>
              )}
            </div>

            {/* Sync Results */}
            {syncResult && (
              <div className="card">
                <h2>📊 Sync Results</h2>
                <div className="results-grid">
                  <div className="result-item new">
                    <span className="result-label">📥 New Files</span>
                    <span className="result-value">{syncResult.newFiles.length}</span>
                  </div>
                  <div className="result-item updated">
                    <span className="result-label">🔄 Updated</span>
                    <span className="result-value">{syncResult.updatedFiles.length}</span>
                  </div>
                  <div className="result-item skipped">
                    <span className="result-label">⏭️ Skipped</span>
                    <span className="result-value">{syncResult.skippedFiles.length}</span>
                  </div>
                  {syncResult.errors.length > 0 && (
                    <div className="result-item error">
                      <span className="result-label">❌ Errors</span>
                      <span className="result-value">{syncResult.errors.length}</span>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Activity Logs */}
            <div className="card">
              <h2>📋 Activity Log</h2>
              <div className="logs">
                {logs.length === 0 ? (
                  <p className="no-logs">No activity yet</p>
                ) : (
                  logs.map((log, index) => (
                    <div key={index} className={`log-entry log-${log.type}`}>
                      <span className="log-time">[{log.timestamp}]</span>
                      <span className="log-message">{log.message}</span>
                    </div>
                  ))
                )}
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  )
}

export default App
