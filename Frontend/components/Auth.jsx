import { useState } from "react";
import axios from "axios";

const BASE = "http://127.0.0.1:8000";

export default function Auth({ setToken }) {
  const [isLogin, setIsLogin] = useState(true);
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");

  const loginWithCredentials = async (u, p) => {
    const res = await axios.post(`${BASE}/login`, { username: u, password: p });
    setToken(res.data.token);
  };

  const handle = async () => {
    const u = username.trim();
    const url = isLogin ? "/login" : "/register";
    try {
      const res = await axios.post(BASE + url, { username: u, password });

      if (isLogin) {
        setToken(res.data.token);
      } else {
        // New account: sign in immediately with the same ID and password
        await loginWithCredentials(u, password);
      }
    } catch (e) {
      let msg = "Request failed";
      if (e.response?.data) {
        const d = e.response.data.detail;
        if (Array.isArray(d)) {
          msg = d.map((x) => x.msg || JSON.stringify(x)).join(", ");
        } else if (typeof d === "string") {
          msg = d;
        } else if (d != null) {
          msg = String(d);
        }
      } else if (e.code === "ERR_NETWORK" || e.message === "Network Error") {
        msg =
          "Cannot reach the API. Start the backend: cd Backend && python -m uvicorn main:app --reload";
      } else if (e.message) {
        msg = e.message;
      }
      alert(msg);
    }
  };

  return (
    <div className="app">
      <div className="container">
        <header className="header">
          <h1 className="title">Password Manager</h1>
          <p className="subtitle">
            Anyone can create an account — choose your own user ID and password.
            Your saved passwords stay private to your account.
          </p>
        </header>

        <section className="form-card">
          <h2 className="form-title">{isLogin ? "Sign in" : "Create account"}</h2>

          <div className="btn-row" style={{ marginBottom: "0.75rem" }}>
            <button
              type="button"
              className={`btn ${isLogin ? "update-btn" : "cancel-btn"}`}
              onClick={() => setIsLogin(true)}
            >
              I have an account
            </button>
            <button
              type="button"
              className={`btn ${!isLogin ? "update-btn" : "cancel-btn"}`}
              onClick={() => setIsLogin(false)}
            >
              New user — register
            </button>
          </div>

          <input
            className="input"
            placeholder="Your user ID (any unique name, 3+ characters)"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            autoComplete="username"
          />
          <input
            className="input"
            type="password"
            placeholder="Password (4+ characters)"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            autoComplete={isLogin ? "current-password" : "new-password"}
          />

          <button type="button" className="btn add-btn" onClick={handle}>
            {isLogin ? "Sign in" : "Register & continue"}
          </button>
        </section>
      </div>
    </div>
  );
}
