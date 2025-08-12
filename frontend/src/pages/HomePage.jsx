import { MapContainer, TileLayer, Marker, Popup } from "react-leaflet";
import axios from "axios";
import "leaflet/dist/leaflet.css";
import { useEffect, useState } from "react";
import Navbar from "../components/Navbar";
import videoSrc from "../assets/Morocco.mp4";
import L from "leaflet";
import { useNavigate } from "react-router-dom";



// Custom red marker icon for hotels
const redIcon = new L.Icon({
  iconUrl: "https://maps.gstatic.com/mapfiles/ms2/micons/red-dot.png",
  iconSize: [32, 32],
  iconAnchor: [16, 32],
  popupAnchor: [0, -32],
});
const greenIcon = new L.Icon({
  iconUrl: "https://maps.gstatic.com/mapfiles/ms2/micons/green-dot.png",
  iconSize: [32, 32],
  iconAnchor: [16, 32],
  popupAnchor: [0, -32],
});

export default function HomePage() {
  const [lieux, setLieux] = useState([]);
  const [hotels, setHotels] = useState([]);
  const [mapFullScreen, setMapFullScreen] = useState(false);
  const [restaurants, setRestaurants] = useState([]);
  const [cities, setCities] = useState([]);
  
  const navigate = useNavigate();

  useEffect(() => {
    axios.get("http://localhost:8083/api/lieux").then(res => setLieux(res.data));
    axios.get("http://localhost:8084/api/hotels").then(res => setHotels(res.data));
    axios.get("http://localhost:8085/api/restaurants").then(res => setRestaurants(res.data));
    axios.get("http://localhost:8083/api/cities").then(res => setCities(res.data)).catch(err => console.error(err));
  }, []);

   const handleMapClick = () => setMapFullScreen(true);
   const handleCloseMap = () => setMapFullScreen(false);
   
   const handleLogout = () => {
    // Example: Clear tokens, redirect, or just show a message
    localStorage.removeItem("token"); // if you're storing JWT
    alert("You have been logged out.");
    window.location.href = "/"; // redirect to login page
  };


   return (
    <div style={{ minHeight: "100vh", overflow: "hidden", position: "relative" }}>

      <Navbar onLogout={handleLogout} />
        <div style={{ position: "relative", height: "100vh", overflow: "hidden" }}>
        <video
          autoPlay
          muted
          loop
          style={{
            width: "100%",
            height: "100%",
            objectFit: "cover",
          }}
        >
          <source src={videoSrc} type="video/mp4" />
        </video>

      </div>
      <div
       style={{
       position: "absolute",
       top: "15%",
       left: "2%",
       color: "white",
       width: "70%" // reduced from 80%
  }}
>
  
  <h1 style={{ fontSize: "32px", marginBottom: "15px" }}>
    Search your <span style={{ color: "#00c0f3" }}>Holiday</span>
  </h1>

  <div
    style={{
      display: "flex",
      alignItems: "center",
      gap: "20px", // reduced from 30px
      background: "white",
      padding: "10px 15px", // reduced padding
      borderRadius: "10px",
      boxShadow: "0 2px 8px rgba(0,0,0,0.1)"
    }}
  >
    {/* Destination Input */}
    <div style={{ flex: 1 }}>
      <label style={{ fontSize: "10px", color: "#888" }}>Search your destination:</label>
      <input
        type="text"
        placeholder="Enter name here..."
        style={{
          width: "100%",
          padding: "8px",
          marginTop: "4px",
          fontSize: "12px",
          borderRadius: "6px",
          border: "1px solid #ddd"
        }}
      />
    </div>

    {/* Date Input */}
    <div style={{ flex: 1 }}>
      <label style={{ fontSize: "10px", color: "#888" }}>Select your date:</label>
      <input
        type="text"
        placeholder="dd/mm/yyyy"
        onFocus={(e) => (e.target.type = "date")}
        onBlur={(e) => (e.target.type = "text")}
        style={{
          width: "100%",
          padding: "8px",
          marginTop: "4px",
          fontSize: "12px",
          borderRadius: "6px",
          border: "1px solid #ddd"
        }}
      />
    </div>

    {/* Price Slider */}
    <div style={{ flex: 1 }}>
      <label style={{ fontSize: "10px", color: "#888", display: "flex", justifyContent: "space-between" }}>
        <span>Max price:</span>
        <span style={{ fontWeight: "bold", fontSize: "12px" }}>$5000</span>
      </label>
      <input
        type="range"
        min="100"
        max="10000"
        style={{
          width: "100%",
          marginTop: "4px",
          cursor: "pointer"
        }}
      />
    </div>

    {/* Filter Button */}
    <button
      style={{
        backgroundColor: "#00c0f3",
        color: "white",
        border: "none",
        borderRadius: "6px",
        padding: "10px 14px",
        fontSize: "12px",
        fontWeight: "bold",
        display: "flex",
        alignItems: "center",
        gap: "6px",
        cursor: "pointer"
      }}
    >
      <span style={{ fontSize: "14px" }}>🔍</span> Search
    </button>
  </div>
  </div>
   {/* Sidebar Map */}
      <div
        onClick={handleMapClick}
        style={{
           position: "absolute",
           top: "80px",
           right: "20px",
           width: "300px",
           height: "200px",
           cursor: "pointer",
           zIndex: 10,
           boxShadow: "0 4px 12px rgba(0,0,0,0.3)",
           borderRadius: "10px",
           overflow: "hidden"
  }}
>

        <MapContainer center={[31.7917, -7.0926]} zoom={6} style={{ height: "100%", width: "100%" }}>
          <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
          {cities.map((city) =>
  city.latitude && city.longitude ? (
    <Marker
      key={`city-${city.id}`}
      position={[city.latitude, city.longitude]}
    >
      <Popup>
        <h4
          onClick={() => navigate(`/city/${city.id}`)}
          style={{ color: "#1e88e5", cursor: "pointer", textDecoration: "underline" }}
        >
          {city.name}
        </h4>
        <p>{city.description}</p>
        {city.videoUrl?.includes("youtube.com") && (
          <iframe
            width="250"
            height="140"
            src={city.videoUrl.replace("watch?v=", "embed/")}
            title={city.name}
            frameBorder="0"
            allowFullScreen
          />
        )}
      </Popup>
    </Marker>
  ) : null
)}

          {hotels.map((hotel) =>
              hotel.latitude && hotel.longitude ? (
                <Marker
                  key={`hotel-${hotel.id}`}
                  position={[hotel.latitude, hotel.longitude]}
                  icon={redIcon}
                >
                  <Popup>
                   <h4  onClick={() => navigate(`/hotel/${hotel.id}`)}
                      style={{ color: "#007bff", cursor: "pointer", textDecoration: "underline" }}
                        >
                      {hotel.name}
                   </h4>
                    <p>Note: {hotel.averageNote ?? "N/A"}</p>
                    {hotel.videoUrl?.includes("youtube.com") && (
                      <iframe
                        width="250"
                        height="140"
                        src={hotel.videoUrl.replace("watch?v=", "embed/")}
                        title={hotel.name}
                        frameBorder="0"
                        allowFullScreen
                      />
                    )}
                  </Popup>
                </Marker>
              ) : null
            )}
            {restaurants.map((restaurant) =>
  restaurant.latitude && restaurant.longitude ? (
    <Marker
      key={`restaurant-${restaurant.id}`}
      position={[restaurant.latitude, restaurant.longitude]}
      icon={greenIcon}
    >
      <Popup>
        <h4
          onClick={() => navigate(`/restaurant/${restaurant.id}`)}
          style={{ color: "#2e7d32", cursor: "pointer", textDecoration: "underline" }}
        >
          {restaurant.name}
        </h4>
        <p>Note: {restaurant.averageNote ?? "N/A"}</p>
        {restaurant.videoUrl?.includes("youtube.com") && (
          <iframe
            width="250"
            height="140"
            src={restaurant.videoUrl.replace("watch?v=", "embed/")}
            title={restaurant.name}
            frameBorder="0"
            allowFullScreen
          />
        )}
      </Popup>
    </Marker>
  ) : null
)}

        </MapContainer>
      </div>
       {/* Fullscreen Map */}
      {mapFullScreen && (
  <div
    style={{
      position: "fixed",
      top: 0,
      left: 0,
      height: "100vh",
      width: "100vw",
      zIndex: 9999,
      backgroundColor: "white", // helps with contrast
    }}
  >
    <button
      onClick={handleCloseMap}
      style={{
        position: "absolute",
        top: "20px",
        right: "30px",
        zIndex: 10000,
        background: "#fff",
        border: "none",
        fontSize: "20px",
        padding: "5px 10px",
        cursor: "pointer",
        borderRadius: "5px",
        boxShadow: "0 2px 10px rgba(0,0,0,0.2)"
      }}
    >
      X
    </button>

    <MapContainer
      center={[31.7917, -7.0926]}
      zoom={6}
      style={{ height: "100%", width: "100%" }}
      zoomControl={true}
    >
      <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
      {cities.map((city) =>
  city.latitude && city.longitude ? (
    <Marker
      key={`city-${city.id}`}
      position={[city.latitude, city.longitude]}
    >
      <Popup>
        <h4
          onClick={() => navigate(`/city/${city.id}`)}
          style={{ color: "#1e88e5", cursor: "pointer", textDecoration: "underline" }}
        >
          {city.name}
        </h4>
        <p>{city.description}</p>
        {city.videoUrl?.includes("youtube.com") && (
          <iframe
            width="250"
            height="140"
            src={city.videoUrl.replace("watch?v=", "embed/")}
            title={city.name}
            frameBorder="0"
            allowFullScreen
          />
        )}
      </Popup>
    </Marker>
  ) : null
)}

      {hotels.map((hotel) =>
              hotel.latitude && hotel.longitude ? (
                <Marker
                  key={`hotel-${hotel.id}`}
                  position={[hotel.latitude, hotel.longitude]}
                  icon={redIcon}
                >
                  <Popup>
                    <h4  onClick={() => navigate(`/hotel/${hotel.id}`)}
                      style={{ color: "#007bff", cursor: "pointer", textDecoration: "underline" }}
                        >
                      {hotel.name}
                   </h4>
                    <p>Note: {hotel.averageNote ?? "N/A"}</p>
                    {hotel.videoUrl?.includes("youtube.com") && (
                      <iframe
                        width="250"
                        height="140"
                        src={hotel.videoUrl.replace("watch?v=", "embed/")}
                        title={hotel.name}
                        frameBorder="0"
                        allowFullScreen
                      />
                    )}
                  </Popup>
                </Marker>
              ) : null
            )}
            {restaurants.map((restaurant) =>
  restaurant.latitude && restaurant.longitude ? (
    <Marker
      key={`restaurant-${restaurant.id}`}
      position={[restaurant.latitude, restaurant.longitude]}
      icon={greenIcon}
    >
      <Popup>
        <h4
          onClick={() => navigate(`/restaurant/${restaurant.id}`)}
          style={{ color: "#2e7d32", cursor: "pointer", textDecoration: "underline" }}
        >
          {restaurant.name}
        </h4>
        <p>Note: {restaurant.averageNote ?? "N/A"}</p>
        {restaurant.videoUrl?.includes("youtube.com") && (
          <iframe
            width="250"
            height="140"
            src={restaurant.videoUrl.replace("watch?v=", "embed/")}
            title={restaurant.name}
            frameBorder="0"
            allowFullScreen
          />
        )}
      </Popup>
    </Marker>
  ) : null
)}

    </MapContainer>
  </div>
)}



    </div>
  );
}
