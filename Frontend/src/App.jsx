import React, { useState } from 'react'
import API from './api/axios'

function App({ user }) {
  const [selectedFile, setSelectedFile] = useState(null)
  const [uploading, setUploading] = useState(false)
  const [statusMsg, setStatusMsg] = useState('')

  const handleFileChange = (event) => {
    setSelectedFile(event.target.files?.[0] ?? null)
    setStatusMsg('')
  }

  const handleUpload = async () => {
    if (!selectedFile || !user) return
    setUploading(true)
    setStatusMsg('Uploading file to backend...')

    try {
      const formData = new FormData()
      formData.append('file', selectedFile)
      formData.append('userId', user.username || user.id)

      const resp = await API.post('/api/upload-file', formData)
      if (!resp || !resp.data) throw new Error('Upload failed')

      const { filePath, publicUrl } = resp.data
      setStatusMsg(
        `Upload complete: ${filePath}${publicUrl ? ` (public URL available)` : ''}`
      )
    } catch (error) {
      console.error(error)
      setStatusMsg('Upload failed: ' + (error.response?.data?.error || error.message || 'unknown error'))
    } finally {
      setUploading(false)
    }
  }

  return (
    <div>
      <h2>Cloud storage by using Supabase</h2>
      <p>Logged in as <strong>{user?.username || user?.id}</strong></p>
      <div style={{display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '8px'}}>
        <input
          type="file"
          onChange={handleFileChange}
          disabled={uploading}
          accept="image/*,video/*,application/pdf"
        />
        <button onClick={handleUpload} disabled={uploading || !selectedFile}>
          {uploading ? 'Processing Streams...' : 'Upload to Cloud'}
        </button>
      </div>

      {statusMsg && <p style={{ color: '#555', fontStyle: 'italic' }}>{statusMsg}</p>}
    </div>
  )
}

export default App;
