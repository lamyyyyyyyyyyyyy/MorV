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

export default function TransportListPage() {
  const [transports, setTransports] = useState([]);
  const [filteredTransports, setFilteredTransports] = useState([]);
  const [selectedCity, setSelectedCity] = useState("");

  useEffect(() => {
    axios.get("http://localhost:8086/api/transports").then((res) => {
      // Only include transports that are marked as available
      const availableTransports = res.data.filter((t) => t.available === true);
      setTransports(availableTransports);
      setFilteredTransports(availableTransports);
    });
  }, []);

  const filterByCity = (city) => {
    setSelectedCity(city);
    if (city === "") {
      setFilteredTransports(transports);
    } else {
      const filtered = transports.filter((t) =>
        t.targetLocation?.toLowerCase().includes(city.toLowerCase())
      );
      setFilteredTransports(filtered);
    }
  };

  const handleLogout = () => {
    // Example: Clear tokens, redirect, or just show a message
    localStorage.removeItem("token"); // if you're storing JWT
    alert("You have been logged out.");
    window.location.href = "/"; // redirect to login page
  };

  return (
    <Box sx={{ backgroundColor: "#fff", minHeight: "100vh" }}>
      <Navbar onLogout={handleLogout} />
      <Container maxWidth="lg" sx={{ mt: 4 , minHeight: "100vh", backgroundColor: "#ffffff",}}>
        <Typography variant="h4" gutterBottom fontWeight="bold" color="black">
          🚐 Available Transports in Morocco
        </Typography>

        <Box
          sx={{
            overflowX: "auto",
            pb: 2,
            mb: 3,
            display: "flex",
            gap: 1,
            flexWrap: { xs: "nowrap", sm: "wrap" },
            overflowX: "hidden",
            backgroundColor: "#fff",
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
          {filteredTransports.length === 0 ? (
            <Grid item xs={12}>
              <Typography variant="h6" color="text.secondary">
                No available transports found in this city.
              </Typography>
            </Grid>
          ) : (
            filteredTransports.map((t) => (
              <Grid item xs={12} sm={6} md={4} key={t.id}>
                <Card sx={{ height: "100%", boxShadow: 3, borderRadius: 2 }}>
                  <CardMedia
                    component="img"
                    height="200"
                    image={`http://localhost:8086${t.carImageUrl}`}
                    alt={t.carName}
                    onError={(e) =>
                      (e.target.src = "https://via.placeholder.com/400x300?text=No+Image")
                    }
                  />
                  <CardContent>
                    <Typography variant="h6" gutterBottom>
                      {t.carName}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      Route: {t.targetLocation}
                    </Typography>
                    <Typography
                      variant="body2"
                      color="success.main"
                      fontWeight="bold"
                    >
                      Available
                    </Typography>

                    <Box mt={2}>
                      <Button
                        variant="contained"
                        color="primary"
                        fullWidth
                        href={`/transport/${t.id}`}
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
    
  );
}
