import { useState, useEffect, useCallback } from "react";
import { useLocation } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";
import { useRoom } from "../contexts/RoomContext";
import { tasksAPI, linksAPI } from "../services/api";
import Header from "./Header";
import Sidebar from "./Sidebar";
import AddTaskModal from "./AddTaskModal";
import AddLinkModal from "./AddLinkModal";
import CreateRoomModal from "./rooms/CreateRoomModal";
import JoinRoomModal from "./rooms/JoinRoomModal";

const DashboardLayout = ({ children }) => {
  const { user, isAuthenticated } = useAuth();
  const { rooms } = useRoom();
  const location = useLocation();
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

  // Set active view based on current route
  useEffect(() => {
    const path = location.pathname;
    if (path === "/tasks" || path === "/") {
      setActiveView("tasks");
    } else if (path === "/links") {
      setActiveView("links");
    } else if (path === "/rooms" || path.startsWith("/room/")) {
      setActiveView("rooms");
    }
  }, [location.pathname]);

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
  }, [isAuthenticated, loadTasks, loadLinks]);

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
          {children({
            isLoading,
            filteredTasks,
            filteredLinks,
            updateTask,
            deleteTask,
            updateLink,
            deleteLink,
            onCreateRoom: () => setShowCreateRoomModal(true),
            onJoinRoom: () => setShowJoinRoomModal(true),
          })}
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
    </div>
  );
};

export default DashboardLayout;
