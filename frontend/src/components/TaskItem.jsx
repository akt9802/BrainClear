import { useState } from 'react'
import { CheckCircle, Circle, Edit, Trash2, Calendar, Flag, Clock, Save, X } from 'lucide-react'
import { format } from 'date-fns'

const TaskItem = ({ 
  task, 
  isEditing, 
  onToggleComplete, 
  onEdit, 
  onSave, 
  onCancel, 
  onDelete,
  getPriorityColor,
  getDueDateStatus
}) => {
  const [editData, setEditData] = useState({
    title: task.title,
    description: task.description || '',
    priority: task.priority,
    category: task.category || '',
    dueDate: task.dueDate ? task.dueDate.split('T')[0] : ''
  })

  const handleSave = () => {
    const updates = {
      ...editData,
      dueDate: editData.dueDate ? new Date(editData.dueDate).toISOString() : null
    }
    onSave(task._id, updates)
  }

  const handleCancel = () => {
    setEditData({
      title: task.title,
      description: task.description || '',
      priority: task.priority,
      category: task.category || '',
      dueDate: task.dueDate ? task.dueDate.split('T')[0] : ''
    })
    onCancel()
  }

  const dueDateStatus = getDueDateStatus(task.dueDate)

  if (isEditing) {
    return (
      <div className="task-item editing">
        <div className="task-edit-form">
          <input
            type="text"
            value={editData.title}
            onChange={(e) => setEditData({ ...editData, title: e.target.value })}
            className="edit-title"
            placeholder="Task title"
          />
          
          <textarea
            value={editData.description}
            onChange={(e) => setEditData({ ...editData, description: e.target.value })}
            className="edit-description"
            placeholder="Task description (optional)"
            rows="2"
          />
          
          <div className="edit-fields">
            <div className="edit-field">
              <label>Priority:</label>
              <select
                value={editData.priority}
                onChange={(e) => setEditData({ ...editData, priority: e.target.value })}
              >
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
              </select>
            </div>
            
            <div className="edit-field">
              <label>Category:</label>
              <input
                type="text"
                value={editData.category}
                onChange={(e) => setEditData({ ...editData, category: e.target.value })}
                placeholder="Category"
              />
            </div>
            
            <div className="edit-field">
              <label>Due Date:</label>
              <input
                type="date"
                value={editData.dueDate}
                onChange={(e) => setEditData({ ...editData, dueDate: e.target.value })}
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
    <div className={`task-item ${task.completed ? 'completed' : ''}`}>
      <div className="task-content">
        <button
          onClick={() => onToggleComplete(task._id)}
          className="complete-btn"
        >
          {task.completed ? <CheckCircle size={20} /> : <Circle size={20} />}
        </button>
        
        <div className="task-details">
          <h3 className="task-title">{task.title}</h3>
          {task.description && (
            <p className="task-description">{task.description}</p>
          )}
          
          <div className="task-meta">
            {task.priority && (
              <span 
                className="priority-badge"
                style={{ backgroundColor: getPriorityColor(task.priority) }}
              >
                <Flag size={12} />
                {task.priority}
              </span>
            )}
            
            {task.category && (
              <span className="category-badge">
                {task.category}
              </span>
            )}
            
            {task.dueDate && (
              <span className={`due-date ${dueDateStatus}`}>
                <Calendar size={12} />
                {format(new Date(task.dueDate), 'MMM dd, yyyy')}
                {dueDateStatus === 'overdue' && <span className="overdue-indicator">Overdue</span>}
                {dueDateStatus === 'today' && <span className="today-indicator">Today</span>}
                {dueDateStatus === 'tomorrow' && <span className="tomorrow-indicator">Tomorrow</span>}
              </span>
            )}
            
            <span className="created-date">
              <Clock size={12} />
              {format(new Date(task.createdAt), 'MMM dd, yyyy')}
            </span>
          </div>
        </div>
      </div>
      
      <div className="task-actions">
        <button
          onClick={() => onEdit(task)}
          className="edit-btn"
          title="Edit task"
        >
          <Edit size={16} />
        </button>
        <button
          onClick={() => onDelete(task._id)}
          className="delete-btn"
          title="Delete task"
        >
          <Trash2 size={16} />
        </button>
      </div>
    </div>
  )
}

export default TaskItem
