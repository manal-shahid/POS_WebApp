// src/pages/LoginPage.jsx
import React, { useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";

export default function LoginPage() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState(""); // <-- added role state
  const navigate = useNavigate();

  const handleLogin = async () => {
    // trim client-side to avoid accidental trailing spaces
    const payload = { username: username.trim(), password: password.trim(), role }; // send role to server

    const endpoints = [
      "/api/admin/login",
      "/api/users/login",
      "/api/login",
      "/admin/login",
      "/users/login",
      "/login"
    ];

    try {
      let res;
      let lastError;
      for (const url of endpoints) {
        try {
          res = await axios.post(url, payload);
          if (res && res.status < 400) {
            break; // success
          }
        } catch (err) {
          lastError = err;
          // try next endpoint
        }
      }

      if (!res) {
        throw lastError || new Error("No successful login response");
      }

      // Normalize role extraction
      const returnedRole = res.data?.user?.role || res.data?.role || res.data?.roleName;

      // If user explicitly selected a role, ensure it matches server-returned role
      if (role && returnedRole && role !== returnedRole) {
        alert(`Role mismatch: selected "${role}" but server returned "${returnedRole}"`);
        return;
      }

      if (returnedRole === "Cashier") {
        navigate("/cashier");
      } else if (returnedRole === "Admin") {
        navigate("/admin");
      } else {
        alert("Wrong Authentication Credentials");
        setUsername("");
        setPassword("");
        setRole("");
      }
    } catch (err) {
      console.error(err);
      alert("Login failed");
    }
  };

  return (
    <div style={{ padding: 50, maxWidth: 400, margin: "auto" }}>
      <h2>SG Technologies - Login Authentication</h2>
      <div style={{ marginBottom: 10 }}>
        <label>Username:</label>
        <input
          type="text"
          value={username}
          onChange={(e) => setUsername(e.target.value)}
          style={{ width: "100%", padding: 8 }}
        />
      </div>

      <div style={{ marginBottom: 10 }}>
        <label>Role:</label>
        <select
          value={role}
          onChange={(e) => setRole(e.target.value)}
          style={{ width: "100%", padding: 8 }}
        >
          <option value="">-- Select Role (optional) --</option>
          <option value="Admin">Admin</option>
          <option value="Cashier">Cashier</option>
        </select>
      </div>

      <div style={{ marginBottom: 10 }}>
        <label>Password:</label>
        <input
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          style={{ width: "100%", padding: 8 }}
        />
      </div>

      <div style={{ display: "flex", gap: 10 }}>
        <button onClick={handleLogin}>Login</button>
        <button onClick={() => { setUsername(""); setPassword(""); setRole(""); }}>Exit</button>
      </div>
    </div>
  );
}
