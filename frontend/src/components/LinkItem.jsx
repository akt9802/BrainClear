import { useState } from 'react'
import { ExternalLink, Edit, Trash2, Folder, Save, X, Link as LinkIcon } from 'lucide-react'
import { format } from 'date-fns'

const LinkItem = ({ 
  link, 
  isEditing, 
  onEdit, 
  onSave, 
  onCancel, 
  onDelete,
  getDomainFromUrl
}) => {
  const [editData, setEditData] = useState({
    title: link.title,
    url: link.url,
    description: link.description || '',
    category: link.category || ''
  })

  const handleSave = () => {
    onSave(link._id, editData)
  }

  const handleCancel = () => {
    setEditData({
      title: link.title,
      url: link.url,
      description: link.description || '',
      category: link.category || ''
    })
    onCancel()
  }

  const handleVisit = () => {
    window.open(link.url, '_blank', 'noopener,noreferrer')
  }

  if (isEditing) {
    return (
      <div className="link-item editing">
        <div className="link-edit-form">
          <input
            type="text"
            value={editData.title}
            onChange={(e) => setEditData({ ...editData, title: e.target.value })}
            className="edit-title"
            placeholder="Link title"
          />
          
          <input
            type="url"
            value={editData.url}
            onChange={(e) => setEditData({ ...editData, url: e.target.value })}
            className="edit-url"
            placeholder="https://example.com"
          />
          
          <textarea
            value={editData.description}
            onChange={(e) => setEditData({ ...editData, description: e.target.value })}
            className="edit-description"
            placeholder="Link description (optional)"
            rows="2"
          />
          
          <div className="edit-fields">
            <div className="edit-field">
              <label>Category:</label>
              <input
                type="text"
                value={editData.category}
                onChange={(e) => setEditData({ ...editData, category: e.target.value })}
                placeholder="Category"
              />
            </div>
          </div>
          
          <div className="edit-actions">
            <button onClick={handleSave} className="save-btn">
              <Save size={16} />
              Save
            </button>
            <button onClick={handleCancel} className="cancel-btn">
              <X size={16} />
              Cancel
            </button>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="link-item">
      <div className="link-content">
        <div className="link-icon">
          <LinkIcon size={20} />
        </div>
        
        <div className="link-details">
          <div className="link-header">
            <h3 className="link-title">{link.title}</h3>
            {link.isFavorite && (
              <span className="favorite-badge">★</span>
            )}
          </div>
          
          <a
            href={link.url}
            target="_blank"
            rel="noopener noreferrer"
            className="link-url"
            onClick={handleVisit}
          >
            {link.url}
          </a>
          
          {link.description && (
            <p className="link-description">{link.description}</p>
          )}
          
          <div className="link-meta">
            <span className="domain">
              {getDomainFromUrl(link.url)}
            </span>
            
            {link.category && (
              <span className="category-badge">
                <Folder size={12} />
                {link.category}
              </span>
            )}
            
            <span className="created-date">
              {format(new Date(link.createdAt), 'MMM dd, yyyy')}
            </span>
            
            {link.visitCount > 0 && (
              <span className="visit-count">
                Visited {link.visitCount} time{link.visitCount !== 1 ? 's' : ''}
              </span>
            )}
          </div>
        </div>
      </div>
      
      <div className="link-actions">
        <button
          onClick={handleVisit}
          className="visit-btn"
          title="Visit link"
        >
          <ExternalLink size={16} />
        </button>
        
        <button
          onClick={() => onEdit(link)}
          className="edit-btn"
          title="Edit link"
        >
          <Edit size={16} />
        </button>
        
        <button
          onClick={() => onDelete(link._id)}
          className="delete-btn"
          title="Delete link"
        >
          <Trash2 size={16} />
        </button>
      </div>
    </div>
  )
}

export default LinkItem
