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

export default function RestaurantListPage() {
  const [restaurants, setRestaurants] = useState([]);
  const [filteredRestaurants, setFilteredRestaurants] = useState([]);
  const [selectedCity, setSelectedCity] = useState("");

  useEffect(() => {
    axios.get("http://localhost:8085/api/restaurants").then((res) => {
      setRestaurants(res.data);
      setFilteredRestaurants(res.data);
    });
  }, []);

  const filterByCity = (city) => {
    setSelectedCity(city);
    if (city === "") {
      setFilteredRestaurants(restaurants);
    } else {
      const filtered = restaurants.filter((resto) =>
        resto.address?.toLowerCase().includes(city.toLowerCase())
      );
      setFilteredRestaurants(filtered);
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
      <Box sx={{ minHeight: "100vh", bgcolor: "white" }}>
      <Container maxWidth="lg" sx={{ mt: 4 }}>
        <Typography variant="h4" gutterBottom fontWeight="bold" color="black">
          🍽 Explore Restaurants in Morocco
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
          {filteredRestaurants.length === 0 ? (
            <Grid item xs={12}>
              <Typography variant="h6" color="text.secondary">
                No restaurants found in this city.
              </Typography>
            </Grid>
          ) : (
            filteredRestaurants.map((resto) => (
              <Grid item xs={12} sm={6} md={4} key={resto.id}>
                <Card sx={{ height: "100%", boxShadow: 3, borderRadius: 2 }}>
                  <CardMedia
                    component="img"
                    height="200"
                    image={`http://localhost:8085${resto.imageUrl}`}
                    alt={resto.name}
                    onError={(e) => {
                      e.target.src = "https://via.placeholder.com/400x300?text=No+Image";
                    }}
                  />
                  <CardContent>
                    <Typography variant="h6" gutterBottom>
                      {resto.name}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      {resto.address}
                    </Typography>
                    <Box mt={2}>
                      <Button
                        variant="contained"
                        color="primary"
                        fullWidth
                        href={`/restaurant/${resto.id}`}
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
