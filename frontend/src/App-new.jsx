import {
  BrowserRouter as Router,
  Routes,
  Route,
  Navigate,
} from "react-router-dom";
import "./App.css";
import { AuthProvider, useAuth } from "./contexts/AuthContext";
import { RoomProvider } from "./contexts/RoomContext";
import AuthPage from "./components/auth/AuthPage";
import DashboardLayout from "./components/DashboardLayout";
import TaskList from "./components/TaskList";
import LinkManager from "./components/LinkManager";
import RoomsView from "./components/RoomsView";
import RoomDetail from "./components/rooms/RoomDetail";
import ToastContainer from "./components/ToastContainer";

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
      <Router>
        <Routes>
          <Route
            path="/"
            element={
              <DashboardLayout>
                {({ isLoading, filteredTasks, updateTask, deleteTask }) =>
                  isLoading ? (
                    <div className="loading-container">
                      <div className="loading-spinner"></div>
                      <p>Loading...</p>
                    </div>
                  ) : (
                    <TaskList
                      tasks={filteredTasks}
                      onUpdateTask={updateTask}
                      onDeleteTask={deleteTask}
                    />
                  )
                }
              </DashboardLayout>
            }
          />

          <Route
            path="/tasks"
            element={
              <DashboardLayout>
                {({ isLoading, filteredTasks, updateTask, deleteTask }) =>
                  isLoading ? (
                    <div className="loading-container">
                      <div className="loading-spinner"></div>
                      <p>Loading...</p>
                    </div>
                  ) : (
                    <TaskList
                      tasks={filteredTasks}
                      onUpdateTask={updateTask}
                      onDeleteTask={deleteTask}
                    />
                  )
                }
              </DashboardLayout>
            }
          />

          <Route
            path="/links"
            element={
              <DashboardLayout>
                {({ isLoading, filteredLinks, updateLink, deleteLink }) =>
                  isLoading ? (
                    <div className="loading-container">
                      <div className="loading-spinner"></div>
                      <p>Loading...</p>
                    </div>
                  ) : (
                    <LinkManager
                      links={filteredLinks}
                      onUpdateLink={updateLink}
                      onDeleteLink={deleteLink}
                    />
                  )
                }
              </DashboardLayout>
            }
          />

          <Route
            path="/rooms"
            element={
              <DashboardLayout>
                {({ onCreateRoom, onJoinRoom }) => (
                  <RoomsView
                    onCreateRoom={onCreateRoom}
                    onJoinRoom={onJoinRoom}
                  />
                )}
              </DashboardLayout>
            }
          />

          <Route path="/room/:roomName" element={<RoomDetail />} />

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
        <ToastContainer />
      </Router>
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
