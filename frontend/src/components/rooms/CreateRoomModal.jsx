import { useState } from "react";
import { X, Users, Hash, Globe, Lock, Tag, Settings } from "lucide-react";
import { useRoom } from "../../contexts/RoomContext";
import { showSuccess, showError } from "../../utils/toast";

const CreateRoomModal = ({ onClose }) => {
  const { createRoom, loading } = useRoom();
  const [formData, setFormData] = useState({
    name: "",
    description: "",
    isPublic: false,
    maxMembers: 50,
    category: "other",
    tags: [],
  });
  const [tagInput, setTagInput] = useState("");
  const [errors, setErrors] = useState({});

  const categories = [
    { value: "work", label: "Work", icon: "💼" },
    { value: "personal", label: "Personal", icon: "👤" },
    { value: "study", label: "Study", icon: "📚" },
    { value: "project", label: "Project", icon: "🚀" },
    { value: "team", label: "Team", icon: "👥" },
    { value: "other", label: "Other", icon: "📁" },
  ];

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));

    // Clear error for this field
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: "" }));
    }
  };

  const handleAddTag = () => {
    if (tagInput.trim() && formData.tags.length < 5) {
      const newTag = tagInput.trim();
      if (!formData.tags.includes(newTag)) {
        setFormData((prev) => ({
          ...prev,
          tags: [...prev.tags, newTag],
        }));
        setTagInput("");
      }
    }
  };

  const handleRemoveTag = (tagToRemove) => {
    setFormData((prev) => ({
      ...prev,
      tags: prev.tags.filter((tag) => tag !== tagToRemove),
    }));
  };

  const handleKeyPress = (e) => {
    if (e.key === "Enter") {
      e.preventDefault();
      handleAddTag();
    }
  };

  const validateForm = () => {
    const newErrors = {};

    if (!formData.name.trim()) {
      newErrors.name = "Room name is required";
    } else if (formData.name.length > 50) {
      newErrors.name = "Room name cannot exceed 50 characters";
    }

    if (formData.description && formData.description.length > 200) {
      newErrors.description = "Description cannot exceed 200 characters";
    }

    if (formData.maxMembers < 2 || formData.maxMembers > 100) {
      newErrors.maxMembers = "Max members must be between 2 and 100";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validateForm()) {
      return;
    }

    const result = await createRoom(formData);

    if (result.success) {
      showSuccess(`Room "${formData.name}" created successfully!`);

      // Reset form
      setFormData({
        name: "",
        description: "",
        isPublic: false,
        maxMembers: 50,
        category: "other",
        tags: [],
      });
      setTagInput("");
      setErrors({});

      // Close modal
      onClose();
    } else {
      showError(result.error || "Failed to create room. Please try again.");
    }
  };

  const handleClose = () => {
    if (!loading) {
      onClose();
    }
  };

  return (
    <div className="modal-overlay" onClick={handleClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2>Create New Room</h2>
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
            <label htmlFor="name">
              <Hash size={16} />
              Room Name *
            </label>
            <input
              type="text"
              id="name"
              name="name"
              value={formData.name}
              onChange={handleChange}
              placeholder="Enter room name"
              className="auth-input"
              required
              disabled={loading}
            />
            {errors.name && <span className="error-text">{errors.name}</span>}
          </div>

          <div className="form-group">
            <label htmlFor="description">
              <Settings size={16} />
              Description
            </label>
            <textarea
              id="description"
              name="description"
              value={formData.description}
              onChange={handleChange}
              placeholder="Describe what this room is for..."
              className="auth-input"
              rows="3"
              disabled={loading}
            />
            {errors.description && (
              <span className="error-text">{errors.description}</span>
            )}
          </div>

          <div className="form-row">
            <div className="form-group">
              <label htmlFor="category">
                <Tag size={16} />
                Category
              </label>
              <select
                id="category"
                name="category"
                value={formData.category}
                onChange={handleChange}
                className="auth-input"
                disabled={loading}
              >
                {categories.map((category) => (
                  <option key={category.value} value={category.value}>
                    {category.icon} {category.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label htmlFor="maxMembers">
                <Users size={16} />
                Max Members
              </label>
              <input
                type="number"
                id="maxMembers"
                name="maxMembers"
                value={formData.maxMembers}
                onChange={handleChange}
                min="2"
                max="100"
                className="auth-input"
                disabled={loading}
              />
              {errors.maxMembers && (
                <span className="error-text">{errors.maxMembers}</span>
              )}
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="tags">
              <Tag size={16} />
              Tags (optional)
            </label>
            <div className="tag-input-container">
              <input
                type="text"
                value={tagInput}
                onChange={(e) => setTagInput(e.target.value)}
                onKeyPress={handleKeyPress}
                placeholder="Add tags..."
                className="auth-input"
                disabled={loading || formData.tags.length >= 5}
              />
              <button
                type="button"
                onClick={handleAddTag}
                className="add-tag-button"
                disabled={
                  loading || !tagInput.trim() || formData.tags.length >= 5
                }
              >
                Add
              </button>
            </div>
            {formData.tags.length > 0 && (
              <div className="tags-container">
                {formData.tags.map((tag) => (
                  <span key={tag} className="tag">
                    {tag}
                    <button
                      type="button"
                      onClick={() => handleRemoveTag(tag)}
                      className="remove-tag"
                      disabled={loading}
                    >
                      ×
                    </button>
                  </span>
                ))}
              </div>
            )}
            <small className="help-text">
              Maximum 5 tags, press Enter to add
            </small>
          </div>

          <div className="form-group">
            <label className="checkbox-label">
              <input
                type="checkbox"
                name="isPublic"
                checked={formData.isPublic}
                onChange={handleChange}
                disabled={loading}
              />
              <span className="checkmark"></span>
              <Globe size={16} />
              Make this room public
            </label>
            <small className="help-text">
              Public rooms can be discovered by other users
            </small>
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
              disabled={loading || !formData.name.trim()}
            >
              {loading ? "Creating..." : "Create Room"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default CreateRoomModal;
