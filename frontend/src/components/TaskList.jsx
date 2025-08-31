import { useState } from "react";
import {
  CheckCircle,
  Circle,
  Edit,
  Trash2,
  Calendar,
  Flag,
  Clock,
} from "lucide-react";
import { format, isToday, isTomorrow } from "date-fns";
import TaskItem from "./TaskItem";

const TaskList = ({
  tasks = [],
  filteredTasks = [],
  onUpdateTask,
  onDeleteTask,
}) => {
  const [editingTask, setEditingTask] = useState(null);

  // Use filteredTasks if available, otherwise fallback to tasks
  const taskList = filteredTasks.length > 0 ? filteredTasks : tasks;

  const sortedTasks = [...taskList].sort((a, b) => {
    // Sort by completion status first
    if (a.completed !== b.completed) {
      return a.completed ? 1 : -1;
    }

    // Then by priority
    const priorityOrder = { high: 3, medium: 2, low: 1 };
    const aPriority = priorityOrder[a.priority] || 0;
    const bPriority = priorityOrder[b.priority] || 0;
    if (aPriority !== bPriority) {
      return bPriority - aPriority;
    }

    // Then by due date
    if (a.dueDate && b.dueDate) {
      return new Date(a.dueDate) - new Date(b.dueDate);
    }

    // Then by creation date
    return new Date(b.createdAt) - new Date(a.createdAt);
  });

  const handleToggleComplete = (taskId) => {
    const task = taskList.find((t) => t._id === taskId);
    onUpdateTask(taskId, { completed: !task.completed });
  };

  const handleEditTask = (task) => {
    setEditingTask(task);
  };

  const handleSaveEdit = (taskId, updates) => {
    onUpdateTask(taskId, updates);
    setEditingTask(null);
  };

  const getPriorityColor = (priority) => {
    switch (priority) {
      case "high":
        return "#ef4444";
      case "medium":
        return "#f59e0b";
      case "low":
        return "#10b981";
      default:
        return "#6b7280";
    }
  };

  const getDueDateStatus = (dueDate) => {
    if (!dueDate) return null;

    const due = new Date(dueDate);
    const now = new Date();

    // Check if overdue (due date is in the past)
    if (due < now && !isToday(due)) return "overdue";
    if (isToday(due)) return "today";
    if (isTomorrow(due)) return "tomorrow";
    return "future";
  };

  if (taskList.length === 0) {
    return (
      <div className="empty-state">
        <CheckCircle size={48} className="empty-icon" />
        <h3>No tasks yet</h3>
        <p>Create your first task to get started!</p>
      </div>
    );
  }

  return (
    <div className="task-list">
      <div className="list-header">
        <h2>Tasks ({taskList.filter((t) => !t.completed).length} remaining)</h2>
      </div>

      <div className="tasks-container">
        {sortedTasks.map((task) => (
          <TaskItem
            key={task._id}
            task={task}
            isEditing={editingTask?._id === task._id}
            onToggleComplete={handleToggleComplete}
            onEdit={handleEditTask}
            onSave={handleSaveEdit}
            onCancel={() => setEditingTask(null)}
            onDelete={onDeleteTask}
            getPriorityColor={getPriorityColor}
            getDueDateStatus={getDueDateStatus}
          />
        ))}
      </div>
    </div>
  );
};

export default TaskList;
