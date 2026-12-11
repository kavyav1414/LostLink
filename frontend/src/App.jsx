
import { useState, useEffect } from "react";
import "./App.css";

const API = "https://lostlink-hbjz.onrender.com/api/items";
function App() {
  const [items, setItems] = useState([]);
  const [type, setType] = useState("Lost");
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [location, setLocation] = useState("");
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Load reports from MongoDB
  useEffect(() => {
    async function loadItems() {
      try {
        const response = await fetch(API);
        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || "Could not load reports");
        }

        if (!Array.isArray(data)) {
          throw new Error("Invalid response from server");
        }

        setItems(data);
        setError("");
      } catch (err) {
        console.error("Loading error:", err);
        setError(err.message);
        setItems([]);
      } finally {
        setLoading(false);
      }
    }

    loadItems();
  }, []);

  // Save report to MongoDB
  async function addItem(e) {
    e.preventDefault();

    if (!name.trim() || !description.trim() || !location.trim()) {
      alert("Please fill all fields");
      return;
    }

    try {
      const response = await fetch(API, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          type,
          name,
          description,
          location
        })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to save item");
      }

      setItems(prev => [data, ...prev]);
      setName("");
      setDescription("");
      setLocation("");

      alert("Item saved successfully!");
    } catch (err) {
      alert("Error: " + err.message);
    }
  }

  const filtered = items.filter(item =>
    (item.name || "").toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="app">
      <nav className="navbar">
        <h2>🔎 LostLink</h2>
        <span>Campus Lost & Found</span>
      </nav>

      <header className="hero">
        <h1>Lost Something? Find It Here.</h1>
        <p>
          A simple way to reconnect lost belongings
          with their owners on campus.
        </p>
      </header>

      <main className="container">
        <section className="form-section">
          <h2>Report an Item</h2>

          <form onSubmit={addItem}>
            <select value={type}
              onChange={e => setType(e.target.value)}>
              <option>Lost</option>
              <option>Found</option>
            </select>

            <input
              placeholder="Item name"
              value={name}
              onChange={e => setName(e.target.value)}
            />

            <input
              placeholder="Description"
              value={description}
              onChange={e => setDescription(e.target.value)}
            />

            <input
              placeholder="Location"
              value={location}
              onChange={e => setLocation(e.target.value)}
            />

            <button type="submit">Submit Item</button>
          </form>
        </section>

        <section className="items-section">
          <h2>Recent Reports</h2>

          <input
            placeholder="Search items..."
            value={search}
            onChange={e => setSearch(e.target.value)}
          />

          {loading && <p>Loading reports...</p>}

          {error && <p>Could not load reports: {error}</p>}

          <div className="items">
            {filtered.map(item => (
              <div className="item-card" key={item._id}>
                <span className={item.type === "Lost" ? "lost" : "found"}>
                  {item.type}
                </span>
                <h3>{item.name}</h3>
                <p>{item.description}</p>
                <p>📍 {item.location}</p>
              </div>
            ))}

            {!loading && !error && filtered.length === 0 && (
              <p>No items reported yet.</p>
            )}
          </div>
        </section>
      </main>
    </div>
  );
}

export default App;
