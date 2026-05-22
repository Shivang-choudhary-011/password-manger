import { useState } from "react";
import axios from "axios";

const BASE = "http://127.0.0.1:8000";

export default function Auth({ setToken }) {

  // Login/Register mode
  const [isLogin, setIsLogin] = useState(true);

  // User data
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  // OTP states
  const [otp, setOtp] = useState("");
  const [showOtp, setShowOtp] = useState(false);

  // Main function
  const handle = async () => {

    const u = username.trim();

    try {

      // LOGIN
      if (isLogin) {

        const res = await axios.post(`${BASE}/login`, {
          username: u,
          password,
        });

        setToken(res.data.token);
      }

      // SEND OTP
      else if (!showOtp) {

        await axios.post(`${BASE}/send-otp`, {
          username: u,
          email,
          password,
        });

        alert("OTP sent to your email");

        setShowOtp(true);
      }

      // VERIFY OTP
      else {

        const res = await axios.post(`${BASE}/verify-otp`, {
          username: u,
          email,
          password,
          otp,
        });

        alert("Email verified successfully");

        setToken(res.data.token);
      }

    } catch (e) {

      let msg = "Request failed";

      if (e.response?.data?.detail) {
        msg = e.response.data.detail;
      }

      else if (
        e.code === "ERR_NETWORK" ||
        e.message === "Network Error"
      ) {
        msg = "Backend server not running";
      }

      alert(msg);
    }
  };

  return (
    <div className="app">

      <div className="container">

        <header className="header">

          <h1 className="title">
            Password Manager
          </h1>

          <p className="subtitle">
            Securely store your passwords
          </p>

        </header>

        <section className="form-card">

          <h2 className="form-title">
            {isLogin ? "Sign In" : "Create Account"}
          </h2>

          {/* Toggle Buttons */}
          <div
            className="btn-row"
            style={{ marginBottom: "0.75rem" }}
          >

            <button
              type="button"
              className={`btn ${
                isLogin ? "update-btn" : "cancel-btn"
              }`}
              onClick={() => {
                setIsLogin(true);
                setShowOtp(false);
              }}
            >
              Login
            </button>

            <button
              type="button"
              className={`btn ${
                !isLogin ? "update-btn" : "cancel-btn"
              }`}
              onClick={() => {
                setIsLogin(false);
              }}
            >
              Register
            </button>

          </div>

          {/* Username */}
          <input
            className="input"
            placeholder="Username"
            value={username}
            onChange={(e) =>
              setUsername(e.target.value)
            }
          />

          {/* Email only in Register */}
          {!isLogin && (
            <input
              className="input"
              placeholder="Email"
              value={email}
              onChange={(e) =>
                setEmail(e.target.value)
              }
            />
          )}

          {/* Password */}
          <input
            className="input"
            type="password"
            placeholder="Password"
            value={password}
            onChange={(e) =>
              setPassword(e.target.value)
            }
          />

          {/* OTP INPUT */}
          {showOtp && (
            <input
              className="input"
              placeholder="Enter OTP"
              value={otp}
              onChange={(e) =>
                setOtp(e.target.value)
              }
            />
          )}

          <button
            type="button"
            className="btn add-btn"
            onClick={handle}
          >

            {
              isLogin
                ? "Sign In"
                : showOtp
                ? "Verify OTP"
                : "Send OTP"
            }

          </button>

        </section>
      </div>
    </div>
  );
}