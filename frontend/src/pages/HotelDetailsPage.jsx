import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import axios from "axios";
import Navbar from "../components/Navbar";
import { jwtDecode } from "jwt-decode";
export default function HotelDetailsPage() {
  const { id } = useParams();
  const [hotel, setHotel] = useState(null);
  const [note, setNote] = useState(5);

  useEffect(() => {
    axios
      .get(`http://localhost:8084/api/hotels/${id}`)
      .then((res) => setHotel(res.data))
      .catch((err) => console.error("Error loading hotel:", err));
  }, [id]);

const submitNote = () => {
  let token = null;
  let userEmail = null;

  try {
    token = localStorage.getItem("token");
    if (token) {
      const decoded = jwtDecode(token);

      // ✅ Always take email from `sub`
      if (decoded.sub) {
        userEmail = decoded.sub;
      } else {
        console.warn("No email (sub) found in token:", decoded);
      }
    }
  } catch (err) {
    console.error("Error decoding token", err);
  }

  if (!userEmail) {
    alert("You must be logged in with a valid account to rate this hotel.");
    return;
  }

  axios
    .post(
      "http://localhost:8084/api/ratings",
      {
        hotelId: parseInt(id, 10),
        userEmail, // 👈 send email instead of userId
        note,
      },
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    )
    .then(() => alert("Rating submitted!"))
    .catch((err) => {
      console.error("Error submitting rating:", err.response || err.message);
      alert("Failed to submit rating. Check console for details.");
    });
};





  if (!hotel) return <div style={{ padding: "20px" }}>Loading...</div>;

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
      {/* Hotel Title */}
      <h2 style={{ fontSize: "2rem", marginBottom: "20px", color: "#333" }}>
        {hotel.name}
      </h2>

      {/* Hotel Video */}
      {hotel.videoUrl && (
        <div
          style={{
            position: "relative",
            paddingBottom: "35%",
            height: 0,
            overflow: "hidden",
            borderRadius: "10px",
            marginBottom: "30px",
          }}
        >
          <iframe
            src={hotel.videoUrl.replace("watch?v=", "embed/")}
            title="Hotel video"
            style={{
              position: "absolute",
              top: 0,
              left: 0,
              width: "100%",
              height: "100%",
              border: 0,
              borderRadius: "10px",
            }}
            allowFullScreen
          />
        </div>
      )}

      {/* Available Rooms Section */}
      <h3 style={{ color: "#222", marginBottom: "16px" }}>Available Rooms</h3>
      {hotel.rooms?.length > 0 ? (
        <div style={{ display: "flex", flexWrap: "wrap", gap: "20px" }}>
          {hotel.rooms.map((room, i) => (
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
              {room.imageUrl ? (
                <img
                  src={`http://localhost:8084${room.imageUrl}`}
                  alt={room.category}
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
                <strong>{room.category}</strong>
              </div>
              <div style={{ marginBottom: "4px" }}>
                {room.available} available
              </div>
              <div style={{ marginBottom: "10px" }}>{room.price} MAD</div>
              <button
                style={{
                width: "100%",
                padding: "8px 0",
               backgroundColor: "#25D366", // WhatsApp green
               color: "#fff",
              border: "none",
              borderRadius: "4px",
              cursor: "pointer",
              fontWeight: "bold",
            }}
             onClick={() => {
             if (!hotel.phoneNumber) {
           alert("No WhatsApp number available for this hotel.");
          return;
          }

    // Ensure correct format
         let phone = String(hotel.phoneNumber).trim();
         if (phone.startsWith("0")) {
            phone = "+212" + phone.substring(1);
           }

          const message = `Hello, I want to book the ${room.category} room at ${hotel.name}.`;
          const whatsappUrl = `https://wa.me/${phone}?text=${encodeURIComponent(message)}`;
          window.open(whatsappUrl, "_blank");
             }}
            >
                  Book via WhatsApp
           </button>

            </div>
          ))}
        </div>
      ) : (
        <p>No room data available.</p>
      )}

      {/* Rating Section */}
      <h3 style={{ marginTop: "40px", color: "#222" }}>Rate this hotel</h3>
      <div style={{ fontSize: "24px", margin: "10px 0" }}>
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
    </>
  );
}
