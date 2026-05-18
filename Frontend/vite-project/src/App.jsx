import { useState, useEffect } from "react";
import axios from "axios";

const API = "http://127.0.0.1:8000/passwords";

function App() {
  const [site, setSite] = useState("");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [data, setData] = useState([]);

  // Load data
  const loadData = async () => {
    try {
      const res = await axios.get(API);
      setData(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  // Add password
  const addPassword = async () => {
    if (!site || !username || !password) {
      alert("Fill all fields");
      return;
    }

    await axios.post(API, null, {
      params: { site, username, password },
    });

    setSite("");
    setUsername("");
    setPassword("");
    loadData();
  };

  // Delete password
  const deletePassword = async (id) => {
    await axios.delete(`${API}/${id}`);
    loadData();
  };

  return (
    <div style={{ padding: 20 }}>
      <h2>Password Manager (MongoDB)</h2>

      <input
        placeholder="Site"
        value={site}
        onChange={(e) => setSite(e.target.value)}
      />
      <br />

      <input
        placeholder="Username"
        value={username}
        onChange={(e) => setUsername(e.target.value)}
      />
      <br />

      <input
        placeholder="Password"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
      />
      <br />

      <button onClick={addPassword}>Save</button>

      <hr />

      <h3>Saved Passwords</h3>

      {data.map((item) => (
        <div key={item.id}>
          <b>{item.site}</b> | {item.username} | {item.password}
          <button onClick={() => deletePassword(item.id)}>Delete</button>
        </div>
      ))}
    </div>
  );
}

export default App;