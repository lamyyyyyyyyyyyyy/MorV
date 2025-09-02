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
    alert("You must be logged in with a valid account to rate this restaurant.");
    return;
  }

  axios
    .post(
      "http://localhost:8085/api/restaurant-rating",
      {
        restaurantId: parseInt(id, 10),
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


  if (!restaurant) return <div style={{ padding: "20px" }}>Loading...</div>;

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
                 {table.imageUrl ? (
            <img
             src={`http://localhost:8085${table.imageUrl}`}
            alt="Table"
            style={{
              width: "100%",
              height: "150px",
              objectFit: "cover",
              borderRadius: "8px",
             marginBottom: "12px",
          }}
          onError={(e) =>
         (e.target.src = "https://via.placeholder.com/240x150?text=No+Image")
      }
        />
      ) : (
       <div
        style={{
        width: "100%",
        height: "150px",
        background: "#eee",
        borderRadius: "8px",
        marginBottom: "12px",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        color: "#777",
          }}
         >
            No Table Image
             </div>
               )}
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
  onClick={() => {
    if (!restaurant.phoneNumber) {
      alert("No WhatsApp number available for this restaurant.");
      return;
    }

    // Ensure correct international format (example: Morocco +212)
    let phone = restaurant.phoneNumber;
    if (phone.startsWith("0")) {
      phone = "+212" + phone.substring(1);
    }

    const message = `Hello, I would like to reserve a table for ${table.numberOfSeats} seats at ${restaurant.name}.`;
    const url = `https://wa.me/${phone}?text=${encodeURIComponent(message)}`;

    window.open(url, "_blank");
  }}
  style={{
    width: "100%",
    padding: "8px 0",
    backgroundColor: "#25D366",
    color: "#fff",
    border: "none",
    borderRadius: "4px",
    cursor: "pointer",
    fontWeight: "bold",
  }}
>
  Reserve via WhatsApp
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
