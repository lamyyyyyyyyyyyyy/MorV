import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import axios from "axios";
import Navbar from "../components/Navbar";
import { jwtDecode } from "jwt-decode";

export default function TransportDetailsPage() {
  const { id } = useParams();
  const [transport, setTransport] = useState(null);
  const [note, setNote] = useState(5);

  useEffect(() => {
    axios
      .get(`http://localhost:8086/api/transports/${id}`)
      .then((res) => setTransport(res.data))
      .catch((err) => console.error("Error loading transport:", err));
  }, [id]);

  const submitNote = () => {
    let userId = null;
    try {
      const token = localStorage.getItem("token");
      if (token) {
        const decoded = jwtDecode(token);
        userId = decoded.userId || decoded.sub || null;
      }
    } catch (err) {
      console.error("Error decoding token", err);
    }

    if (!userId) {
      alert("You must be logged in to rate this transport.");
      return;
    }

    axios
      .post("http://localhost:8086/api/transport-ratings", {
        transportId: parseInt(id),
        userId,
        note,
      })
      .then(() => alert("Rating submitted!"))
      .catch((err) => {
        console.error("Error submitting rating:", err);
        alert("Failed to submit rating.");
      });
  };

  if (!transport) return <div style={{ padding: "20px" }}>Loading...</div>;

  return (
    <>
      <Navbar />
      <div style={{ padding: "30px", backgroundColor: "#fafafa", color: "#000" }}>
        {/* Title */}
        <h2 style={{ fontSize: "2rem", marginBottom: "20px", color: "#333" }}>
          {transport.carName}
        </h2>

        {/* Owner Image */}
        <div style={{ marginBottom: "30px", textAlign: "center" }}>
          {transport.ownerImageUrl ? (
            <img
              src={`http://localhost:8086${transport.ownerImageUrl}`}
              alt="Owner"
              style={{
                width: "160px",
                height: "160px",
                objectFit: "cover",
                borderRadius: "50%",
                border: "4px solid #1976d2",
              }}
              onError={(e) =>
                (e.target.src = "https://via.placeholder.com/160?text=No+Image")
              }
            />
          ) : (
            <div
              style={{
                width: "160px",
                height: "160px",
                background: "#eee",
                borderRadius: "50%",
                margin: "0 auto",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                color: "#777",
              }}
            >
              No Image
            </div>
          )}
        </div>

        {/* Transport Details */}
        <div style={{ maxWidth: "500px", margin: "0 auto", fontSize: "16px", lineHeight: "1.8" }}>
          <div>
            <strong>Owner:</strong> {transport.ownerName}
          </div>
          <div>
            <strong>Phone:</strong> {transport.phoneNumber}
          </div>
          <div>
            <strong>Route:</strong> {transport.targetLocation}
          </div>
          <div>
            <strong>Status:</strong>{" "}
            <span style={{ color: transport.available ? "green" : "red", fontWeight: "bold" }}>
              {transport.available ? "Available" : "Unavailable"}
            </span>
          </div>
          <div>
            <strong>Email:</strong> {transport.userId}
          </div>
        </div>

        {/* Book Button */}
        {transport.available && (
          <div style={{ marginTop: "30px", textAlign: "center" }}>
            <button
              style={{
                padding: "10px 20px",
                backgroundColor: "#1976d2",
                color: "#fff",
                border: "none",
                borderRadius: "5px",
                cursor: "pointer",
                fontWeight: "bold",
              }}
            >
              Book
            </button>
          </div>
        )}

        {/* Rating Section */}
        <h3 style={{ marginTop: "40px", color: "#222", textAlign: "center" }}>Rate this transport</h3>
        <div style={{ fontSize: "24px", margin: "10px 0", textAlign: "center" }}>
          {[1, 2, 3, 4, 5].map((star) => (
            <span
              key={star}
              onClick={() => setNote(star)}
              style={{
                cursor: "pointer",
                color: star <= note ? "#ffc107" : "#ccc",
                transition: "color 0.2s",
                fontSize: "30px",
              }}
            >
              ★
            </span>
          ))}
        </div>
        <div style={{ textAlign: "center" }}>
          <button
            onClick={submitNote}
            style={{
              marginTop: "10px",
              padding: "10px 20px",
              backgroundColor: "#388e3c",
              color: "#fff",
              border: "none",
              borderRadius: "5px",
              cursor: "pointer",
              fontWeight: "bold",
            }}
          >
            Submit Rating
          </button>
        </div>
      </div>
    </>
  );
}
