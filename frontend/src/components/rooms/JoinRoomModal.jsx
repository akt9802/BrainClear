import { useState } from "react";
import { X, Hash, Users, Copy, Check } from "lucide-react";
import { useRoom } from "../../contexts/RoomContext";
import { showSuccess, showError } from "../../utils/toast";

const JoinRoomModal = ({ onClose }) => {
  const { joinRoom, loading } = useRoom();
  const [inviteCode, setInviteCode] = useState("");
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!inviteCode.trim()) {
      setError("Please enter an invite code");
      return;
    }

    setError("");
    const result = await joinRoom(inviteCode.trim());

    if (result.success) {
      showSuccess(`Successfully joined "${result.room.name}"!`);
      onClose();
    } else {
      const errorMsg =
        result.error || "Failed to join room. Please check the invite code.";
      setError(errorMsg);
      showError(errorMsg);
    }
  };

  const handleClose = () => {
    if (!loading) {
      onClose();
    }
  };

  const copyToClipboard = (text) => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="modal-overlay" onClick={handleClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2>Join a Room</h2>
          <button
            onClick={handleClose}
            className="close-button"
            disabled={loading}
          >
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="modal-form">
          <div className="form-group">
            <label htmlFor="inviteCode">
              <Hash size={16} />
              Invite Code *
            </label>
            <input
              type="text"
              id="inviteCode"
              value={inviteCode}
              onChange={(e) => {
                setInviteCode(e.target.value.toUpperCase());
                if (error) setError("");
              }}
              placeholder="Enter invite code (e.g., ABC12345)"
              className="auth-input"
              required
              disabled={loading}
              maxLength="8"
              style={{ textTransform: "uppercase" }}
            />
            {error && <span className="error-text">{error}</span>}
            <small className="help-text">
              Enter the 8-character invite code provided by the room owner
            </small>
          </div>

          <div className="info-box">
            <h4>How to get an invite code?</h4>
            <ul>
              <li>Ask the room owner to share the invite link or code</li>
              <li>Look for public rooms in the room browser</li>
              <li>Check your email for room invitations</li>
            </ul>
          </div>

          <div className="modal-actions">
            <button
              type="button"
              onClick={handleClose}
              className="cancel-button"
              disabled={loading}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="submit-button"
              disabled={loading || !inviteCode.trim()}
            >
              {loading ? "Joining..." : "Join Room"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default JoinRoomModal;
