import { useState } from "react";
import {
  ExternalLink,
  Edit,
  Trash2,
  Folder,
  Link as LinkIcon,
} from "lucide-react";
import { format } from "date-fns";
import LinkItem from "./LinkItem";

const LinkManager = ({
  links = [],
  filteredLinks = [],
  onUpdateLink,
  onDeleteLink,
}) => {
  const [editingLink, setEditingLink] = useState(null);

  // Use filteredLinks if available, otherwise fallback to links
  const linkList = filteredLinks.length > 0 ? filteredLinks : links;

  const sortedLinks = [...linkList].sort((a, b) => {
    // Sort by favorite status first
    if (a.isFavorite !== b.isFavorite) {
      return b.isFavorite ? 1 : -1;
    }

    // Then by creation date
    return new Date(b.createdAt) - new Date(a.createdAt);
  });

  const handleEditLink = (link) => {
    setEditingLink(link);
  };

  const handleSaveEdit = (linkId, updates) => {
    onUpdateLink(linkId, updates);
    setEditingLink(null);
  };

  const getDomainFromUrl = (url) => {
    try {
      const domain = new URL(url).hostname.replace("www.", "");
      return domain;
    } catch {
      return "Invalid URL";
    }
  };

  if (linkList.length === 0) {
    return (
      <div className="empty-state">
        <LinkIcon size={48} className="empty-icon" />
        <h3>No links yet</h3>
        <p>Add your first important link to get started!</p>
      </div>
    );
  }

  return (
    <div className="link-list">
      <div className="list-header">
        <h2>Links ({linkList.length} total)</h2>
      </div>

      <div className="links-container">
        {sortedLinks.map((link) => (
          <LinkItem
            key={link._id}
            link={link}
            isEditing={editingLink?._id === link._id}
            onEdit={handleEditLink}
            onSave={handleSaveEdit}
            onCancel={() => setEditingLink(null)}
            onDelete={onDeleteLink}
            getDomainFromUrl={getDomainFromUrl}
          />
        ))}
      </div>
    </div>
  );
};

export default LinkManager;
