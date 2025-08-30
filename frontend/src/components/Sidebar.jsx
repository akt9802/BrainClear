import { CheckSquare, Link, Folder, Home, Users } from "lucide-react";

const Sidebar = ({
  activeView,
  setActiveView,
  categories,
  selectedCategory,
  setSelectedCategory,
  taskCount,
  linkCount,
  roomCount,
}) => {
  return (
    <aside className="sidebar">
      <nav className="sidebar-nav">
        <button
          className={`nav-item ${activeView === "tasks" ? "active" : ""}`}
          onClick={() => setActiveView("tasks")}
        >
          <CheckSquare size={20} />
          <span>Tasks</span>
          <span className="count">{taskCount}</span>
        </button>

        <button
          className={`nav-item ${activeView === "links" ? "active" : ""}`}
          onClick={() => setActiveView("links")}
        >
          <Link size={20} />
          <span>Links</span>
          <span className="count">{linkCount}</span>
        </button>

        <button
          className={`nav-item ${activeView === "rooms" ? "active" : ""}`}
          onClick={() => setActiveView("rooms")}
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
