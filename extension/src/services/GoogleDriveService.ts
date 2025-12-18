import axios from 'axios'

const BACKEND_URL = 'http://localhost:3001'

interface DriveFile {
  id: string
  name: string
  path: string
  mimeType: string
  parents?: string[]
}

interface LocalFile {
  path: string
  size: number
  modified: string
}

interface SyncDelta {
  missing: DriveFile[]
  existing?: DriveFile[]
  deletedFromDrive?: LocalFile[]
  localFiles?: LocalFile[]
  total: number
}

export class GoogleDriveService {
  private accessToken: string | null = null

  async checkAuthentication(): Promise<boolean> {
    try {
      const token = await this.getStoredToken()
      if (!token) return false

      // Verify token is still valid
      const response = await axios.post(`${BACKEND_URL}/api/verify-token`, {
        accessToken: token
      })

      return response.data.valid
    } catch (error) {
      return false
    }
  }

  async authenticate(): Promise<string> {
    return new Promise((resolve, reject) => {
      console.log('Starting authentication...')
      console.log('Chrome identity available:', !!chrome.identity)
      
      chrome.identity.getAuthToken({ interactive: true }, async (token) => {
        console.log('getAuthToken callback invoked')
        console.log('Token received:', token ? 'Yes' : 'No')
        console.log('Last error:', chrome.runtime.lastError)
        
        if (chrome.runtime.lastError) {
          const errorMsg = chrome.runtime.lastError.message || 'Unknown error'
          console.error('Chrome identity error:', errorMsg)
          reject(new Error(errorMsg))
          return
        }

        if (!token) {
          console.error('No token received from Chrome identity')
          reject(new Error('No token received'))
          return
        }

        this.accessToken = token
        await this.storeToken(token)

        // Verify token with backend
        try {
          console.log('Verifying token with backend...')
          await axios.post(`${BACKEND_URL}/api/verify-token`, {
            accessToken: token
          })
          console.log('Token verification successful')
          resolve(token)
        } catch (error: any) {
          console.error('Token verification failed:', error)
          reject(new Error('Token verification failed: ' + (error.response?.data?.error || error.message)))
        }
      })
    })
  }

  private async storeToken(token: string): Promise<void> {
    return new Promise((resolve) => {
      chrome.storage.local.set({ accessToken: token }, () => {
        resolve()
      })
    })
  }

  private async getStoredToken(): Promise<string | null> {
    return new Promise((resolve) => {
      chrome.storage.local.get(['accessToken'], (result) => {
        resolve(result.accessToken || null)
      })
    })
  }

  async listFiles(folderId: string): Promise<DriveFile[]> {
    if (!this.accessToken) {
      this.accessToken = await this.getStoredToken()
      if (!this.accessToken) {
        throw new Error('Not authenticated')
      }
    }

    try {
      const response = await axios.post(`${BACKEND_URL}/api/drive/scan`, {
        folderId,
        accessToken: this.accessToken
      })

      return response.data.files
    } catch (error: any) {
      if (error.response?.status === 401) {
        // Token expired, re-authenticate
        await this.authenticate()
        return this.listFiles(folderId)
      }
      throw new Error(error.response?.data?.error || 'Failed to list files')
    }
  }

  async checkDelta(folderId: string, localPath: string): Promise<SyncDelta> {
    if (!this.accessToken) {
      this.accessToken = await this.getStoredToken()
      if (!this.accessToken) {
        throw new Error('Not authenticated')
      }
    }

    try {
      console.log('Fetching files from Drive...')
      // Get files from Drive
      const driveFiles = await this.listFiles(folderId)
      console.log(`Received ${driveFiles.length} files from Drive`)

      console.log('Sending to backend to compare with local files...')
      // Send to backend to compare with local files
      const response = await axios.post(`${BACKEND_URL}/api/sync/check-delta`, {
        driveFiles,
        localPath,
        accessToken: this.accessToken
      })

      console.log('Delta response:', response.data)
      
      return {
        missing: response.data.missing || [],
        existing: response.data.existing || [],
        deletedFromDrive: response.data.deletedFromDrive || [],
        localFiles: response.data.localFiles || [],
        total: driveFiles.length
      }
    } catch (error: any) {
      console.error('Check delta error:', error)
      throw new Error(error.response?.data?.error || error.message || 'Failed to check delta')
    }
  }

  async downloadFiles(
    delta: SyncDelta, 
    localPath: string, 
    onProgress?: (progress: { currentFile: string | null, currentIndex: number, totalFiles: number, fileProgress: number }) => void
  ): Promise<void> {
    if (!this.accessToken) {
      this.accessToken = await this.getStoredToken()
      if (!this.accessToken) {
        throw new Error('Not authenticated')
      }
    }

    try {
      // Start download request (non-blocking)
      const downloadPromise = axios.post(`${BACKEND_URL}/api/sync/execute`, {
        files: delta.missing,
        localPath,
        accessToken: this.accessToken
      })

      // Poll for progress if callback provided
      if (onProgress) {
        let isDownloading = true
        let lastProgressTime = Date.now()
        
        const pollProgress = async () => {
          if (!isDownloading) return
          
          try {
            const progressResponse = await axios.get(`${BACKEND_URL}/api/sync/progress`, {
              timeout: 3000 // 3 second timeout
            })
            const progressData = progressResponse.data
            
            // Update last progress time if we got valid data
            if (progressData.currentFile || progressData.currentIndex > 0) {
              lastProgressTime = Date.now()
            }
            
            onProgress(progressData)
            
            const timeSinceLastProgress = Date.now() - lastProgressTime
            if (timeSinceLastProgress < 10000) { // Keep polling for 10 seconds after last progress
              setTimeout(pollProgress, 500) // Poll every 500ms
            } else {
              console.log('Progress polling stopped - no activity for 10 seconds')
            }
          } catch (error) {
            console.error('Failed to fetch progress:', error)
            if (isDownloading) {
              setTimeout(pollProgress, 1000) 
            }
          }
        }
        
        // Start polling
        pollProgress()
        
        // Wait for download to complete
        const response = await downloadPromise
        isDownloading = false 
        
        // Final progress update
        onProgress({ currentFile: null, currentIndex: delta.missing.length, totalFiles: delta.missing.length, fileProgress: 100 })
        
        if (!response.data.success) {
          throw new Error('Download failed')
        }
      } else {
        // No progress callback, just wait for download
        const response = await downloadPromise
        if (!response.data.success) {
          throw new Error('Download failed')
        }
      }
    } catch (error: any) {
      throw new Error(error.response?.data?.error || 'Failed to download files')
    }
  }

  async revokeAuthentication(): Promise<void> {
    if (!this.accessToken) return

    try {
      chrome.identity.removeCachedAuthToken({ token: this.accessToken }, () => {
        this.accessToken = null
        chrome.storage.local.remove('accessToken')
      })
    } catch (error) {
      console.error('Failed to revoke token:', error)
    }
  }
}
