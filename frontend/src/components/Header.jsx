import { Search, Plus, Moon, Sun, CheckSquare, Link, LogOut, User } from 'lucide-react'
import { useAuth } from '../contexts/AuthContext'

const Header = ({ 
  darkMode, 
  setDarkMode, 
  searchTerm, 
  setSearchTerm, 
  activeView, 
  onAddTask, 
  onAddLink,
  user
}) => {
  const { logout } = useAuth()

  const handleLogout = async () => {
    await logout()
  }

  return (
    <header className="header">
      <div className="header-left">
        <h1 className="app-title">BrainClear</h1>
        <div className="search-container">
          <Search size={20} className="search-icon" />
          <input
            type="text"
            placeholder="Search tasks and links..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="search-input"
          />
        </div>
      </div>

      <div className="header-right">
        <button
          onClick={() => setDarkMode(!darkMode)}
          className="theme-toggle"
          title={darkMode ? 'Switch to light mode' : 'Switch to dark mode'}
        >
          {darkMode ? <Sun size={20} /> : <Moon size={20} />}
        </button>

        <button
          onClick={activeView === 'tasks' ? onAddTask : onAddLink}
          className="add-button"
          title={`Add ${activeView === 'tasks' ? 'task' : 'link'}`}
        >
          <Plus size={20} />
          {activeView === 'tasks' ? <CheckSquare size={16} /> : <Link size={16} />}
        </button>

        {user && (
          <div className="user-menu">
            <div className="user-info">
              <User size={16} />
              <span className="user-name">{user.name}</span>
            </div>
            <button
              onClick={handleLogout}
              className="logout-button"
              title="Logout"
            >
              <LogOut size={16} />
            </button>
          </div>
        )}
      </div>
    </header>
  )
}

export default Header
