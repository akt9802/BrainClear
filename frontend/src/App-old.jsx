import { useState, useEffect, useCallback } from "react";
import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import "./App.css";
import { AuthProvider, useAuth } from "./contexts/AuthContext";
import { RoomProvider, useRoom } from "./contexts/RoomContext";
import { tasksAPI, linksAPI } from "./services/api";
import AuthPage from "./components/auth/AuthPage";
import Header from "./components/Header";
import Sidebar from "./components/Sidebar";
import TaskList from "./components/TaskList";
import LinkManager from "./components/LinkManager";
import RoomsView from "./components/RoomsView";
import RoomDetail from "./components/rooms/RoomDetail";
import AddTaskModal from "./components/AddTaskModal";
import AddLinkModal from "./components/AddLinkModal";
import CreateRoomModal from "./components/rooms/CreateRoomModal";
import JoinRoomModal from "./components/rooms/JoinRoomModal";
import ToastContainer from "./components/ToastContainer";

function AppWithRooms() {
  const { rooms } = useRoom();
  const { user, isAuthenticated } = useAuth();
  const [tasks, setTasks] = useState([]);
  const [links, setLinks] = useState([]);
  const [activeView, setActiveView] = useState("tasks");
  const [showAddTaskModal, setShowAddTaskModal] = useState(false);
  const [showAddLinkModal, setShowAddLinkModal] = useState(false);
  const [showCreateRoomModal, setShowCreateRoomModal] = useState(false);
  const [showJoinRoomModal, setShowJoinRoomModal] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [darkMode, setDarkMode] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  // Load dark mode preference
  useEffect(() => {
    const savedDarkMode = localStorage.getItem("darkMode");
    if (savedDarkMode) {
      setDarkMode(JSON.parse(savedDarkMode));
    }
  }, []);

  // Save dark mode preference
  useEffect(() => {
    localStorage.setItem("darkMode", JSON.stringify(darkMode));
    if (darkMode) {
      document.documentElement.classList.add("dark");
    } else {
      document.documentElement.classList.remove("dark");
    }
  }, [darkMode]);

  // Load tasks from API
  const loadTasks = useCallback(async () => {
    if (!isAuthenticated) return;

    try {
      setIsLoading(true);
      const response = await tasksAPI.getTasks();
      setTasks(response.data.data);
    } catch (error) {
      console.error("Error loading tasks:", error);
    } finally {
      setIsLoading(false);
    }
  }, [isAuthenticated]);

  // Load links from API
  const loadLinks = useCallback(async () => {
    if (!isAuthenticated) return;

    try {
      setIsLoading(true);
      const response = await linksAPI.getLinks();
      setLinks(response.data.data);
    } catch (error) {
      console.error("Error loading links:", error);
    } finally {
      setIsLoading(false);
    }
  }, [isAuthenticated]);

  // Load data when user is authenticated
  useEffect(() => {
    if (isAuthenticated) {
      loadTasks();
      loadLinks();
    }
  }, [isAuthenticated]);

  // Add task
  const addTask = async (taskData) => {
    try {
      const response = await tasksAPI.createTask(taskData);
      setTasks((prev) => [response.data.data, ...prev]);
      setShowAddTaskModal(false);
    } catch (error) {
      console.error("Error adding task:", error);
      throw error;
    }
  };

  // Update task
  const updateTask = async (taskId, updates) => {
    try {
      const response = await tasksAPI.updateTask(taskId, updates);
      setTasks((prev) =>
        prev.map((task) => (task._id === taskId ? response.data.data : task))
      );
    } catch (error) {
      console.error("Error updating task:", error);
      throw error;
    }
  };

  // Delete task
  const deleteTask = async (taskId) => {
    try {
      await tasksAPI.deleteTask(taskId);
      setTasks((prev) => prev.filter((task) => task._id !== taskId));
    } catch (error) {
      console.error("Error deleting task:", error);
      throw error;
    }
  };

  // Add link
  const addLink = async (linkData) => {
    try {
      const response = await linksAPI.createLink(linkData);
      setLinks((prev) => [response.data.data, ...prev]);
      setShowAddLinkModal(false);
    } catch (error) {
      console.error("Error adding link:", error);
      throw error;
    }
  };

  // Update link
  const updateLink = async (linkId, updates) => {
    try {
      const response = await linksAPI.updateLink(linkId, updates);
      setLinks((prev) =>
        prev.map((link) => (link._id === linkId ? response.data.data : link))
      );
    } catch (error) {
      console.error("Error updating link:", error);
      throw error;
    }
  };

  // Delete link
  const deleteLink = async (linkId) => {
    try {
      await linksAPI.deleteLink(linkId);
      setLinks((prev) => prev.filter((link) => link._id !== linkId));
    } catch (error) {
      console.error("Error deleting link:", error);
      throw error;
    }
  };

  // Filter tasks based on search and category
  const filteredTasks = tasks.filter((task) => {
    const matchesSearch =
      task.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (task.description &&
        task.description.toLowerCase().includes(searchTerm.toLowerCase())) ||
      (task.category &&
        task.category.toLowerCase().includes(searchTerm.toLowerCase()));

    const matchesCategory =
      selectedCategory === "all" || task.category === selectedCategory;

    return matchesSearch && matchesCategory;
  });

  // Filter links based on search and category
  const filteredLinks = links.filter((link) => {
    const matchesSearch =
      link.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (link.description &&
        link.description.toLowerCase().includes(searchTerm.toLowerCase())) ||
      (link.category &&
        link.category.toLowerCase().includes(searchTerm.toLowerCase()));

    const matchesCategory =
      selectedCategory === "all" || link.category === selectedCategory;

    return matchesSearch && matchesCategory;
  });

  // Get unique categories from tasks and links
  const categories = [
    "all",
    ...new Set([
      ...tasks.map((task) => task.category).filter(Boolean),
      ...links.map((link) => link.category).filter(Boolean),
    ]),
  ];

  // Show main app
  return (
    <div className={`app ${darkMode ? "dark" : ""}`}>
      <Header
        darkMode={darkMode}
        setDarkMode={setDarkMode}
        searchTerm={searchTerm}
        setSearchTerm={setSearchTerm}
        activeView={activeView}
        onAddTask={() => setShowAddTaskModal(true)}
        onAddLink={() => setShowAddLinkModal(true)}
        user={user}
      />

      <div className="main-content">
        <Sidebar
          activeView={activeView}
          setActiveView={setActiveView}
          categories={categories}
          selectedCategory={selectedCategory}
          setSelectedCategory={setSelectedCategory}
          taskCount={tasks.length}
          linkCount={links.length}
          roomCount={rooms.length}
        />

        <div className="content-area">
          {isLoading ? (
            <div className="loading-container">
              <div className="loading-spinner"></div>
              <p>Loading...</p>
            </div>
          ) : activeView === "tasks" ? (
            <TaskList
              tasks={filteredTasks}
              onUpdateTask={updateTask}
              onDeleteTask={deleteTask}
            />
          ) : activeView === "links" ? (
            <LinkManager
              links={filteredLinks}
              onUpdateLink={updateLink}
              onDeleteLink={deleteLink}
            />
          ) : activeView === "rooms" ? (
            <RoomsView
              onCreateRoom={() => setShowCreateRoomModal(true)}
              onJoinRoom={() => setShowJoinRoomModal(true)}
            />
          ) : null}
        </div>
      </div>

      {showAddTaskModal && (
        <AddTaskModal
          onClose={() => setShowAddTaskModal(false)}
          onAddTask={addTask}
          categories={categories.filter((cat) => cat !== "all")}
        />
      )}

      {showAddLinkModal && (
        <AddLinkModal
          onClose={() => setShowAddLinkModal(false)}
          onAddLink={addLink}
          categories={categories.filter((cat) => cat !== "all")}
        />
      )}

      {showCreateRoomModal && (
        <CreateRoomModal onClose={() => setShowCreateRoomModal(false)} />
      )}

      {showJoinRoomModal && (
        <JoinRoomModal onClose={() => setShowJoinRoomModal(false)} />
      )}

      <ToastContainer />
    </div>
  );
}

function AppContent() {
  const { loading, isAuthenticated } = useAuth();

  // Show loading screen
  if (loading) {
    return (
      <div className="loading-screen">
        <div className="loading-spinner"></div>
        <p>Loading BrainClear...</p>
      </div>
    );
  }

  // Show auth page if not authenticated
  if (!isAuthenticated) {
    return <AuthPage />;
  }

  return (
    <RoomProvider>
      <AppWithRooms />
    </RoomProvider>
  );
}

function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}

export default App;
