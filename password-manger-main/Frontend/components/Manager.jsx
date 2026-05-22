import { useState, useEffect } from "react";
import axios from "axios";

const API = "http://127.0.0.1:8000/passwords";

export default function Manager({ token, onLogout }) {
  const [site, setSite] = useState("");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [data, setData] = useState([]);
  const [editId, setEditId] = useState(null);

  const authParams = { params: { token } };

  const loadData = async () => {
    if (!token) return;
    try {
      const res = await axios.get(API, authParams);
      setData(res.data);
    } catch (err) {
      console.error(err);
      if (err.response?.status === 401) {
        onLogout?.();
      }
    }
  };

  useEffect(() => {
    loadData();
  }, [token]);

  const addPassword = async () => {
    if (!site || !username || !password) {
      alert("Fill all fields");
      return;
    }
    try {
      await axios.post(API, { site, username, password }, authParams);
      setSite("");
      setUsername("");
      setPassword("");
      loadData();
    } catch (err) {
      console.error(err);
      if (err.response?.status === 401) onLogout?.();
      else alert(err.response?.data?.detail || "Could not add password");
    }
  };

  const updatePassword = async () => {
    if (!editId || !site || !username || !password) {
      alert("Select a password to edit and fill all fields");
      return;
    }
    try {
      await axios.put(
        `${API}/${editId}`,
        { site, username, password },
        authParams,
      );
      setSite("");
      setUsername("");
      setPassword("");
      setEditId(null);
      loadData();
    } catch (err) {
      console.error(err);
      if (err.response?.status === 401) onLogout?.();
      else alert(err.response?.data?.detail || "Could not update");
    }
  };

  const deletePassword = async (id) => {
    try {
      await axios.delete(`${API}/${id}`, authParams);
      loadData();
    } catch (err) {
      console.error(err);
      if (err.response?.status === 401) onLogout?.();
    }
  };

  const startEdit = (item) => {
    setSite(item.site);
    setUsername(item.username);
    setPassword(item.password);
    setEditId(item.id);
  };

  const cancelEdit = () => {
    setSite("");
    setUsername("");
    setPassword("");
    setEditId(null);
  };

  return (
    <div className="app">
      <div className="container">
        <header className="header">
          <h1 className="title">Password Manager</h1>
          <p className="subtitle">Store and manage your logins securely</p>
          {onLogout && (
            <button
              type="button"
              className="btn cancel-btn"
              style={{ marginTop: "0.75rem" }}
              onClick={onLogout}
            >
              Log out
            </button>
          )}
        </header>

        <section
          className={`form-card ${editId ? "form-card--edit" : ""}`}
        >
          <h2 className="form-title">
            {editId ? "Update password" : "Add new password"}
          </h2>

          <input
            className="input"
            placeholder="Site (e.g. google.com)"
            value={site}
            onChange={(e) => setSite(e.target.value)}
          />

          <input
            className="input"
            placeholder="Username or email"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
          />

          <input
            className="input"
            type="password"
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />

          <div className="btn-row">
            {!editId ? (
              <button
                type="button"
                className="btn add-btn"
                onClick={addPassword}
              >
                Add Password
              </button>
            ) : (
              <>
                <button
                  type="button"
                  className="btn update-btn"
                  onClick={updatePassword}
                >
                  Update Password
                </button>
                <button
                  type="button"
                  className="btn cancel-btn"
                  onClick={cancelEdit}
                >
                  Cancel
                </button>
              </>
            )}
          </div>
        </section>

        <section className="list-section">
          <h2 className="list-title">
            Saved passwords
            <span className="badge">{data.length}</span>
          </h2>

          {data.length === 0 ? (
            <p className="empty">No passwords saved yet.</p>
          ) : (
            <ul className="card-list">
              {data.map((item) => (
                <li
                  key={item.id}
                  className={`card ${editId === item.id ? "card--active" : ""}`}
                >
                  <div className="card-main">
                    <span className="card-site">{item.site}</span>
                    <span className="card-user">{item.username}</span>
                    <span className="card-pass">{item.password}</span>
                  </div>
                  <div className="card-actions">
                    <button
                      type="button"
                      className="btn edit-btn"
                      onClick={() => startEdit(item)}
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      className="btn delete-btn"
                      onClick={() => deletePassword(item.id)}
                    >
                      Delete
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}
