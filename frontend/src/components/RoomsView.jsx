import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useRoom } from "../contexts/RoomContext";
import { showSuccess, showError, showInfo } from "../utils/toast";
import {
  Users,
  Plus,
  LogIn,
  Settings,
  Copy,
  ExternalLink,
  Crown,
  UserX,
  Trash2,
} from "lucide-react";

const RoomsView = ({ onCreateRoom, onJoinRoom }) => {
  const navigate = useNavigate();
  const {
    rooms,
    currentRoom,
    loading,
    selectRoom,
    leaveRoom,
    deleteRoom,
    getRoomInvite,
  } = useRoom();
  const [showInviteCode, setShowInviteCode] = useState(null);
  const [inviteCode, setInviteCode] = useState("");

  const handleRoomClick = (room) => {
    const roomSlug = room.name.toLowerCase().replace(/\s+/g, "-");
    navigate(`/room/${roomSlug}`);
  };

  const handleRoomSelect = async (roomId) => {
    const result = await selectRoom(roomId);
    if (result.success) {
      showInfo(`Selected room: ${result.room.name}`);
      console.log("Selected room:", result.room);
    } else {
      showError("Failed to select room");
    }
  };

  const handleLeaveRoom = async (roomId, roomName) => {
    if (window.confirm(`Are you sure you want to leave "${roomName}"?`)) {
      const result = await leaveRoom(roomId);
      if (result.success) {
        showSuccess(`Left room "${roomName}"`);
      } else {
        showError("Failed to leave room");
      }
    }
  };

  const handleDeleteRoom = async (roomId, roomName) => {
    if (
      window.confirm(
        `Are you sure you want to delete "${roomName}"? This action cannot be undone.`
      )
    ) {
      const result = await deleteRoom(roomId);
      if (result.success) {
        showSuccess(`Deleted room "${roomName}"`);
      } else {
        showError("Failed to delete room");
      }
    }
  };

  const handleGetInviteCode = async (roomId) => {
    const result = await getRoomInvite(roomId);
    if (result.success) {
      setInviteCode(result.data.inviteCode);
      setShowInviteCode(roomId);
    }
  };

  const copyInviteCode = () => {
    navigator.clipboard.writeText(inviteCode);
    showSuccess("Invite code copied to clipboard!");
    setTimeout(() => setShowInviteCode(null), 2000);
  };

  const formatMemberCount = (count) => {
    return count === 1 ? "1 member" : `${count} members`;
  };

  const getRoleIcon = (role) => {
    switch (role) {
      case "owner":
        return <Crown size={16} className="text-yellow-500" />;
      case "admin":
        return <Settings size={16} className="text-blue-500" />;
      default:
        return <Users size={16} className="text-gray-500" />;
    }
  };

  if (loading) {
    return (
      <div className="rooms-view">
        <div className="loading-container">
          <div className="loading-spinner"></div>
          <p>Loading rooms...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="rooms-view">
      <div className="rooms-header">
        <div className="header-content">
          <h1 className="page-title">
            <Users size={24} />
            My Rooms
          </h1>
          <div className="header-actions">
            <button className="btn btn-outline" onClick={onJoinRoom}>
              <LogIn size={16} />
              Join Room
            </button>
            <button className="btn btn-primary" onClick={onCreateRoom}>
              <Plus size={16} />
              Create Room
            </button>
          </div>
        </div>
      </div>

      <div className="rooms-content">
        {rooms.length === 0 ? (
          <div className="empty-state">
            <Users size={64} className="empty-icon" />
            <h3>No rooms yet</h3>
            <p>
              Create your first room or join an existing one to get started with
              collaborative work.
            </p>
            <div className="empty-actions">
              <button className="btn btn-primary" onClick={onCreateRoom}>
                <Plus size={16} />
                Create Room
              </button>
              <button className="btn btn-outline" onClick={onJoinRoom}>
                <LogIn size={16} />
                Join Room
              </button>
            </div>
          </div>
        ) : (
          <div className="rooms-grid">
            {rooms.map((room) => (
              <div
                key={room._id}
                className={`room-card ${
                  currentRoom?._id === room._id ? "active" : ""
                }`}
              >
                <div className="room-header">
                  <div className="room-info">
                    <h3 className="room-name">{room.name}</h3>
                    <div className="room-meta">
                      {getRoleIcon(room.userRole)}
                      <span className="room-role">{room.userRole}</span>
                      <span className="room-members">
                        {formatMemberCount(room.memberCount || 0)}
                      </span>
                    </div>
                  </div>
                  <div className="room-actions">
                    {(room.userRole === "owner" ||
                      room.userRole === "admin") && (
                      <button
                        className="btn-icon"
                        onClick={() => handleGetInviteCode(room._id)}
                        title="Get invite code"
                      >
                        <ExternalLink size={16} />
                      </button>
                    )}
                    {room.userRole === "owner" ? (
                      <button
                        className="btn-icon btn-danger"
                        onClick={() => handleDeleteRoom(room._id, room.name)}
                        title="Delete room"
                      >
                        <Trash2 size={16} />
                      </button>
                    ) : (
                      <button
                        className="btn-icon btn-danger"
                        onClick={() => handleLeaveRoom(room._id, room.name)}
                        title="Leave room"
                      >
                        <UserX size={16} />
                      </button>
                    )}
                  </div>
                </div>

                {room.description && (
                  <p className="room-description">{room.description}</p>
                )}

                <div className="room-tags">
                  {room.category && (
                    <span className="tag tag-category">{room.category}</span>
                  )}
                  {room.tags?.map((tag) => (
                    <span key={tag} className="tag">
                      {tag}
                    </span>
                  ))}
                </div>

                <div className="room-footer">
                  <button
                    className="btn btn-primary"
                    onClick={() => handleRoomClick(room)}
                  >
                    View Room
                  </button>
                  <button
                    className={`btn btn-outline ${
                      currentRoom?._id === room._id ? "active" : ""
                    }`}
                    onClick={() => handleRoomSelect(room._id)}
                  >
                    {currentRoom?._id === room._id ? "Selected" : "Select"}
                  </button>
                </div>

                {showInviteCode === room._id && (
                  <div className="invite-code-popup">
                    <div className="invite-code-content">
                      <p>Invite code:</p>
                      <div className="invite-code-display">
                        <code>{inviteCode}</code>
                        <button
                          className="btn-icon"
                          onClick={copyInviteCode}
                          title="Copy to clipboard"
                        >
                          <Copy size={16} />
                        </button>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      {currentRoom && (
        <div className="current-room-info">
          <div className="current-room-banner">
            <div className="current-room-content">
              <Users size={20} />
              <span>
                Currently in: <strong>{currentRoom.name}</strong>
              </span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default RoomsView;
