import React, { useState } from "react";
import axios from "axios";
import { jwtDecode } from "jwt-decode";  

export default function LoginForm({ onLoginSuccess }) {
  const [formData, setFormData] = useState({ email: "", password: "" });
  const [message, setMessage] = useState("");

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage("");

    try {
      const res = await axios.post("http://localhost:8080/auth/login", formData);
      const token = res.data["access-token"];
      const msg = res.data["message"];

      if (token) {
        localStorage.setItem("token", token);
        setMessage(`✅ ${msg}`);

        const decoded = jwtDecode(token);
        console.log("Decoded JWT:", decoded);

        const role = decoded.role || decoded.scope || "USER";
        console.log("Extracted role:", role);

        if (onLoginSuccess) {
          onLoginSuccess(role);
        }
      } else {
        setMessage("⚠️ Login successful but token is missing.");
      }
    } catch (err) {
      const errorMsg =
        err.response?.data?.error ||
        err.response?.data?.message ||
        err.response?.data ||
        err.message ||
        "Login failed";
      setMessage("❌ " + errorMsg);
    }
  };

  return (
    <>
      <form onSubmit={handleSubmit}>
        <input
          name="email"
          type="email"
          placeholder="Email"
          value={formData.email}
          onChange={handleChange}
          required
          style={{
            width: "100%",
            padding: "12px",
            marginBottom: "15px",
            borderRadius: "6px",
            border: "1px solid #ccc",
            fontSize: "14px",
          }}
        />
        <input
          name="password"
          type="password"
          placeholder="Password"
          value={formData.password}
          onChange={handleChange}
          required
          style={{
            width: "100%",
            padding: "12px",
            marginBottom: "10px",
            borderRadius: "6px",
            border: "1px solid #ccc",
            fontSize: "14px",
          }}
        />

        <div style={{ textAlign: "right", marginBottom: "15px" }}>
          <a
            href="#"
            style={{ fontSize: "12px", color: "#00C0F3", textDecoration: "none" }}
          >
            Forgot Password?
          </a>
        </div>

        <button
          type="submit"
          style={{
            width: "100%",
            padding: "12px",
            backgroundColor: "#00C0F3",
            color: "#fff",
            border: "none",
            borderRadius: "6px",
            fontSize: "15px",
            fontWeight: "bold",
            cursor: "pointer",
          }}
        >
          Login
        </button>
      </form>

      {message && (
        <p
          style={{
            marginTop: "15px",
            color: message.startsWith("✅") ? "black" : "red",
            fontSize: "14px",
            textAlign: "center",
          }}
        >
          {message}
        </p>
      )}
    </>
  );
}
