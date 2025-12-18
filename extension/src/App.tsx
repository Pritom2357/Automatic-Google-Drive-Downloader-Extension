import React, { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Loader2, FolderSync, CheckCircle, AlertCircle, ChevronRight, ChevronDown, Folder, File } from 'lucide-react'
import { GoogleDriveService } from '@/services/GoogleDriveService'
import { useTheme } from '@/hooks/useTheme'
import { SunIcon, MoonIcon, DownloadIcon, LoginIcon, ListChevronsUpDownIcon } from '@/components/ui/animated-icons'

interface SyncDelta {
  missing: Array<{
    id: string
    name: string
    path: string
    mimeType: string
  }>
  existing?: Array<{
    id: string
    name: string
    path: string
    mimeType: string
  }>
  deletedFromDrive?: Array<{
    path: string
    size: number
    modified: string
  }>
  localFiles?: Array<{
    path: string
    size: number
    modified: string
  }>
  total: number
}

interface FileNode {
  name: string
  path: string
  id?: string
  type: 'file' | 'folder'
  children?: FileNode[]
  selected?: boolean
}

interface DownloadProgress {
  currentFile: string | null
  currentIndex: number
  totalFiles: number
  fileProgress: number
}

const App: React.FC = () => {
  const { theme, toggleTheme } = useTheme()
  const [driveService] = useState(() => new GoogleDriveService())
  const [folderUrl, setFolderUrl] = useState('')
  const [localPath, setLocalPath] = useState('')
  const [folderId, setFolderId] = useState<string | null>(null)
  const [delta, setDelta] = useState<SyncDelta | null>(null)
  const [isAuthenticated, setIsAuthenticated] = useState(false)
  const [isChecking, setIsChecking] = useState(false)
  const [isDownloading, setIsDownloading] = useState(false)
  const [message, setMessage] = useState<{ type: 'success' | 'error' | 'info', text: string } | null>(null)
  const [fileTree, setFileTree] = useState<FileNode | null>(null)
  const [expandedFolders, setExpandedFolders] = useState<Set<string>>(new Set())
  const [showAllFiles, setShowAllFiles] = useState(false)
  const [downloadProgress, setDownloadProgress] = useState<DownloadProgress | null>(null)
  const [isPaused, setIsPaused] = useState(false)

  useEffect(() => {
    // Load saved settings and restore state
    chrome.storage.local.get([
      'folderUrl', 
      'localPath', 
      'delta', 
      'fileTree', 
      'expandedFolders',
      'folderId',
      'isDownloading',
      'downloadProgress'
    ], async (result) => {
      if (result.folderUrl) setFolderUrl(result.folderUrl)
      if (result.localPath) setLocalPath(result.localPath)
      if (result.folderId) setFolderId(result.folderId)
      if (result.delta) {
        setDelta(result.delta)
        if (result.fileTree) setFileTree(result.fileTree)
      }
      if (result.expandedFolders) {
        setExpandedFolders(new Set(result.expandedFolders))
      }
      
      // Check if download was in progress
      if (result.isDownloading) {
        setIsDownloading(true)
        setMessage({ type: 'info', text: 'Resuming download progress...' })
        
        // Check backend for current progress
        try {
          const progressResponse = await fetch('http://localhost:3001/api/sync/progress')
          const progress = await progressResponse.json()
          
          if (progress.currentFile || progress.currentIndex > 0) {
            // Download is still active
            setDownloadProgress(progress)
            resumeProgressPolling(progress.totalFiles)
          } else {
            // Download completed while popup was closed
            setIsDownloading(false)
            setDownloadProgress(null)
            setMessage({ type: 'success', text: 'Download completed!' })
            // Clear stored download state 
            // Hey, you can check the extension storage for the stored data, you know?
            chrome.storage.local.remove(['isDownloading', 'downloadProgress'])
          }
        } catch (error) {
          // Backend not available or download finished
          setIsDownloading(false)
          setDownloadProgress(null)
          chrome.storage.local.remove(['isDownloading', 'downloadProgress'])
        }
      } else if (result.downloadProgress) {
        // Show last known progress
        setDownloadProgress(result.downloadProgress)
      }
    })

    // Check authentication status
    checkAuthStatus()
  }, [])

  // Resume progress polling after popup reopens
  const resumeProgressPolling = (totalFiles: number) => {
    const pollProgress = async () => {
      try {
        const response = await fetch('http://localhost:3001/api/sync/progress')
        const progress = await response.json()
        
        setDownloadProgress(progress)
        chrome.storage.local.set({ downloadProgress: progress })
        
        // Continue polling if download is active
        if (progress.currentFile || progress.currentIndex < totalFiles) {
          setTimeout(pollProgress, 500)
        } else {
          // Download completed
          setIsDownloading(false)
          setDownloadProgress(null)
          setMessage({ type: 'success', text: 'All files downloaded successfully!' })
          chrome.storage.local.remove(['isDownloading', 'downloadProgress', 'delta', 'fileTree'])
        }
      } catch (error) {
        console.error('Failed to fetch progress:', error)
        setTimeout(pollProgress, 1000)
      }
    }
    
    pollProgress()
  }

  const checkAuthStatus = async () => {
    try {
      const isAuth = await driveService.checkAuthentication()
      setIsAuthenticated(isAuth)
    } catch (error) {
      setIsAuthenticated(false)
    }
  }

  const extractFolderId = (url: string): string | null => {
    const match = url.match(/folders\/([^?/]+)/)
    if (match) {
      return match[1]
    }
    return null
  }

  const buildFileTree = (files: SyncDelta['missing']): FileNode => {
    const root: FileNode = { name: 'root', path: '', type: 'folder', children: [] }

    files.forEach(file => {
      const parts = file.path.split('/')
      let current = root

      parts.forEach((part, index) => {
        const isLastPart = index === parts.length - 1
        const existingNode = current.children?.find(child => child.name === part)

        if (existingNode) {
          current = existingNode
        } else {
          const newNode: FileNode = {
            name: part,
            path: parts.slice(0, index + 1).join('/'),
            id: isLastPart ? file.id : undefined,
            type: isLastPart ? 'file' : 'folder',
            selected: true,
            children: isLastPart ? undefined : []
          }
          current.children?.push(newNode)
          current = newNode
        }
      })
    })

    return root
  }

  const toggleFolder = (path: string) => {
    setExpandedFolders(prev => {
      const next = new Set(prev)
      if (next.has(path)) {
        next.delete(path)
      } else {
        next.add(path)
      }
      // Persist expanded folders
      chrome.storage.local.set({ expandedFolders: Array.from(next) })
      return next
    })
  }

  const toggleFileSelection = (path: string) => {
    if (!fileTree) return

    const toggleNode = (node: FileNode): FileNode => {
      if (node.path === path) {
        return { ...node, selected: !node.selected }
      }
      if (node.children) {
        return { ...node, children: node.children.map(toggleNode) }
      }
      return node
    }

    const updatedTree = toggleNode(fileTree)
    setFileTree(updatedTree)
    // Persist file tree selections
    chrome.storage.local.set({ fileTree: updatedTree })
  }

  const getSelectedFiles = (): string[] => {
    if (!fileTree) return []
    const selected: string[] = []

    const traverse = (node: FileNode) => {
      if (node.type === 'file' && node.selected && node.id) {
        selected.push(node.id)
      }
      node.children?.forEach(traverse)
    }

    traverse(fileTree)
    return selected
  }

  const handleAuthenticate = async () => {
    try {
      setMessage({ type: 'info', text: 'Authenticating with Google...' })
      await driveService.authenticate()
      setIsAuthenticated(true)
      setMessage({ type: 'success', text: 'Successfully authenticated!' })
    } catch (error: any) {
      setMessage({ type: 'error', text: `Authentication failed: ${error.message}` })
    }
  }

  const handleCheckDelta = async () => {
    if (!folderUrl || !localPath) {
      setMessage({ type: 'error', text: 'Please provide both folder URL and local path' })
      console.error('Missing folder URL or local path')
      return
    }

    const id = extractFolderId(folderUrl)
    if (!id) {
      setMessage({ type: 'error', text: 'Invalid Google Drive folder URL' })
      console.error('Invalid folder URL:', folderUrl)
      return
    }

    console.log('Starting Check Delta...')
    console.log('Folder ID:', id)
    console.log('Local Path:', localPath)
    
    setFolderId(id)
    setIsChecking(true)
    setMessage({ type: 'info', text: 'Checking for missing files...' })

    try {
      console.log('Calling driveService.checkDelta...')
      const deltaResult = await driveService.checkDelta(id, localPath)
      console.log('Delta result received:', deltaResult)
      
      // Filter out blacklisted files
      const blacklistResult = await chrome.storage.local.get(['blacklist'])
      const blacklist = blacklistResult.blacklist || []
      const blacklistedIds = new Set(blacklist.map((b: any) => b.id))
      console.log('Blacklisted IDs:', Array.from(blacklistedIds))
      
      const filteredMissing = deltaResult.missing.filter((file: any) => !blacklistedIds.has(file.id))
      const filteredDelta = { ...deltaResult, missing: filteredMissing }
      
      console.log('Filtered delta:', filteredDelta)
      console.log(`Missing: ${filteredMissing.length}, Existing: ${deltaResult.existing?.length || 0}, Deleted: ${deltaResult.deletedFromDrive?.length || 0}`)
      
      setDelta(filteredDelta)
      
      // Always save the complete state to storage
      const stateToSave = {
        folderUrl, 
        localPath,
        folderId: id,
        delta: filteredDelta,
        lastChecked: new Date().toISOString(),
        localFiles: deltaResult.localFiles || [],
        existingFiles: deltaResult.existing || [],
        deletedFromDrive: deltaResult.deletedFromDrive || []
      }
      
      console.log('Saving state to storage:', stateToSave)
      await chrome.storage.local.set(stateToSave)
      
      if (filteredDelta.missing.length === 0) {
        const deletedCount = deltaResult.deletedFromDrive?.length || 0
        const localCount = deltaResult.localFiles?.length || 0
        const message = deletedCount > 0 
          ? `All files are up to date! (${localCount} local files, ${deletedCount} deleted from Drive)`
          : `All files are up to date! (${localCount} local files)`
        setMessage({ type: 'success', text: message })
        setFileTree(null)
        await chrome.storage.local.set({ fileTree: null })
      } else {
        const tree = buildFileTree(filteredDelta.missing)
        setFileTree(tree)
        setShowAllFiles(false)
        const blacklistedCount = deltaResult.missing.length - filteredDelta.missing.length
        const deletedCount = deltaResult.deletedFromDrive?.length || 0
        let message = `Found ${filteredDelta.missing.length} file(s) to download`
        if (blacklistedCount > 0) message += ` (${blacklistedCount} blacklisted)`
        if (deletedCount > 0) message += ` | ${deletedCount} deleted from Drive`
        setMessage({ type: 'info', text: message })
        await chrome.storage.local.set({ fileTree: tree })
      }
      
      console.log('Check Delta completed successfully')
    } catch (error: any) {
      console.error('Check Delta error:', error)
      const errorMsg = error.message || error.toString()
      setMessage({ type: 'error', text: `Error: ${errorMsg}` })
      setDelta(null)
      setFileTree(null)
    } finally {
      setIsChecking(false)
    }
  }

  const handleDownload = async () => {
    if (!delta || delta.missing.length === 0) {
      return
    }

    const selectedFileIds = getSelectedFiles()
    const filesToDownload = delta.missing.filter(file => selectedFileIds.includes(file.id))

    if (filesToDownload.length === 0) {
      setMessage({ type: 'error', text: 'No files selected!' })
      return
    }

    setIsDownloading(true)
    const initialProgress = { currentFile: null, currentIndex: 0, totalFiles: filesToDownload.length, fileProgress: 0 }
    setDownloadProgress(initialProgress)
    setMessage({ type: 'info', text: `Starting download of ${filesToDownload.length} file(s)...` })

    // Mark download as active in storage
    chrome.storage.local.set({ 
      isDownloading: true,
      downloadProgress: initialProgress
    })

    try {
      await driveService.downloadFiles(
        { ...delta, missing: filesToDownload }, 
        localPath,
        (progress) => {
          setDownloadProgress(progress)
          // Persist progress to storage
          chrome.storage.local.set({ downloadProgress: progress })
        }
      )
      setMessage({ type: 'success', text: 'All files downloaded successfully!' })
      
      // Clear delta after successful download
      setDelta(null)
      setFileTree(null)
      setDownloadProgress(null)
      
      // Clear stored state
      chrome.storage.local.remove(['delta', 'fileTree', 'isDownloading', 'downloadProgress'])
    } catch (error: any) {
      setMessage({ type: 'error', text: `Download failed: ${error.message}` })
      setDownloadProgress(null)
      chrome.storage.local.remove(['isDownloading', 'downloadProgress'])
    } finally {
      setIsDownloading(false)
    }
  }

  const handlePauseResume = async () => {
    try {
      const action = isPaused ? 'resume' : 'pause'
      const response = await fetch('http://localhost:3001/api/sync/control', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action })
      })

      if (response.ok) {
        setIsPaused(!isPaused)
        setMessage({ type: 'info', text: isPaused ? 'Resumed download' : 'Paused download' })
      }
    } catch (error: any) {
      setMessage({ type: 'error', text: `Failed to ${isPaused ? 'resume' : 'pause'}: ${error.message}` })
    }
  }

  const handleSkip = async () => {
    try {
      const response = await fetch('http://localhost:3001/api/sync/control', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'skip' })
      })

      if (response.ok) {
        setMessage({ type: 'info', text: 'Skipping current file...' })
      }
    } catch (error: any) {
      setMessage({ type: 'error', text: `Failed to skip: ${error.message}` })
    }
  }

  const openDetailsPage = () => {
    chrome.tabs.create({ url: chrome.runtime.getURL('details.html') })
  }

  const FileTreeNode: React.FC<{ node: FileNode, level: number }> = ({ node, level }) => {
    const isExpanded = expandedFolders.has(node.path)
    const hasChildren = node.children && node.children.length > 0

    if (node.type === 'folder' && hasChildren) {
      return (
        <div>
          <div 
            className="flex items-center gap-1 py-1 px-2 hover:bg-muted rounded cursor-pointer"
            style={{ paddingLeft: `${level * 12 + 8}px` }}
            onClick={() => toggleFolder(node.path)}
          >
            {isExpanded ? <ChevronDown className="h-4 w-4" /> : <ChevronRight className="h-4 w-4" />}
            <Folder className="h-4 w-4 text-blue-500" />
            <span className="text-sm">{node.name}</span>
          </div>
          {isExpanded && node.children?.map((child, idx) => (
            <FileTreeNode key={idx} node={child} level={level + 1} />
          ))}
        </div>
      )
    }

    if (node.type === 'file') {
      return (
        <div 
          className="flex items-center gap-1 py-1 px-2 hover:bg-muted rounded"
          style={{ paddingLeft: `${level * 12 + 8}px` }}
        >
          <input
            type="checkbox"
            checked={node.selected}
            onChange={() => toggleFileSelection(node.path)}
            className="h-3.5 w-3.5 cursor-pointer"
          />
          <File className="h-4 w-4 text-gray-500" />
          <span className="text-sm truncate">{node.name}</span>
        </div>
      )
    }

    return null
  }

  return (
    <div className="w-[450px] p-4">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <FolderSync className="h-5 w-5" />
              Drive Auto Downloader
            </div>
            <div className="flex items-center gap-1">
              <Button 
                variant="ghost" 
                size="sm"
                onClick={toggleTheme}
                className="text-xs"
                title={`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`}
              >
                {theme === 'light' ? <MoonIcon size={16} /> : <SunIcon size={16} />}
              </Button>
              <Button 
                variant="ghost" 
                size="sm"
                onClick={() => {
                  chrome.sidePanel.open({}).catch(() => {
                    alert('Side panel requires Chrome 114+. Right-click the extension icon > "Open side panel" to keep it persistent!')
                  })
                }}
                className="text-xs"
                title="Open in persistent side panel"
              >
                <ListChevronsUpDownIcon size={16} />
              </Button>
            </div>
          </CardTitle>
          <CardDescription>
            Sync files from Google Drive to your local machine
            <br />
            <span className="text-xs text-green-600">💡 Progress persists when you switch tabs!</span>
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {!isAuthenticated ? (
            <div className="space-y-4">
              <Alert>
                <AlertCircle className="h-4 w-4" />
                <AlertDescription>
                  You need to authenticate with Google Drive to continue.
                </AlertDescription>
              </Alert>
              <Button onClick={handleAuthenticate} className="w-full">
                <LoginIcon size={20} className="mr-2" />
                Sign in with Google
              </Button>
            </div>
          ) : (
            <>
              <div className="space-y-2">
                <Label htmlFor="folderUrl">Google Drive Folder URL</Label>
                <Input
                  id="folderUrl"
                  placeholder="https://drive.google.com/drive/folders/..."
                  value={folderUrl}
                  onChange={(e) => setFolderUrl(e.target.value)}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="localPath">Local Folder Path</Label>
                <Input
                  id="localPath"
                  placeholder="C:\Users\YourName\Documents\Sync"
                  value={localPath}
                  onChange={(e) => setLocalPath(e.target.value)}
                />
                <p className="text-xs text-muted-foreground">
                  Windows path format: C:\Users\...\Folder
                </p>
              </div>

              <div className="flex gap-2">
                <Button 
                  onClick={handleCheckDelta} 
                  disabled={isChecking || !folderUrl || !localPath}
                  className="flex-1"
                >
                  {isChecking ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Checking...
                    </>
                  ) : (
                    <>
                      <CheckCircle className="mr-2 h-4 w-4" />
                      Check Delta
                    </>
                  )}
                </Button>
                <Button 
                  onClick={openDetailsPage}
                  variant="outline"
                  title="Manage local files and blacklist"
                >
                  <ListChevronsUpDownIcon size={16} className="mr-1" />
                  Details
                </Button>
              </div>

              {delta && delta.missing.length > 0 && fileTree && (
                <div className="space-y-2">
                  <div className="p-3 bg-muted rounded-md">
                    <p className="font-semibold text-sm mb-2">
                      Files to download: {delta.missing.length}
                    </p>
                    <div 
                      className={`border rounded-md bg-background ${
                        showAllFiles ? 'max-h-96 overflow-y-auto' : 'max-h-48 overflow-y-auto'
                      }`}
                    >
                      {fileTree.children?.map((child, idx) => (
                        <FileTreeNode key={idx} node={child} level={0} />
                      ))}
                    </div>
                    {!showAllFiles && delta.missing.length > 10 && (
                      <Button
                        variant="ghost"
                        size="sm"
                        className="w-full mt-2 text-xs"
                        onClick={() => setShowAllFiles(true)}
                      >
                        Show all files ({delta.missing.length} total)
                      </Button>
                    )}
                  </div>

                  <Button 
                    onClick={handleDownload} 
                    disabled={isDownloading}
                    className="w-full"
                    variant="default"
                  >
                    {isDownloading ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        Downloading...
                      </>
                    ) : (
                      <>
                        <DownloadIcon size={16} className="mr-2" />
                        Download Selected ({getSelectedFiles().length})
                      </>
                    )}
                  </Button>
                </div>
              )}

              {downloadProgress && downloadProgress.currentFile && (
                <div className="space-y-2 p-3 bg-green-50 border border-green-300 rounded-lg shadow-sm">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-medium text-green-800 flex items-center gap-1">
                      <DownloadIcon size={14} /> ({downloadProgress.currentIndex} / {downloadProgress.totalFiles})
                    </span>
                    <span className="text-xs font-bold text-green-700">
                      {downloadProgress.fileProgress}%
                    </span>
                  </div>
                  
                  <div className="text-xs text-green-900 truncate" title={downloadProgress.currentFile}>
                    {downloadProgress.currentFile}
                  </div>
                  
                  {/* Progress bar */}
                  <div className="w-full bg-green-100 rounded-full h-2 overflow-hidden">
                    <div 
                      className="bg-gradient-to-r from-green-500 to-green-600 h-2 rounded-full transition-all duration-300 ease-out"
                      style={{ width: `${downloadProgress.fileProgress}%` }}
                    />
                  </div>

                  {/* Download controls */}
                  {isDownloading && (
                    <div className="flex gap-2">
                      <Button 
                        onClick={handlePauseResume}
                        variant="outline"
                        size="sm"
                        className="flex-1"
                      >
                        {isPaused ? `▶ Resume` : `⏸ Pause`}
                      </Button>
                      <Button 
                        onClick={handleSkip}
                        variant="outline"
                        size="sm"
                        className="flex-1"
                      >
                        {`⏭ Skip`}
                      </Button>
                    </div>
                  )}
                </div>
              )}

              {message && (
                <Alert variant={message.type === 'error' ? 'destructive' : 'default'}>
                  <AlertDescription>{message.text}</AlertDescription>
                </Alert>
              )}
            </>
          )}
        </CardContent>
      </Card>
    </div>
  )
}

export default App
