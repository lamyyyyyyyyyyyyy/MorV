import { useState, useEffect } from "react";
import axios from "axios";
import {
  Box,
  Grid,
  TextField,
  Button,
  Card,
  CardContent,
  Typography,
  CardMedia,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Paper,
} from "@mui/material";
import AddIcon from "@mui/icons-material/Add";
import SaveIcon from "@mui/icons-material/Save";
import EditIcon from "@mui/icons-material/Edit";
import DeleteIcon from "@mui/icons-material/Delete";

export default function AddCityPage() {
  // ======= STATE =======
  const [form, setForm] = useState({
    name: "",
    latitude: "",
    longitude: "",
    description: "",
    videoUrl: "",
    imageUrl: "",
  });
  const [imageFile, setImageFile] = useState(null);
  const [imagePreviewUrl, setImagePreviewUrl] = useState("");

  const [lieux, setLieux] = useState([]);
  const [cities, setCities] = useState([]);

  const [editingCity, setEditingCity] = useState(null);
  const [editForm, setEditForm] = useState(null);
  const [editImageFile, setEditImageFile] = useState(null);
  const [editImagePreviewUrl, setEditImagePreviewUrl] = useState("");

  // ======= Fetch Cities =======
  useEffect(() => {
    fetchCities();
  }, []);

  const fetchCities = async () => {
    try {
      const res = await axios.get("http://localhost:8083/api/cities");
      setCities(res.data);
    } catch (error) {
      console.error("Failed to fetch cities", error);
    }
  };

  // ======= Handle Image Preview for New City =======
  useEffect(() => {
    if (!imageFile) {
      setImagePreviewUrl("");
      return;
    }
    const objectUrl = URL.createObjectURL(imageFile);
    setImagePreviewUrl(objectUrl);

    return () => URL.revokeObjectURL(objectUrl);
  }, [imageFile]);

  // ======= Handle Image Preview for Editing City =======
  useEffect(() => {
    if (!editImageFile) {
      setEditImagePreviewUrl("");
      return;
    }
    const objectUrl = URL.createObjectURL(editImageFile);
    setEditImagePreviewUrl(objectUrl);

    return () => URL.revokeObjectURL(objectUrl);
  }, [editImageFile]);

  // ======= LIEUX HANDLERS =======
  const addLieu = () =>
    setLieux([
      ...lieux,
      { name: "", description: "", imageFile: null, previewUrl: "" },
    ]);

  const updateLieu = (i, field, value) => {
    const updated = [...lieux];
    updated[i][field] = value;
    setLieux(updated);
  };

  // ======= ADD CITY =======
  const handleSubmit = async () => {
    try {
      let imageUrl = form.imageUrl;

      if (imageFile) {
        const formData = new FormData();
        formData.append("file", imageFile);
        const uploadRes = await axios.post(
          "http://localhost:8083/api/cities/upload-image",
          formData,
          { headers: { "Content-Type": "multipart/form-data" } }
        );
        imageUrl = uploadRes.data;
      }

      // Upload each lieu image
      const processedLieux = [];
      for (const lieu of lieux) {
        let lieuImageUrl = "";
        if (lieu.imageFile) {
          const lieuFormData = new FormData();
          lieuFormData.append("file", lieu.imageFile);
          const lieuUploadRes = await axios.post(
            "http://localhost:8083/api/cities/upload-image",
            lieuFormData,
            { headers: { "Content-Type": "multipart/form-data" } }
          );
          lieuImageUrl = lieuUploadRes.data;
        }
        processedLieux.push({
          name: lieu.name,
          description: lieu.description,
          imageUrl: lieuImageUrl,
        });
      }

      const cityData = {
        ...form,
        imageUrl,
        lieux: processedLieux,
      };

      await axios.post("http://localhost:8083/api/cities", cityData);
      alert("City added!");

      setForm({
        name: "",
        latitude: "",
        longitude: "",
        description: "",
        videoUrl: "",
        imageUrl: "",
      });
      setImageFile(null);
      setLieux([]);
      fetchCities();
    } catch (err) {
      console.error("Error submitting city:", err);
      alert("Failed to add city");
    }
  };

  // ======= EDIT CITY =======
  const openEditDialog = async (city) => {
    try {
      const res = await axios.get(`http://localhost:8083/api/cities/${city.id}`);
      // Add previewUrl for lieux from imageUrl for editing preview
      const lieuxWithPreview = (res.data.lieux || []).map((lieu) => ({
        ...lieu,
        previewUrl: lieu.imageUrl
          ? `http://localhost:8083${lieu.imageUrl}`
          : "",
        imageFile: null,
      }));
      setEditingCity(res.data);
      setEditForm({ ...res.data, lieux: lieuxWithPreview });
      setEditImageFile(null);
    } catch (err) {
      console.error("Failed to load full city", err);
      alert("Failed to load city data");
    }
  };

  const handleDialogUpdate = async () => {
    try {
      let updatedImageUrl = editForm.imageUrl;

      if (editImageFile) {
        const formData = new FormData();
        formData.append("file", editImageFile);
        const uploadRes = await axios.post(
          "http://localhost:8083/api/cities/upload-image",
          formData,
          { headers: { "Content-Type": "multipart/form-data" } }
        );
        updatedImageUrl = uploadRes.data;
      }

      // Process lieux in editForm
      const updatedLieux = [];
      for (const lieu of editForm.lieux) {
        let lieuImageUrl = lieu.imageUrl || "";
        if (lieu.imageFile) {
          const lieuFormData = new FormData();
          lieuFormData.append("file", lieu.imageFile);
          const lieuUploadRes = await axios.post(
            "http://localhost:8083/api/cities/upload-image",
            lieuFormData,
            { headers: { "Content-Type": "multipart/form-data" } }
          );
          lieuImageUrl = lieuUploadRes.data;
        }
        updatedLieux.push({
          name: lieu.name,
          description: lieu.description,
          imageUrl: lieuImageUrl,
        });
      }

      const updatedCity = {
        ...editForm,
        imageUrl: updatedImageUrl,
        lieux: updatedLieux,
      };

      await axios.put(`http://localhost:8083/api/cities/${editingCity.id}`, updatedCity);

      alert("City updated!");
      setEditingCity(null);
      setEditForm(null);
      setEditImageFile(null);
      fetchCities();
    } catch (err) {
      console.error("Update failed", err);
      alert("Failed to update city");
    }
  };

  // ======= DELETE CITY =======
  const handleDeleteCity = async (id) => {
    if (!window.confirm("Are you sure you want to delete this city?")) return;
    try {
      await axios.delete(`http://localhost:8083/api/cities/${id}`);
      alert("City deleted!");
      fetchCities();
    } catch (error) {
      console.error("Failed to delete city", error);
      alert("Failed to delete city");
    }
  };

  return (
    <>
      <nav
        style={{
          position: "fixed",
          top: 0,
          left: 0,
          right: 0,
          zIndex: 1000,
          padding: "16px",
          backgroundColor: "#ffffff",
          boxShadow: "0px 2px 10px rgba(0,0,0,0.1)",
          marginBottom: "20px",
        }}
      >
        <span style={{ color: "#007bff", fontWeight: "bold", fontSize: "28px" }}>
          ✈ MORVision.
        </span>
      </nav>

      <Box p={10} sx={{ backgroundColor: "#f9fafb", minHeight: "100vh" }}>
        <Typography variant="h4" gutterBottom color="black">
          ➕ Add a New City
        </Typography>

        <Paper elevation={3} sx={{ p: 3, mb: 4 }}>
          <Grid container spacing={2}>
            {["name", "latitude", "longitude", "description", "videoUrl"].map(
              (key) => (
                <Grid item xs={12} sm={6} md={4} key={key}>
                  <TextField
                    label={key.charAt(0).toUpperCase() + key.slice(1)}
                    fullWidth
                    size="small"
                    sx={{
                      "& .MuiInputBase-root": {
                        fontSize: 13,
                        height: 40,
                      },
                      "& .MuiInputLabel-root": {
                        fontSize: 13,
                      },
                    }}
                    value={form[key]}
                    onChange={(e) => setForm({ ...form, [key]: e.target.value })}
                  />
                </Grid>
              )
            )}

            <Grid item xs={12} sm={6} md={4}>
              <Button
                component="label"
                variant="outlined"
                fullWidth
                sx={{ height: "56px" }}
              >
                Upload City Image
                <input
                  type="file"
                  hidden
                  onChange={(e) => setImageFile(e.target.files[0])}
                />
              </Button>
              {imagePreviewUrl && (
                <Box mt={1}>
                  <img
                    src={imagePreviewUrl}
                    alt="City Preview"
                    style={{
                      width: "100%",
                      height: "180px",
                      objectFit: "cover",
                      borderRadius: "8px",
                    }}
                  />
                </Box>
              )}
            </Grid>

            <Grid item xs={12}>
              <Button
                variant="contained"
                startIcon={<AddIcon />}
                onClick={addLieu}
                sx={{ mr: 2 }}
              >
                Add Lieu
              </Button>
              <Button
                variant="contained"
                color="success"
                endIcon={<SaveIcon />}
                onClick={handleSubmit}
              >
                Submit City
              </Button>
            </Grid>
          </Grid>
        </Paper>

        {lieux.length > 0 && (
          <Box mb={4}>
            <Typography variant="h6" color="black">
              📍 Lieux
            </Typography>
            <Grid container spacing={2}>
              {lieux.map((lieu, i) => (
                <Grid item xs={12} sm={6} md={4} key={i}>
                  <Paper elevation={2} sx={{ p: 2 }}>
                    <TextField
                      label="Name"
                      fullWidth
                      value={lieu.name}
                      onChange={(e) => updateLieu(i, "name", e.target.value)}
                      sx={{ mb: 2 }}
                    />
                    <TextField
                      label="Description"
                      fullWidth
                      multiline
                      minRows={3}
                      value={lieu.description}
                      onChange={(e) =>
                        updateLieu(i, "description", e.target.value)
                      }
                      sx={{ mb: 2 }}
                    />

                    <Button
                      component="label"
                      variant="outlined"
                      fullWidth
                      sx={{ mb: 2 }}
                    >
                      Upload Lieu Image
                      <input
                        type="file"
                        hidden
                        accept="image/*"
                        onChange={(e) => {
                          const file = e.target.files[0];
                          if (file) {
                            const updated = [...lieux];
                            updated[i].imageFile = file;
                            updated[i].previewUrl = URL.createObjectURL(file);
                            setLieux(updated);
                          }
                        }}
                      />
                    </Button>

                    {lieu.previewUrl && (
                      <img
                        src={lieu.previewUrl}
                        alt="Lieu Preview"
                        style={{
                          width: "100%",
                          height: "120px",
                          objectFit: "cover",
                          borderRadius: "6px",
                        }}
                      />
                    )}
                  </Paper>
                </Grid>
              ))}
            </Grid>
          </Box>
        )}

        <Typography variant="h4" gutterBottom color="black">
          🏙️ Cities You Added
        </Typography>

        {cities.length === 0 ? (
          <Typography>No cities added yet.</Typography>
        ) : (
          <Grid container spacing={3}>
            {cities.map((city) => (
              <Grid item xs={12} sm={6} md={4} key={city.id}>
                <Card sx={{
                     width: 350,       // fixed width
                     height: 450,      // fixed height (adjust as you want)
                     display: "flex",
                     flexDirection: "column",
                     }}>
                  <CardMedia
                    component="img"
                    height="170"
                    image={`http://localhost:8083${city.imageUrl}`}
                    alt={city.name}
                    onError={(e) => {
                      e.target.src =
                        "https://via.placeholder.com/300x200?text=No+Image";
                    }}
                  />
                  <CardContent>
                    <Typography variant="h6">{city.name}</Typography>
                    <Typography variant="body2" color="textSecondary">
                      {city.description}
                    </Typography>
                    <Box display="flex" mt={2} justifyContent="center" gap={2}>
                      <Button
                        variant="outlined"
                        size="small"
                        startIcon={<EditIcon />}
                        onClick={() => openEditDialog(city)}
                      >
                        Edit
                      </Button>
                      <Button
                        variant="outlined"
                        size="small"
                        color="error"
                        startIcon={<DeleteIcon />}
                        onClick={() => handleDeleteCity(city.id)}
                      >
                        Delete
                      </Button>
                    </Box>
                  </CardContent>
                </Card>
              </Grid>
            ))}
          </Grid>
        )}

        {/* EDIT CITY DIALOG */}
        <Dialog
          open={!!editingCity}
          onClose={() => {
            setEditingCity(null);
            setEditForm(null);
            setEditImageFile(null);
          }}
          maxWidth="md"
          fullWidth
        >
          <DialogTitle>Edit City</DialogTitle>
          <DialogContent dividers>
            {editForm && (
              <>
                <Grid container spacing={2} mb={2}>
                  {["name", "latitude", "longitude", "description", "videoUrl"].map(
                    (key) => (
                      <Grid item xs={12} sm={6} key={key}>
                        <TextField
                          label={key.charAt(0).toUpperCase() + key.slice(1)}
                          fullWidth
                          size="small"
                          value={editForm[key]}
                          onChange={(e) =>
                            setEditForm({ ...editForm, [key]: e.target.value })
                          }
                        />
                      </Grid>
                    )
                  )}

                  <Grid item xs={12} sm={6}>
                    <Button
                      component="label"
                      variant="outlined"
                      fullWidth
                      sx={{ height: "40px" }}
                    >
                      Upload City Image
                      <input
                        type="file"
                        hidden
                        onChange={(e) => setEditImageFile(e.target.files[0])}
                      />
                    </Button>
                    {(editImagePreviewUrl || editForm.imageUrl) && (
                      <Box mt={1}>
                        <img
                          src={
                            editImagePreviewUrl ||
                            `http://localhost:8083${editForm.imageUrl}`
                          }
                          alt="City Preview"
                          style={{
                            width: "100%",
                            height: "180px",
                            objectFit: "cover",
                            borderRadius: "8px",
                          }}
                        />
                      </Box>
                    )}
                  </Grid>
                </Grid>

                <Typography variant="h6" mb={2}>
                  Lieux
                </Typography>

                <Button
  variant="contained"
  onClick={() => {
    const newLieu = { name: "", description: "", imageFile: null, previewUrl: "" };
    setEditForm({
      ...editForm,
      lieux: [...(editForm.lieux || []), newLieu],
    });
  }}
  sx={{ mb: 2 }}
>
  Add Lieu
</Button>


                {editForm.lieux && editForm.lieux.length > 0 && (
                  <Grid container spacing={2}>
                    {editForm.lieux.map((lieu, i) => (
                      <Grid item xs={12} sm={6} md={4} key={i}>
                        <Paper elevation={2} sx={{ p: 2 }}>
                          <TextField
                            label="Name"
                            fullWidth
                            value={lieu.name}
                            onChange={(e) => {
                              const updatedLieux = [...editForm.lieux];
                              updatedLieux[i].name = e.target.value;
                              setEditForm({ ...editForm, lieux: updatedLieux });
                            }}
                            sx={{ mb: 1 }}
                          />
                          <TextField
                            label="Description"
                            fullWidth
                            multiline
                            minRows={3}
                            value={lieu.description}
                            onChange={(e) => {
                              const updatedLieux = [...editForm.lieux];
                              updatedLieux[i].description = e.target.value;
                              setEditForm({ ...editForm, lieux: updatedLieux });
                            }}
                            sx={{ mb: 1 }}
                          />
                          <Button
                            component="label"
                            variant="outlined"
                            fullWidth
                            sx={{ mb: 1 }}
                          >
                            Upload Lieu Image
                            <input
                              type="file"
                              hidden
                              accept="image/*"
                              onChange={(e) => {
                                const file = e.target.files[0];
                                if (file) {
                                  const updatedLieux = [...editForm.lieux];
                                  updatedLieux[i].imageFile = file;
                                  updatedLieux[i].previewUrl =
                                    URL.createObjectURL(file);
                                  setEditForm({ ...editForm, lieux: updatedLieux });
                                }
                              }}
                            />
                          </Button>
                          {(lieu.previewUrl || lieu.imageUrl) && (
                            <img
                              src={
                                lieu.previewUrl ||
                                `http://localhost:8083${lieu.imageUrl}`
                              }
                              alt="Lieu Preview"
                              style={{
                                width: "100%",
                                height: "120px",
                                objectFit: "cover",
                                borderRadius: "6px",
                              }}
                            />
                          )}
                        </Paper>
                      </Grid>
                    ))}
                  </Grid>
                )}
              </>
            )}
          </DialogContent>
          <DialogActions>
            <Button
              onClick={() => {
                setEditingCity(null);
                setEditForm(null);
                setEditImageFile(null);
              }}
            >
              Cancel
            </Button>
            <Button variant="contained" onClick={handleDialogUpdate}>
              Save Changes
            </Button>
          </DialogActions>
        </Dialog>
      </Box>
    </>
  );
}
