import { useState, useEffect } from 'react'
import { uploadItem, getItems, deleteItem, getRandomQuote, toggleLike, updateItem } from './services/api'
import './App.css'
import { io } from 'socket.io-client'


function App() {
  const [userId] = useState(() => {
    let storedUserId = localStorage.getItem('droplive_user_id')

    if (!storedUserId) {
      storedUserId = crypto.randomUUID()
      localStorage.setItem('droplive_user_id', storedUserId)
    }

    return storedUserId
  })

  const [selectedFile, setSelectedFile] = useState(null)
  const [error, setError] = useState('')
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [loading, setLoading] = useState(false)
  const [items, setItems] = useState([])
  const [onlineUsers, setOnlineUsers] = useState(0)
  const [quote, setQuote] = useState(null)
  const [quoteLoading, setQuoteLoading] = useState(false)
  const [editingItem, setEditingItem] = useState(null)

  const loadRandomQuote = async () => {
    try {
      setQuoteLoading(true)

      const result = await getRandomQuote()

      setQuote(result)
    } catch (error) {
      console.error('Failed to fetch quote:', error)
    } finally {
      setQuoteLoading(false)
    }
  }
  useEffect(() => {
    let cancelled = false

    const fetchQuote = async () => {
      try {
        setQuoteLoading(true)

        const result = await getRandomQuote()

        if (!cancelled) {
          setQuote(result)
        }
      } catch (error) {
        console.error('Failed to fetch quote:', error)
      } finally {
        if (!cancelled) {
          setQuoteLoading(false)
        }
      }
    }

    fetchQuote()

    return () => {
      cancelled = true
    }
  }, [])


  const handleFileChange = (event) => {
    const file = event.target.files[0]

    setError('')
    setSelectedFile(null)

    if (!file) return

    const allowedTypes = [
      'image/jpeg',
      'image/png',
      'image/webp',
      'application/pdf'
    ]

    if (!allowedTypes.includes(file.type)) {
      setError('Only JPEG, PNG, WEBP and PDF files are allowed.')
      event.target.value = ''
      return
    }

    if (file.size > 5 * 1024 * 1024) {
      setError('File size must not exceed 5MB.')
      event.target.value = ''
      return
    }

    setSelectedFile(file)
  }
  const handleUpload = async () => {
    if (!selectedFile || !title.trim()) return

    try {
      setLoading(true)
      setError('')

      const formData = new FormData()

      formData.append('title', title)
      formData.append('description', description)
      formData.append('image', selectedFile)

      const result = await uploadItem(formData)
      setTitle('')
      setDescription('')
      setSelectedFile(null)
      document.getElementById('fileInput').value = ''
      console.log('Upload successful:', result)


    } catch (error) {
      console.error('Upload failed:', error)

      setError(
        error.response?.data?.message || 'Upload failed. Please try again.'
      )
    } finally {
      setLoading(false)
    }
  }
  const handleDelete = async (id) => {
    const confirmed = window.confirm('Are you sure you want to delete this file?')

    if (!confirmed) return
    try {
      await deleteItem(id)

      setItems((currentItems) =>
        currentItems.filter((item) => item._id !== id)
      )

    } catch (error) {
      console.error('Delete failed:', error)
      setError('Failed to delete file.')
    }
  }
  const handleLike = async (itemId) => {
    try {
      await toggleLike(itemId, userId)
    } catch (error) {
      console.error('Like failed:', error)
      setError('Failed to update like.')
    }
  }
  const handleEdit = (item) => {
  setEditingItem(item)
  setTitle(item.title)
  setDescription(item.description || '')
  setSelectedFile(null)

  document.querySelector('.upload-section')?.scrollIntoView({
    behavior: 'smooth',
    block: 'center'
  })
}
  const handleUpdate = async () => {
    if (!editingItem || !title.trim()) return

    try {
      setLoading(true)
      setError('')

      const formData = new FormData()

      formData.append('title', title)
      formData.append('description', description)

      if (selectedFile) {
        formData.append('image', selectedFile)
      }

      await updateItem(editingItem._id, formData)

      setEditingItem(null)
      setTitle('')
      setDescription('')
      setSelectedFile(null)

    } catch (error) {
      console.error('Update failed:', error)
      setError(
        error.response?.data?.message || 'Update failed. Please try again.'
      )
    } finally {
      setLoading(false)
    }
  }
  useEffect(() => {
    const fetchItems = async () => {
      try {
        const result = await getItems()
        setItems(result.items)
      } catch (error) {
        console.error('Failed to fetch items:', error)
        setError('Failed to load files.')
      }
    }

    fetchItems()
  }, [])
  useEffect(() => {
    const socket = io('https://droplive-p5e8.noconfig.online')

    socket.on('online_users', (count) => {
      setOnlineUsers(count)
    })
    socket.on('item_deleted', (deletedId) => {
      setItems((currentItems) =>
        currentItems.filter((item) => item._id !== deletedId)
      )
    })
    socket.on('item_created', (newItem) => {
      setItems((currentItems) => {
        const alreadyExists = currentItems.some(
          (item) => item._id === newItem._id
        )

        if (alreadyExists) return currentItems

        return [newItem, ...currentItems]
      })
    })
    socket.on('item_liked', (updatedItem) => {
      setItems((currentItems) =>
        currentItems.map((item) =>
          item._id === updatedItem.itemId
            ? {
              ...item,
              likes: updatedItem.likes
            }
            : item
        )
      )
    })
    socket.on('item_updated', (updatedItem) => {
      setItems((currentItems) =>
        currentItems.map((item) =>
          item._id === updatedItem._id ? updatedItem : item
        )
      )
    })
    return () => {
      socket.off('online_users')
      socket.off('item_created')
      socket.off('item_deleted')
      socket.off('item_liked')
      socket.off('item_updated')
      socket.disconnect()
    }
  }, [])

  return (
    <main className="app">

      {/* Header */}
      <header className="header">
        <h1>Rana <span>.</span> DropLive</h1>

        <div className="online-status">
          <span className="status-dot"></span>
          <span>{onlineUsers} Online</span>
        </div>
      </header>

      {/* Main Content */}
      <section className="dashboard">

        {/* Welcome */}
        <div className="welcome">
          <p className="subtitle">YOUR SPACE, YOUR FILES</p>

          <h2>
            Share everything.<br />
            Stay connected.
          </h2>

          <p className="description">
            A simple and elegant space to upload, manage,
            and share your files in real time.
          </p>
        </div>
        {/* Daily Inspiration */}
        <div className="quote-card">
          <h3>Daily Inspiration</h3>

          {quoteLoading ? (
            <p>Loading quote...</p>
          ) : quote ? (
            <>
              <p>"{quote.quote}"</p>
              <span>— {quote.author}</span>
            </>
          ) : (
            <p>No quote available.</p>
          )}

          <button type="button" onClick={loadRandomQuote}>
            New Quote
          </button>
        </div>
        {/* Upload Section */}
        <section className="upload-section">

          <div className="upload-icon">↑</div>

          <h3>Upload your files</h3>

          <p>Choose files to share with everyone</p>
          <input
            type="text"
            placeholder="File title"
            value={title}
            onChange={(event) => setTitle(event.target.value)}
          />

          <textarea
            placeholder="Write a short description..."
            value={description}
            onChange={(event) => setDescription(event.target.value)}
          />
          <label htmlFor="fileInput" className="upload-button">
            Choose Files
          </label>

          <input
            type="file"
            id="fileInput"
            accept="image/jpeg,image/png,image/webp,application/pdf"
            hidden
            onChange={handleFileChange}
          />
          {error && (
            <p className="upload-error">{error}</p>
          )}

          {selectedFile && (
            <p className="selected-file">
              Selected: {selectedFile.name}
            </p>
          )}
          <button
            type="button"
            className="upload-button"
            disabled={!title.trim() || loading || (!editingItem && !selectedFile)}
            onClick={editingItem ? handleUpdate : handleUpload}
          >
            {loading
              ? (editingItem ? 'Saving...' : 'Uploading...')
              : (editingItem ? 'Save Changes' : 'Upload File')}
          </button>
          {editingItem && (
            <button
              type="button"
              onClick={() => {
                setEditingItem(null)
                setTitle('')
                setDescription('')
                setSelectedFile(null)
                setError('')
              }}
            >
              Cancel
            </button>
          )}
          <small>Images and PDF files · Max 5MB</small>

        </section>

        {/* Files Section */}
        <section className="files-section">

          <div className="section-heading">
            <div>
              <p className="subtitle">YOUR COLLECTION</p>
              <h3>Recent files</h3>
            </div>

            <span>{items.length} Files</span>
          </div>

          {items.length === 0 ? (
            <div className="empty-state">
              <h4>No files yet</h4>
              <p>Your uploaded files will appear here.</p>
            </div>
          ) : (
            <div className="files-grid">
              {items.map((item) => (
                <div className="file-card" key={item._id}>

                  {!item.fileUrl?.toLowerCase().split('?')[0].endsWith('.pdf') ? (
                    <a
                      href={item.fileUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="image-link"
                    >
                      <img
                        src={item.fileUrl}
                        alt={item.title}
                        className="file-preview"
                      />
                    </a>
                  ) : (
                    <div className="pdf-preview">
                      <span>PDF</span>
                      <a href={item.fileUrl} target="_blank" rel="noreferrer">
                        Open PDF
                      </a>
                    </div>
                  )}

                  <h4>{item.title}</h4>
                  <p>{item.description}</p>
                  <div className="like-section">
                    <button
                      type="button"
                      onClick={() => handleLike(item._id)}
                    >
                      ❤️ Like
                    </button>

                    <span>{item.likes?.length || 0} Likes</span>
                  </div>
                  <div className="card-actions">
                    <button
                      type="button"
                      className="edit-button"
                      onClick={() => handleEdit(item)}
                    >
                      Edit
                    </button>

                    <button
                      type="button"
                      className="delete-button"
                      onClick={() => handleDelete(item._id)}
                    >
                      Delete
                    </button>
                  </div>

                </div>
              ))}
            </div>
          )}

        </section>

      </section>
    </main>
  )
}

export default App
