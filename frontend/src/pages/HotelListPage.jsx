import { useEffect, useState } from "react";
import axios from "axios";
import {
  Box,
  Card,
  CardContent,
  CardMedia,
  Typography,
  Button,
  Grid,
  Chip,
  Container,
  Divider,
} from "@mui/material";
import Navbar from "../components/Navbar";

const MOROCCAN_CITIES = [
  "Casablanca", "Rabat", "Marrakech", "Fes", "Tangier", "Agadir", "Essaouira",
  "Oujda", "Kenitra", "Tetouan", "Safi", "El Jadida", "Nador", "Khouribga",
  "Beni Mellal", "Errachidia", "Mohammedia", "Temara", "Meknes", "Taza",
  "Larache", "Ouarzazate", "Guelmim", "Al Hoceima", "Settat", "Berrechid",
  "Ksar El Kebir", "Khenifra", "Taourirt", "Tiznit", "Sidi Kacem", "Sidi Slimane",
  "Azrou", "Midelt", "Zagora", "Tinghir", "Tan-Tan", "Laayoune", "Dakhla",
  "Smara", "Boujdour", "Assilah", "Chefchaouen", "Tiflet", "Fnideq", "Jerada",
  "Skhirat", "Taroudant", "Youssoufia", "Berkane", "Ouazzane", "Ifrane", "Sefrou",
  "Guercif"
];

export default function HotelListPage() {
  const [hotels, setHotels] = useState([]);
  const [filteredHotels, setFilteredHotels] = useState([]);
  const [selectedCity, setSelectedCity] = useState("");

  useEffect(() => {
    axios.get("http://localhost:8084/api/hotels").then((res) => {
      setHotels(res.data);
      setFilteredHotels(res.data);
    });
  }, []);

  const filterByCity = (city) => {
    setSelectedCity(city);
    if (city === "") {
      setFilteredHotels(hotels);
    } else {
      const filtered = hotels.filter((hotel) =>
        hotel.address?.toLowerCase().includes(city.toLowerCase())
      );
      setFilteredHotels(filtered);
    }
  };

  const handleLogout = () => {
    // Example: Clear tokens, redirect, or just show a message
    localStorage.removeItem("token"); // if you're storing JWT
    alert("You have been logged out.");
    window.location.href = "/"; // redirect to login page
  };

  return (
    <>
      <Navbar onLogout={handleLogout} />
      <Box  sx={{ minHeight: "100vh", bgcolor: "white" }}>
      <Container maxWidth="lg" sx={{ mt: 4 }}>
        <Typography variant="h4" gutterBottom fontWeight="bold" color= "black">
          🏨 Explore Hotels in Morocco
        </Typography>

        <Box
          sx={{
            overflowX: "auto",
            pb: 2,
            mb: 3,
            display: "flex",
            gap: 1,
            flexWrap: { xs: "nowrap", sm: "wrap" },
          }}
        >
          <Chip
            label="All"
            clickable
            color={selectedCity === "" ? "primary" : "default"}
            onClick={() => filterByCity("")}
            sx={{ flexShrink: 0 }}
          />
          {MOROCCAN_CITIES.map((city) => (
            <Chip
              key={city}
              label={city}
              clickable
              color={selectedCity === city ? "primary" : "default"}
              onClick={() => filterByCity(city)}
              sx={{ flexShrink: 0 }}
            />
          ))}
        </Box>

        <Divider sx={{ mb: 3 }} />

        <Grid container spacing={3}>
          {filteredHotels.length === 0 ? (
            <Grid item xs={12}>
              <Typography variant="h6" color="text.secondary">
                No hotels found in this city.
              </Typography>
            </Grid>
          ) : (
            filteredHotels.map((hotel) => (
              <Grid item xs={12} sm={6} md={4} key={hotel.id}>
                <Card sx={{ height: "100%", boxShadow: 3, borderRadius: 2 }}>
                  <CardMedia
                    component="img"
                    height="200"
                    image={`http://localhost:8084${hotel.imageUrl}`}
                    alt={hotel.name}
                    onError={(e) => {
                      e.target.src =
                        "https://via.placeholder.com/400x300?text=No+Image";
                    }}
                  />
                  <CardContent>
                    <Typography variant="h6" gutterBottom>
                      {hotel.name}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      {hotel.address}
                    </Typography>
                    <Box mt={2}>
                      <Button
                        variant="contained"
                        color="primary"
                        fullWidth
                        href={`/hotel/${hotel.id}`}
                      >
                        View Details
                      </Button>
                    </Box>
                  </CardContent>
                </Card>
              </Grid>
            ))
          )}
        </Grid>
      </Container>
      </Box>
    </>
  );
}
