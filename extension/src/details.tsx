import React, { useState, useEffect } from 'react'
import ReactDOM from 'react-dom/client'
import './index.css'
import { Button } from './components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './components/ui/card'
import { Alert, AlertDescription } from './components/ui/alert'
import { ChevronDown, ChevronRight, Folder, File as FileIcon } from 'lucide-react'
import { useTheme } from './hooks/useTheme'
import { SunIcon, MoonIcon, CircleCheckBigIcon, ListChevronsUpDownIcon } from './components/ui/animated-icons'

interface LocalFile {
  path: string
  size: number
  modified: string
}

interface BlacklistedFile {
  id: string
  name: string
  path: string
  blacklistedAt: string
}

interface FileNode {
  name: string
  path: string
  type: 'file' | 'folder'
  children?: FileNode[]
  selected?: boolean
  // For local files
  size?: number
  modified?: string
  // For not downloaded files
  id?: string
  mimeType?: string
}

const DetailsPage: React.FC = () => {
  const { theme, toggleTheme } = useTheme()
  const [localFiles, setLocalFiles] = useState<LocalFile[]>([])
  const [notDownloadedFiles, setNotDownloadedFiles] = useState<any[]>([])
  const [blacklistedFiles, setBlacklistedFiles] = useState<BlacklistedFile[]>([])
  const [localPath, setLocalPath] = useState<string>('')
  const [loading, setLoading] = useState(true)
  const [message, setMessage] = useState<{ type: 'success' | 'error' | 'info', text: string } | null>(null)
  const [selectedFiles, setSelectedFiles] = useState<Set<string>>(new Set())
  const [localFileTree, setLocalFileTree] = useState<FileNode | null>(null)
  const [notDownloadedTree, setNotDownloadedTree] = useState<FileNode | null>(null)
  const [blacklistedTree, setBlacklistedTree] = useState<FileNode | null>(null)
  const [expandedFolders, setExpandedFolders] = useState<Set<string>>(new Set())

  useEffect(() => {
    loadData()
  }, [])

  const loadData = async () => {
    setLoading(true)
    try {
      // Get local path from storage
      const result = await chrome.storage.local.get(['localPath', 'delta', 'blacklist'])
      const path = result.localPath || ''
      setLocalPath(path)

      // Get blacklist
      const blacklist = result.blacklist || []
      setBlacklistedFiles(blacklist)

      // Get not downloaded files from delta
      const delta = result.delta || { missing: [] }
      setNotDownloadedFiles(delta.missing)

      // Get local files from backend
      if (path) {
        const response = await fetch('http://localhost:3001/api/files/local', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ localPath: path })
        })
        const data = await response.json()
        if (data.success) {
          setLocalFiles(data.files)
          // Build tree for local files
          setLocalFileTree(buildLocalFileTree(data.files))
        }
      }

      // Build trees for not downloaded and blacklisted files
      setNotDownloadedTree(buildNotDownloadedTree(delta.missing))
      setBlacklistedTree(buildBlacklistedTree(blacklist))

    } catch (error: any) {
      setMessage({ type: 'error', text: `Failed to load data: ${error.message}` })
    } finally {
      setLoading(false)
    }
  }

  const buildLocalFileTree = (files: LocalFile[]): FileNode => {
    const root: FileNode = { name: 'root', path: '', type: 'folder', children: [] }

    files.forEach(file => {
      const parts = file.path.split(/[/\\]/).filter(Boolean)
      let current = root

      parts.forEach((part, index) => {
        const isLastPart = index === parts.length - 1
        const currentPath = parts.slice(0, index + 1).join('/')
        const existingNode = current.children?.find(child => child.name === part)

        if (existingNode) {
          current = existingNode
        } else {
          const newNode: FileNode = {
            name: part,
            path: currentPath,
            type: isLastPart ? 'file' : 'folder',
            selected: false,
            size: isLastPart ? file.size : undefined,
            modified: isLastPart ? file.modified : undefined,
            children: isLastPart ? undefined : []
          }
          current.children?.push(newNode)
          current = newNode
        }
      })
    })

    return root
  }

  const buildNotDownloadedTree = (files: any[]): FileNode => {
    const root: FileNode = { name: 'root', path: '', type: 'folder', children: [] }

    files.forEach(file => {
      const parts = file.path.split('/').filter(Boolean)
      let current = root

      parts.forEach((part, index) => {
        const isLastPart = index === parts.length - 1
        const currentPath = parts.slice(0, index + 1).join('/')
        const existingNode = current.children?.find(child => child.name === part)

        if (existingNode) {
          current = existingNode
        } else {
          const newNode: FileNode = {
            name: part,
            path: currentPath,
            type: isLastPart ? 'file' : 'folder',
            selected: false,
            id: isLastPart ? file.id : undefined,
            mimeType: isLastPart ? file.mimeType : undefined,
            children: isLastPart ? undefined : []
          }
          current.children?.push(newNode)
          current = newNode
        }
      })
    })

    return root
  }

  const buildBlacklistedTree = (files: BlacklistedFile[]): FileNode => {
    const root: FileNode = { name: 'root', path: '', type: 'folder', children: [] }

    files.forEach(file => {
      const parts = file.path.split('/').filter(Boolean)
      let current = root

      parts.forEach((part, index) => {
        const isLastPart = index === parts.length - 1
        const currentPath = parts.slice(0, index + 1).join('/')
        const existingNode = current.children?.find(child => child.name === part)

        if (existingNode) {
          current = existingNode
        } else {
          const newNode: FileNode = {
            name: part,
            path: currentPath,
            type: isLastPart ? 'file' : 'folder',
            selected: false,
            id: isLastPart ? file.id : undefined,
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
      return next
    })
  }

  const toggleFileSelectionInTree = (path: string, tree: FileNode | null, setTree: (tree: FileNode | null) => void) => {
    if (!tree) return

    const toggleNode = (node: FileNode): FileNode => {
      if (node.path === path && node.type === 'file') {
        const newSelected = !node.selected
        // Update selectedFiles set
        setSelectedFiles(prev => {
          const next = new Set(prev)
          if (newSelected) {
            next.add(path)
          } else {
            next.delete(path)
          }
          return next
        })
        return { ...node, selected: newSelected }
      }
      if (node.children) {
        return { ...node, children: node.children.map(toggleNode) }
      }
      return node
    }

    const updatedTree = toggleNode(tree)
    setTree(updatedTree)
  }

  const toggleFileSelection = (path: string) => {
    setSelectedFiles(prev => {
      const newSet = new Set(prev)
      if (newSet.has(path)) {
        newSet.delete(path)
      } else {
        newSet.add(path)
      }
      return newSet
    })
  }

  const deleteSelectedFiles = async () => {
    if (selectedFiles.size === 0) {
      setMessage({ type: 'info', text: 'No files selected' })
      return
    }

    if (!confirm(`Delete ${selectedFiles.size} file(s) from local folder?`)) {
      return
    }

    try {
      const response = await fetch('http://localhost:3001/api/files/delete', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          localPath,
          files: Array.from(selectedFiles)
        })
      })

      const data = await response.json()
      
      if (data.success) {
        setMessage({ type: 'success', text: `Deleted ${data.deleted} file(s). Recalculating delta...` })
        setSelectedFiles(new Set())
        
        // Recalculate delta after deletion so deleted files appear in "Not Downloaded"
        await recalculateDelta()
        await loadData()
      } else {
        setMessage({ type: 'error', text: data.error || 'Failed to delete files' })
      }
    } catch (error: any) {
      setMessage({ type: 'error', text: `Error: ${error.message}` })
    }
  }

  const recalculateDelta = async () => {
    try {
      // Get folderId and accessToken from storage
      const result = await chrome.storage.local.get(['folderId', 'accessToken', 'localPath'])
      const { folderId, accessToken, localPath: storedPath } = result

      if (!folderId || !accessToken || !storedPath) {
        setMessage({ type: 'info', text: 'Files deleted. Please run "Check Delta" again from the main extension.' })
        return
      }

      // Call backend to recalculate delta
      const response = await fetch('http://localhost:3001/api/sync/check-delta', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          folderId,
          localPath: storedPath,
          accessToken
        })
      })

      const data = await response.json()
      
      if (data.success) {
        // Update delta in storage
        await chrome.storage.local.set({ delta: { missing: data.delta, total: data.delta.length } })
        setMessage({ type: 'success', text: `Deleted files now appear in "Not Downloaded Files"` })
      }
    } catch (error: any) {
      console.error('Failed to recalculate delta:', error)
      setMessage({ type: 'info', text: 'Files deleted. Please run "Check Delta" again to refresh the list.' })
    }
  }

  const blacklistSelectedFiles = async () => {
    if (selectedFiles.size === 0) {
      setMessage({ type: 'info', text: 'No files selected' })
      return
    }

    try {
      // Find the file details from notDownloadedFiles
      const filesToBlacklist = notDownloadedFiles.filter(f => 
        selectedFiles.has(f.path)
      ).map(f => ({
        id: f.id,
        name: f.name,
        path: f.path,
        blacklistedAt: new Date().toISOString()
      }))

      // Add to existing blacklist
      const updatedBlacklist = [...blacklistedFiles, ...filesToBlacklist]
      
      // Save to storage
      await chrome.storage.local.set({ blacklist: updatedBlacklist })
      
      setBlacklistedFiles(updatedBlacklist)
      setMessage({ type: 'success', text: `Blacklisted ${filesToBlacklist.length} file(s)` })
      setSelectedFiles(new Set())
      
      // Refresh to remove blacklisted files from not downloaded list
      await loadData()
    } catch (error: any) {
      setMessage({ type: 'error', text: `Error: ${error.message}` })
    }
  }

  const removeFromBlacklist = async (fileId: string) => {
    try {
      const updatedBlacklist = blacklistedFiles.filter(f => f.id !== fileId)
      await chrome.storage.local.set({ blacklist: updatedBlacklist })
      setBlacklistedFiles(updatedBlacklist)
      setMessage({ type: 'success', text: 'Removed from blacklist' })
      await loadData()
    } catch (error: any) {
      setMessage({ type: 'error', text: `Error: ${error.message}` })
    }
  }

  const formatSize = (bytes: number) => {
    if (bytes < 1024) return `${bytes} B`
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(2)} KB`
    return `${(bytes / (1024 * 1024)).toFixed(2)} MB`
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleString()
  }

  const FileTreeNode: React.FC<{ node: FileNode, level: number, treeType: 'local' | 'notDownloaded' | 'blacklisted' }> = ({ node, level, treeType }) => {
    const isExpanded = expandedFolders.has(node.path)
    const hasChildren = node.children && node.children.length > 0

    if (node.type === 'folder' && hasChildren) {
      return (
        <div>
          <div 
            className="flex items-center gap-2 py-1 px-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded cursor-pointer"
            style={{ paddingLeft: `${level * 16 + 8}px` }}
            onClick={() => toggleFolder(node.path)}
          >
            {isExpanded ? <ChevronDown className="h-4 w-4" /> : <ChevronRight className="h-4 w-4" />}
            <Folder className="h-4 w-4 text-blue-500" />
            <span className="text-sm font-medium dark:text-gray-200">{node.name}</span>
          </div>
          {isExpanded && node.children?.map((child, idx) => (
            <FileTreeNode key={idx} node={child} level={level + 1} treeType={treeType} />
          ))}
        </div>
      )
    }

    if (node.type === 'file') {
      return (
        <div 
          className="flex items-center gap-2 py-1 px-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded group"
          style={{ paddingLeft: `${level * 16 + 8}px` }}
        >
          {treeType !== 'blacklisted' && (
            <input
              type="checkbox"
              checked={node.selected || false}
              onChange={() => {
                if (treeType === 'local') {
                  toggleFileSelectionInTree(node.path, localFileTree, setLocalFileTree)
                } else if (treeType === 'notDownloaded') {
                  toggleFileSelectionInTree(node.path, notDownloadedTree, setNotDownloadedTree)
                }
              }}
              className="h-3.5 w-3.5 cursor-pointer"
            />
          )}
          <FileIcon className="h-4 w-4 text-gray-500 dark:text-gray-400" />
          <span className="text-sm flex-1 truncate dark:text-gray-300">{node.name}</span>
          {node.size !== undefined && (
            <span className="text-xs text-gray-500 dark:text-gray-400">{formatSize(node.size)}</span>
          )}
          {node.modified && (
            <span className="text-xs text-gray-500 dark:text-gray-400">{formatDate(node.modified)}</span>
          )}
          {treeType === 'blacklisted' && node.id && (
            <Button
              onClick={() => removeFromBlacklist(node.id!)}
              variant="outline"
              size="sm"
              className="opacity-0 group-hover:opacity-100 transition-opacity"
            >
              Remove
            </Button>
          )}
        </div>
      )
    }

    return null
  }

  if (loading) {
    return (
      <div className="w-full min-h-screen p-6 flex items-center justify-center">
        <div className="text-lg">Loading...</div>
      </div>
    )
  }

  return (
    <div className="w-full min-h-screen p-6 bg-gray-50 dark:bg-gray-900">
      <div className="max-w-6xl mx-auto">
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-3xl font-bold dark:text-white">File Management</h1>
          <div className="flex items-center gap-2">
            <Button 
              onClick={toggleTheme} 
              variant="outline"
              size="sm"
              title={`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`}
            >
              {theme === 'light' ? <MoonIcon size={16} /> : <SunIcon size={16} />}
            </Button>
            <Button onClick={() => window.close()} variant="outline">
              Close
            </Button>
          </div>
        </div>

        {message && (
          <Alert className="mb-4" variant={message.type === 'error' ? 'destructive' : 'default'}>
            <AlertDescription>{message.text}</AlertDescription>
          </Alert>
        )}

        {/* Local Files */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle>Local Files ({localFiles.length})</CardTitle>
            <CardDescription>Files currently in: {localPath}</CardDescription>
          </CardHeader>
          <CardContent>
            {selectedFiles.size > 0 && (
              <div className="mb-4 flex gap-2">
                <Button onClick={deleteSelectedFiles} variant="destructive">
                  Delete Selected ({selectedFiles.size})
                </Button>
              </div>
            )}
            <div className="max-h-[500px] overflow-y-auto border dark:border-gray-700 rounded-lg p-2 bg-white dark:bg-gray-950">
              {localFiles.length === 0 ? (
                <p className="text-gray-500 dark:text-gray-400 p-4">No local files found</p>
              ) : (
                localFileTree?.children?.map((child, idx) => (
                  <FileTreeNode key={idx} node={child} level={0} treeType="local" />
                ))
              )}
            </div>
          </CardContent>
        </Card>

        {/* Not Downloaded Files */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle>Not Downloaded Files ({notDownloadedFiles.length})</CardTitle>
            <CardDescription>Files available in Drive but not in local folder</CardDescription>
          </CardHeader>
          <CardContent>
            {selectedFiles.size > 0 && (
              <div className="mb-4 flex gap-2">
                <Button onClick={blacklistSelectedFiles}>
                  Blacklist Selected ({selectedFiles.size})
                </Button>
              </div>
            )}
            <div className="max-h-[500px] overflow-y-auto border dark:border-gray-700 rounded-lg p-2 bg-white dark:bg-gray-950">
              {notDownloadedFiles.length === 0 ? (
                <p className="text-gray-500 dark:text-gray-400 p-4">All files are downloaded</p>
              ) : (
                notDownloadedTree?.children?.map((child, idx) => (
                  <FileTreeNode key={idx} node={child} level={0} treeType="notDownloaded" />
                ))
              )}
            </div>
          </CardContent>
        </Card>

        {/* Blacklisted Files */}
        <Card>
          <CardHeader>
            <CardTitle>Blacklisted Files ({blacklistedFiles.length})</CardTitle>
            <CardDescription>Files excluded from download suggestions</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="max-h-[500px] overflow-y-auto border dark:border-gray-700 rounded-lg p-2 bg-white dark:bg-gray-950">
              {blacklistedFiles.length === 0 ? (
                <p className="text-gray-500 dark:text-gray-400 p-4">No blacklisted files</p>
              ) : (
                blacklistedTree?.children?.map((child, idx) => (
                  <FileTreeNode key={idx} node={child} level={0} treeType="blacklisted" />
                ))
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

ReactDOM.createRoot(document.getElementById('details-root')!).render(
  <React.StrictMode>
    <DetailsPage />
  </React.StrictMode>
)
