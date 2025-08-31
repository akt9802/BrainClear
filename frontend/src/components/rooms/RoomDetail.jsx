import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useRoom } from "../../contexts/RoomContext";
import {
  Users,
  Settings,
  Copy,
  ExternalLink,
  Crown,
  Shield,
  Calendar,
  Globe,
  Lock,
  ArrowLeft,
  UserCheck,
  UserX,
  Trash2,
  Edit3,
  Share2,
  Send,
  MessageCircle,
  Smile,
  Paperclip,
  Phone,
  Video,
} from "lucide-react";

const RoomDetail = () => {
  const { roomName } = useParams();
  const navigate = useNavigate();
  const { loading } = useRoom();
  const [room, setRoom] = useState(null);
  const [showInviteCode, setShowInviteCode] = useState(false);
  const [inviteCode, setInviteCode] = useState("");
  const [roomLoading, setRoomLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("tasks");

  // Mock data for tabs
  const mockTasks = [
    {
      id: 1,
      title: "Setup project repository",
      completed: true,
      priority: "high",
      assignee: "John Smith",
    },
    {
      id: 2,
      title: "Design user interface mockups",
      completed: false,
      priority: "medium",
      assignee: "Sarah Johnson",
    },
    {
      id: 3,
      title: "Implement authentication system",
      completed: false,
      priority: "high",
      assignee: "Mike Wilson",
    },
    {
      id: 4,
      title: "Write API documentation",
      completed: false,
      priority: "low",
      assignee: "Emily Davis",
    },
    {
      id: 5,
      title: "Setup CI/CD pipeline",
      completed: true,
      priority: "medium",
      assignee: "Alex Chen",
    },
  ];

  const mockLinks = [
    {
      id: 1,
      title: "Project Requirements",
      url: "https://docs.google.com/document/project-req",
      category: "Documentation",
    },
    {
      id: 2,
      title: "Design System",
      url: "https://figma.com/design-system",
      category: "Design",
    },
    {
      id: 3,
      title: "API Reference",
      url: "https://api.project.com/docs",
      category: "Development",
    },
    {
      id: 4,
      title: "Team Meeting Notes",
      url: "https://notion.so/meeting-notes",
      category: "Documentation",
    },
  ];

  const mockActivity = [
    {
      id: 1,
      user: "John Smith",
      action: "created task",
      item: "Setup project repository",
      time: "2 hours ago",
    },
    {
      id: 2,
      user: "Sarah Johnson",
      action: "completed task",
      item: "Design user interface mockups",
      time: "4 hours ago",
    },
    {
      id: 3,
      user: "Mike Wilson",
      action: "joined room",
      item: "",
      time: "1 day ago",
    },
    {
      id: 4,
      user: "Emily Davis",
      action: "added link",
      item: "API Reference",
      time: "2 days ago",
    },
  ];

  useEffect(() => {
    // For now, use hardcoded room data
    const mockRoom = {
      _id: "room-123",
      name: roomName?.replace(/-/g, " ") || "Project Alpha",
      description:
        "A collaborative space for our main project development. Here we share ideas, track progress, and coordinate tasks.",
      category: "Development",
      isPublic: false,
      maxMembers: 10,
      memberCount: 5,
      status: "active",
      userRole: "owner",
      createdAt: "2024-01-15T10:30:00Z",
      tags: ["project", "development", "collaboration", "frontend"],
      members: [
        {
          user: { _id: "user1", name: "John Smith", email: "john@example.com" },
          role: "owner",
          joinedAt: "2024-01-15T10:30:00Z",
        },
        {
          user: {
            _id: "user2",
            name: "Sarah Johnson",
            email: "sarah@example.com",
          },
          role: "admin",
          joinedAt: "2024-01-16T14:20:00Z",
        },
        {
          user: {
            _id: "user3",
            name: "Mike Wilson",
            email: "mike@example.com",
          },
          role: "member",
          joinedAt: "2024-01-18T09:15:00Z",
        },
        {
          user: {
            _id: "user4",
            name: "Emily Davis",
            email: "emily@example.com",
          },
          role: "member",
          joinedAt: "2024-01-20T16:45:00Z",
        },
        {
          user: { _id: "user5", name: "Alex Chen", email: "alex@example.com" },
          role: "member",
          joinedAt: "2024-01-22T11:30:00Z",
        },
      ],
    };

    setRoom(mockRoom);
    setRoomLoading(false);
  }, [roomName]);

  const handleGetInviteCode = async () => {
    if (!room) return;

    // For now, use a mock invite code
    const mockInviteCode =
      "ALPHA-" + Math.random().toString(36).substr(2, 6).toUpperCase();
    setInviteCode(mockInviteCode);
    setShowInviteCode(true);
  };

  const copyInviteCode = () => {
    navigator.clipboard.writeText(inviteCode);
    if (window.showToast) {
      window.showToast("Invite code copied to clipboard!", "success");
    }
    setTimeout(() => setShowInviteCode(false), 2000);
  };

  const copyInviteLink = () => {
    const inviteLink = `${window.location.origin}/join/${inviteCode}`;
    navigator.clipboard.writeText(inviteLink);
    if (window.showToast) {
      window.showToast("Invite link copied to clipboard!", "success");
    }
  };

  const getRoleIcon = (role) => {
    switch (role) {
      case "owner":
        return <Crown size={18} className="role-icon owner" />;
      case "admin":
        return <Shield size={18} className="role-icon admin" />;
      default:
        return <UserCheck size={18} className="role-icon member" />;
    }
  };

  const getRoleBadge = (role) => {
    const roleConfig = {
      owner: { label: "Owner", className: "role-badge owner" },
      admin: { label: "Admin", className: "role-badge admin" },
      member: { label: "Member", className: "role-badge member" },
    };
    return roleConfig[role] || roleConfig.member;
  };

  if (loading || roomLoading) {
    return (
      <div className="room-detail">
        <div className="loading-container">
          <div className="loading-spinner"></div>
          <p>Loading room details...</p>
        </div>
      </div>
    );
  }

  if (!room) {
    return (
      <div className="room-detail">
        <div className="room-not-found">
          <Users size={64} className="not-found-icon" />
          <h2>Room Not Found</h2>
          <p>
            The room you're looking for doesn't exist or you don't have access
            to it.
          </p>
          <button
            className="btn btn-primary"
            onClick={() => navigate("/rooms")}
          >
            <ArrowLeft size={16} />
            Back to Rooms
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="room-detail">
      {/* Header */}
      <div className="room-header">
        <div className="header-top">
          <button
            className="back-btn"
            onClick={() => navigate("/rooms")}
            title="Back to rooms"
          >
            <ArrowLeft size={20} />
          </button>
          <div className="room-title-section">
            <h1 className="room-title">{room.name}</h1>
            <div className="room-meta">
              {room.isPublic ? (
                <span className="visibility-badge public">
                  <Globe size={14} />
                  Public
                </span>
              ) : (
                <span className="visibility-badge private">
                  <Lock size={14} />
                  Private
                </span>
              )}
              <span className="member-count">
                <Users size={14} />
                {room.memberCount}{" "}
                {room.memberCount === 1 ? "member" : "members"}
              </span>
              {getRoleIcon(room.userRole)}
              <span className={getRoleBadge(room.userRole).className}>
                {getRoleBadge(room.userRole).label}
              </span>
            </div>
          </div>
          <div className="room-actions">
            {(room.userRole === "owner" || room.userRole === "admin") && (
              <>
                <button
                  className="btn btn-outline"
                  onClick={handleGetInviteCode}
                  title="Get invite code"
                >
                  <Share2 size={16} />
                  Share
                </button>
                <button className="btn btn-outline" title="Room settings">
                  <Settings size={16} />
                  Settings
                </button>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Room Description */}
      {room.description && (
        <div className="room-description-card">
          <p className="room-description">{room.description}</p>
        </div>
      )}

      {/* Room Info Cards */}
      <div className="room-info-grid">
        {/* Basic Info Card */}
        <div className="info-card">
          <h3 className="card-title">
            <Settings size={18} />
            Room Information
          </h3>
          <div className="info-list">
            <div className="info-item">
              <label>Category:</label>
              <span className="category-tag">{room.category}</span>
            </div>
            <div className="info-item">
              <label>Max Members:</label>
              <span>{room.maxMembers}</span>
            </div>
            <div className="info-item">
              <label>Created:</label>
              <span>
                <Calendar size={14} />
                {new Date(room.createdAt).toLocaleDateString()}
              </span>
            </div>
            <div className="info-item">
              <label>Status:</label>
              <span className={`status-badge ${room.status}`}>
                {room.status}
              </span>
            </div>
          </div>
        </div>

        {/* Members Card */}
        <div className="info-card">
          <h3 className="card-title">
            <Users size={18} />
            Members ({room.memberCount})
          </h3>
          <div className="members-list">
            {room.members?.map((member, index) => (
              <div key={member.user || index} className="member-item">
                <div className="member-avatar">
                  {member.user?.name?.charAt(0).toUpperCase() || "U"}
                </div>
                <div className="member-info">
                  <span className="member-name">
                    {member.user?.name || "Unknown User"}
                  </span>
                  <span className={getRoleBadge(member.role).className}>
                    {getRoleBadge(member.role).label}
                  </span>
                </div>
                <div className="member-joined">
                  {new Date(member.joinedAt).toLocaleDateString()}
                </div>
              </div>
            )) || (
              <div className="no-members">
                <p>Member details not available</p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Tags */}
      {room.tags && room.tags.length > 0 && (
        <div className="room-tags-section">
          <h3>Tags</h3>
          <div className="room-tags">
            {room.tags.map((tag, index) => (
              <span key={index} className="tag">
                {tag}
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Room Content Area */}
      <div className="room-content-area">
        <div className="content-tabs">
          <button
            className={`tab-btn ${activeTab === "tasks" ? "active" : ""}`}
            onClick={() => setActiveTab("tasks")}
          >
            Tasks ({mockTasks.length})
          </button>
          <button
            className={`tab-btn ${activeTab === "links" ? "active" : ""}`}
            onClick={() => setActiveTab("links")}
          >
            Links ({mockLinks.length})
          </button>
          <button
            className={`tab-btn ${activeTab === "activity" ? "active" : ""}`}
            onClick={() => setActiveTab("activity")}
          >
            Activity
          </button>
        </div>

        <div className="content-panel">
          {activeTab === "tasks" && (
            <div className="tasks-content">
              <div className="content-header">
                <h3>Room Tasks</h3>
                <button className="btn btn-primary btn-sm">
                  <Edit3 size={14} />
                  Add Task
                </button>
              </div>
              <div className="content-list">
                {mockTasks.map((task) => (
                  <div
                    key={task.id}
                    className={`content-item task-item ${
                      task.completed ? "completed" : ""
                    }`}
                  >
                    <div className="item-checkbox">
                      <input
                        type="checkbox"
                        checked={task.completed}
                        onChange={() => {}}
                      />
                    </div>
                    <div className="item-content">
                      <div className="item-title">{task.title}</div>
                      <div className="item-meta">
                        <span className={`priority-badge ${task.priority}`}>
                          {task.priority}
                        </span>
                        <span className="assignee">
                          <UserCheck size={12} />
                          {task.assignee}
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === "links" && (
            <div className="links-content">
              <div className="content-header">
                <h3>Room Links</h3>
                <button className="btn btn-primary btn-sm">
                  <ExternalLink size={14} />
                  Add Link
                </button>
              </div>
              <div className="content-list">
                {mockLinks.map((link) => (
                  <div key={link.id} className="content-item link-item">
                    <div className="link-icon">
                      <ExternalLink size={16} />
                    </div>
                    <div className="item-content">
                      <div className="item-title">
                        <a
                          href={link.url}
                          target="_blank"
                          rel="noopener noreferrer"
                        >
                          {link.title}
                        </a>
                      </div>
                      <div className="item-meta">
                        <span className="category-tag">{link.category}</span>
                        <span className="link-url">{link.url}</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === "activity" && (
            <div className="activity-content">
              <div className="content-header">
                <h3>Recent Activity</h3>
              </div>
              <div className="content-list">
                {mockActivity.map((activity) => (
                  <div key={activity.id} className="content-item activity-item">
                    <div className="activity-avatar">
                      {activity.user.charAt(0).toUpperCase()}
                    </div>
                    <div className="item-content">
                      <div className="activity-text">
                        <strong>{activity.user}</strong> {activity.action}
                        {activity.item && <em> "{activity.item}"</em>}
                      </div>
                      <div className="activity-time">{activity.time}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Invite Code Modal */}
      {showInviteCode && (
        <div className="modal-overlay" onClick={() => setShowInviteCode(false)}>
          <div className="invite-modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>Share Room</h3>
              <button
                onClick={() => setShowInviteCode(false)}
                className="close-btn"
              >
                ×
              </button>
            </div>
            <div className="modal-content">
              <div className="invite-section">
                <label>Invite Code</label>
                <div className="invite-code-display">
                  <code>{inviteCode}</code>
                  <button
                    className="btn-icon"
                    onClick={copyInviteCode}
                    title="Copy invite code"
                  >
                    <Copy size={16} />
                  </button>
                </div>
              </div>

              <div className="invite-section">
                <label>Invite Link</label>
                <div className="invite-link-display">
                  <input
                    type="text"
                    value={`${window.location.origin}/join/${inviteCode}`}
                    readOnly
                    className="invite-link-input"
                  />
                  <button
                    className="btn-icon"
                    onClick={copyInviteLink}
                    title="Copy invite link"
                  >
                    <ExternalLink size={16} />
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default RoomDetail;
