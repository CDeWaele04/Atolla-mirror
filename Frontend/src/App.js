import React, { useState, useEffect } from "react";
import "./App.css";
import { registerUser, loginUser } from "./api";
import TaskCalendar from "./TaskCalendar";

function App() {
  const [mode, setMode] = useState("login");
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [loggedIn, setLoggedIn] = useState(false);

  // Check for token on page load
  useEffect(() => {
    const token = localStorage.getItem("token");
    if (token) {
      setLoggedIn(true);
    }
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage("");

    try {
      if (mode === "register") {
        const res = await registerUser(username, email, password);
        setMessage(res.message || res.error);
      } else {
        const res = await loginUser(email, password);
        setMessage(res.message || res.error);
        if (res.token) {
          localStorage.setItem("token", res.token);
          setLoggedIn(true);
        }
      }
    } catch (err) {
      console.error(err);
      setMessage("An error occurred");
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    setLoggedIn(false);
    setEmail("");
    setPassword("");
    setUsername("");
    setMessage("");
  };

  if (loggedIn) {
    return (
      <div className="App">
        <h1>Atolla Task Calendar</h1>
        <button onClick={handleLogout} style={{ marginBottom: "10px" }}>
          Logout
        </button>
        <TaskCalendar />
      </div>
    );
  }

  return (
    <div className="App">
      <h1>Atolla Auth</h1>

      <div className="mode-toggle">
        <button onClick={() => setMode("login")} disabled={mode === "login"}>
          Login
        </button>
        <button onClick={() => setMode("register")} disabled={mode === "register"}>
          Register
        </button>
      </div>

      <form onSubmit={handleSubmit} className="auth-form">
        {mode === "register" && (
          <input
            type="text"
            placeholder="Username"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            required
          />
        )}

        <input
          type="email"
          placeholder="Email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />

        <input
          type="password"
          placeholder="Password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
        />

        <button type="submit">{mode === "login" ? "Login" : "Register"}</button>
      </form>

      {message && <p className="message">{message}</p>}
    </div>
  );
}

export default App;