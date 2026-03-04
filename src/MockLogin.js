import React, { useState, useEffect } from "react";

const LOCAL_STORAGE_KEY = "mockUser";

export default function MockLogin({ onLogin }) {
  const [user, setUser] = useState(null);
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    const savedUser = localStorage.getItem(LOCAL_STORAGE_KEY);
    if (savedUser) {
      setUser(JSON.parse(savedUser));
      onLogin(JSON.parse(savedUser));
    }
  }, [onLogin]);

  const handleLogin = (e) => {
    e.preventDefault();
    if (!username || !password) {
      setError("Please enter username and password");
      return;
    }
    if (username === password) {
      const userObj = { username };
      setUser(userObj);
      localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(userObj));
      setError("");
      onLogin(userObj);
    } else {
      setError("Incorrect username or password");
    }
  };

  const handleLogout = () => {
    setUser(null);
    localStorage.removeItem(LOCAL_STORAGE_KEY);
    onLogin(null);
    setUsername("");
    setPassword("");
    setError("");
  };

  if (user) {
    return (
      <div>
        <p>Welcome, {user.username}!</p>
        <button onClick={handleLogout}>Log out</button>
      </div>
    );
  }

  return (
    <form onSubmit={handleLogin}>
      <input
        placeholder="Username"
        value={username}
        onChange={(e) => setUsername(e.target.value)}
        autoFocus
      />
      <input
        type="password"
        placeholder="Password"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
      />
      <button type="submit">Log in</button>
      {error && <p style={{ color: "red" }}>{error}</p>}
    </form>
  );
}
