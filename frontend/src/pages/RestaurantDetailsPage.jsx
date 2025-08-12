import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import axios from "axios";
import Navbar from "../components/Navbar";
import { jwtDecode } from "jwt-decode";

export default function RestaurantDetailsPage() {
  const { id } = useParams();
  const [restaurant, setRestaurant] = useState(null);
  const [note, setNote] = useState(5);

  useEffect(() => {
    axios
      .get(`http://localhost:8085/api/restaurants/${id}`)
      .then((res) => setRestaurant(res.data))
      .catch((err) => console.error("Error loading restaurant:", err));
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
      alert("You must be logged in to rate this restaurant.");
      return;
    }

    axios
      .post("http://localhost:8085/api/ratings", {
        restaurantId: parseInt(id),
        userId,
        note: note,
      })
      .then(() => alert("Rating submitted!"))
      .catch((err) => {
        console.error("Error submitting rating:", err);
        alert("Failed to submit rating.");
      });
  };

  if (!restaurant) return <div style={{ padding: "20px" }}>Loading...</div>;

  return (
    <>
      <Navbar />
      <div style={{ padding: "30px", backgroundColor: "#fafafa", color: "#000" }}>
        <h2 style={{ fontSize: "2rem", marginBottom: "20px", color: "#333" }}>
          {restaurant.name}
        </h2>

        {/* Video section */}
        {restaurant.videoUrl && (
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
              src={restaurant.videoUrl.replace("watch?v=", "embed/")}
              title="Restaurant video"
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

        {/* Tables section */}
        <h3 style={{ color: "#222", marginBottom: "16px" }}>Available Tables</h3>
        {restaurant.tables?.length > 0 ? (
          <div style={{ display: "flex", flexWrap: "wrap", gap: "20px" }}>
            {restaurant.tables.map((table, i) => (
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
                <div style={{ marginBottom: "8px" }}>
                  <strong>Seats:</strong> {table.numberOfSeats}
                </div>
                <div style={{ marginBottom: "8px" }}>
                  <strong>Status:</strong>{" "}
                  {table.available ? (
                    <span style={{ color: "green" }}>Available</span>
                  ) : (
                    <span style={{ color: "red" }}>Unavailable</span>
                  )}
                </div>
                <button
                  style={{
                    width: "100%",
                    padding: "8px 0",
                    backgroundColor: "#1976d2",
                    color: "#fff",
                    border: "none",
                    borderRadius: "4px",
                    cursor: "pointer",
                    fontWeight: "bold",
                  }}
                >
                  Reserve
                </button>
              </div>
            ))}
          </div>
        ) : (
          <p>No table data available.</p>
        )}

        {/* Rating Section */}
        <h3 style={{ marginTop: "40px", color: "#222" }}>Rate this restaurant</h3>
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
