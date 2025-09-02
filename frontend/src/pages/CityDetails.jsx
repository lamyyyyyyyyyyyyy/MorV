import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import axios from "axios";
import Navbar from "../components/Navbar";

export default function CityDetailsPage() {
  const { id } = useParams();
  const [city, setCity] = useState(null);

  useEffect(() => {
    axios
      .get(`http://localhost:8083/api/cities/${id}`)
      .then((res) => setCity(res.data))
      .catch((err) => console.error("Error loading city:", err));
  }, [id]);

  if (!city) return <div style={{ padding: "20px" }}>Loading...</div>;

  const handleLogout = () => {
    // Example: Clear tokens, redirect, or just show a message
    localStorage.removeItem("token"); // if you're storing JWT
    alert("You have been logged out.");
    window.location.href = "/"; // redirect to login page
  };


  return (
    <>
      <Navbar onLogout={handleLogout} />
      <div style={{ padding: "30px", backgroundColor: "#fafafa", color: "#000" }}>
        {/* City Title */}
        <h2 style={{ fontSize: "1.2rem", marginBottom: "8px", color: "#333" }}>
          {city.name}
        </h2>

        {/* City Description */}
        <p style={{ fontSize: "1rem", lineHeight: "1.3", marginBottom: "28px", color: "#555" }}>
          {city.description}
        </p>

        {/* City Video */}
        {city.videoUrl && (
          <div
            style={{
              position: "relative",
              paddingBottom: "35%",
              height: 0,
              overflow: "hidden",
              borderRadius: "10px",
              marginBottom: "5px",
            }}
          >
            <iframe
              src={city.videoUrl.replace("watch?v=", "embed/")}
              title="City video"
              style={{
                position: "absolute",
                top: 0,
                left: 0,
                width: "100%",
                height: "90%",
                border: 0,
                borderRadius: "10px",
              }}
              allowFullScreen
            />
          </div>
        )}

        {/* Lieux Section */}
        <h3 style={{ color: "#222", marginBottom: "16px" }}>Places to Visit</h3>
        {city.lieux?.length > 0 ? (
          <div style={{ display: "flex", flexWrap: "wrap", gap: "20px" }}>
            {city.lieux.map((lieu, i) => (
              <div
                key={i}
                style={{
                  border: "1px solid #ddd",
                  borderRadius: "10px",
                  padding: "16px",
                  width: "240px",
                  backgroundColor: "#fff",
                  boxShadow: "0 2px 8px rgba(0,0,0,0.08)",
                }}
              >
                {lieu.imageUrl ? (
                  <img
                    src={`http://localhost:8083${lieu.imageUrl}`}
                    alt={lieu.name}
                    style={{
                      width: "100%",
                      height: "140px",
                      objectFit: "cover",
                      borderRadius: "6px",
                      marginBottom: "10px",
                    }}
                    onError={(e) => {
                      e.target.src =
                        "https://via.placeholder.com/240x140?text=No+Image";
                    }}
                  />
                ) : (
                  <div
                    style={{
                      height: "140px",
                      background: "#eee",
                      borderRadius: "6px",
                      marginBottom: "10px",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      color: "#777",
                      fontSize: "14px",
                    }}
                  >
                    No image
                  </div>
                )}
                <div style={{ marginBottom: "6px" }}>
                  <strong>{lieu.name}</strong>
                </div>
                <div style={{ marginBottom: "10px", fontSize: "0.9rem", color: "#555" }}>
                  {lieu.description?.slice(0, 1000)}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <p>No lieux data available.</p>
        )}
      </div>
    </>
  );
}
