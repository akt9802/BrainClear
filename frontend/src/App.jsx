import React from "react";
import {
  BrowserRouter as Router,
  Routes,
  Route,
  Navigate,
} from "react-router-dom";
import { AuthProvider } from "./contexts/AuthContext";
import { RoomProvider } from "./contexts/RoomContext";
import AuthPage from "./components/auth/AuthPage";
import DashboardLayout from "./components/DashboardLayout";
import TaskList from "./components/TaskList";
import LinkManager from "./components/LinkManager";
import RoomsView from "./components/RoomsView";
import RoomDetail from "./components/rooms/RoomDetail";
import ToastContainer from "./components/ToastContainer";
import "./App.css";

function App() {
  return (
    <AuthProvider>
      <RoomProvider>
        <Router>
          <div className="app">
            <Routes>
              {/* Auth Route */}
              <Route path="/auth" element={<AuthPage />} />

              {/* Dashboard Routes */}
              <Route
                path="/"
                element={
                  <DashboardLayout>
                    {(props) => <TaskList {...props} />}
                  </DashboardLayout>
                }
              />

              <Route
                path="/tasks"
                element={
                  <DashboardLayout>
                    {(props) => <TaskList {...props} />}
                  </DashboardLayout>
                }
              />

              <Route
                path="/links"
                element={
                  <DashboardLayout>
                    {(props) => <LinkManager {...props} />}
                  </DashboardLayout>
                }
              />

              <Route
                path="/rooms"
                element={
                  <DashboardLayout>
                    {(props) => <RoomsView {...props} />}
                  </DashboardLayout>
                }
              />

              <Route
                path="/room/:roomName"
                element={
                  <DashboardLayout>
                    {(props) => <RoomDetail {...props} />}
                  </DashboardLayout>
                }
              />

              {/* Catch all route - redirect to home */}
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>

            <ToastContainer />
          </div>
        </Router>
      </RoomProvider>
    </AuthProvider>
  );
}

export default App;
