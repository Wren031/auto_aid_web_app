import React, { useState } from "react";
import { useAuth } from "../hooks/useAuth";

export default function Login() {
  const [username, setUser] = useState("");
  const [password, setPass] = useState("");
  const { login } = useAuth();

  return (
    <div>
      <h2>Login</h2>

      <input
        placeholder="Username"
        value={username}
        onChange={(e) => setUser(e.target.value)}
      />

      <input
        placeholder="Password"
        value={password}
        type="password"
        onChange={(e) => setPass(e.target.value)}
      />

      <button onClick={() => login(username, password)}>Login</button>
    </div>
  );
}
