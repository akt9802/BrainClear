import { CheckSquare, Link, Folder, Home, Users } from "lucide-react";
import { useNavigate, useLocation } from "react-router-dom";

const Sidebar = ({
  categories,
  selectedCategory,
  setSelectedCategory,
  taskCount,
  linkCount,
  roomCount,
}) => {
  const navigate = useNavigate();
  const location = useLocation();

  const isActive = (path) => {
    if (
      path === "/tasks" &&
      (location.pathname === "/" || location.pathname === "/tasks")
    ) {
      return true;
    }
    if (path === "/rooms" && location.pathname.startsWith("/room")) {
      return true;
    }
    return location.pathname === path;
  };

  return (
    <aside className="sidebar">
      <nav className="sidebar-nav">
        <button
          className={`nav-item ${isActive("/tasks") ? "active" : ""}`}
          onClick={() => navigate("/tasks")}
        >
          <CheckSquare size={20} />
          <span>Tasks</span>
          <span className="count">{taskCount}</span>
        </button>

        <button
          className={`nav-item ${isActive("/links") ? "active" : ""}`}
          onClick={() => navigate("/links")}
        >
          <Link size={20} />
          <span>Links</span>
          <span className="count">{linkCount}</span>
        </button>

        <button
          className={`nav-item ${isActive("/rooms") ? "active" : ""}`}
          onClick={() => navigate("/rooms")}
        >
          <Users size={20} />
          <span>Rooms</span>
          <span className="count">{roomCount}</span>
        </button>
      </nav>

      <div className="categories-section">
        <h3 className="section-title">
          <Folder size={16} />
          Categories
        </h3>
        <div className="category-list">
          {categories.map((category) => (
            <button
              key={category}
              className={`category-item ${
                selectedCategory === category ? "active" : ""
              }`}
              onClick={() => setSelectedCategory(category)}
            >
              {category === "all" ? <Home size={16} /> : <Folder size={16} />}
              <span>{category === "all" ? "All Items" : category}</span>
            </button>
          ))}
        </div>
      </div>
    </aside>
  );
};

export default Sidebar;
