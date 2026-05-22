import { useState, useEffect } from "react";
import axios from "axios";

const API = "http://127.0.0.1:8000/passwords";

export default function Manager({ token }) {
  const [data, setData] = useState([]);
  const [generated, setGenerated] = useState("");

  const load = async () => {
    const res = await axios.get(API + "?token=" + token);
    setData(res.data);
  };

  useEffect(() => {
    load();
  }, []);

  const generatePassword = () => {
    const chars = "abcABC123@#";
    let p = "";
    for (let i = 0; i < 10; i++) {
      p += chars[Math.floor(Math.random() * chars.length)];
    }
    setGenerated(p);
  };

  return (
    <div>
      <h2>Passwords</h2>

      <button onClick={generatePassword}>
        Generate Password
      </button>

      <p>{generated}</p>

      {data.map((item) => (
        <div key={item.id}>
          {item.site} - {item.username} - {item.password}
        </div>
      ))}
    </div>
  );
}