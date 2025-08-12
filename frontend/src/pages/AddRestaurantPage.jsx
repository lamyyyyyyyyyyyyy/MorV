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
import { jwtDecode } from "jwt-decode";

export default function AddRestaurantPage() {
  const [form, setForm] = useState({
    name: "",
    address: "",
    latitude: "",
    longitude: "",
    phoneNumber: "",
    imageUrl: "",
    videoUrl: "", // ✅ added
  });

  const [tables, setTables] = useState([]);
  const [imageFile, setImageFile] = useState(null);
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [userRestaurants, setUserRestaurants] = useState([]);
  const [editingRestaurant, setEditingRestaurant] = useState(null);
  const [editForm, setEditForm] = useState(null);
  const [editImageFile, setEditImageFile] = useState(null);

  // Decode userId from JWT
  let userId = null;
  try {
    const token = localStorage.getItem("token");
    if (token) {
      const decoded = jwtDecode(token);
      userId = decoded.sub || null;
    }
  } catch (err) {
    console.error("token decode error:", err);
  }

  useEffect(() => {
    fetchRestaurants();
  }, []);

  const fetchRestaurants = async () => {
    try {
      const res = await axios.get(`http://localhost:8085/api/restaurants/user/${userId}`);
      setUserRestaurants(res.data);
    } catch (err) {
      console.error("Failed to fetch restaurants", err);
    }
  };

  const handleDeleteRestaurant = async (restaurantId) => {
    if (!window.confirm("Are you sure you want to delete this restaurant?")) return;

    try {
      await axios.delete(`http://localhost:8085/api/restaurants/${restaurantId}`);
      alert("Restaurant deleted!");
      fetchRestaurants();
    } catch (err) {
      console.error("Error deleting restaurant:", err);
      alert("Failed to delete restaurant");
    }
  };

  const addTable = () => {
    setTables([
      ...tables,
      {
        numberOfSeats: 0,
        available: true,
        imageUrl: "",
        imageFile: null,
      },
    ]);
  };

  const updateTable = (index, field, value) => {
    const updated = [...tables];
    updated[index][field] = field === "available" ? value === "true" : value;
    setTables(updated);
  };

  const handleSubmit = async () => {
    try {
      let imageUrl = form.imageUrl;

      if (imageFile) {
        const formData = new FormData();
        formData.append("file", imageFile);

        const uploadRes = await axios.post(
          "http://localhost:8085/api/restaurants/upload-image",
          formData,
          { headers: { "Content-Type": "multipart/form-data" } }
        );

        imageUrl = uploadRes.data;
      }

      const processedTables = [];

      for (const table of tables) {
        let tableImageUrl = table.imageUrl;

        if (table.imageFile) {
          const tableFormData = new FormData();
          tableFormData.append("file", table.imageFile);

          const tableUploadRes = await axios.post(
            "http://localhost:8085/api/restaurants/upload-image",
            tableFormData,
            { headers: { "Content-Type": "multipart/form-data" } }
          );

          tableImageUrl = tableUploadRes.data;
        }

        processedTables.push({
          numberOfSeats: table.numberOfSeats,
          available: table.available,
          imageUrl: tableImageUrl,
        });
      }

      const restaurantData = {
        ...form,
        imageUrl,
        tables: processedTables,
        userId,
      };

      await axios.post("http://localhost:8085/api/restaurants", restaurantData);
      alert("Restaurant added!");

      setForm({
        name: "",
        latitude: "",
        longitude: "",
        address: "",
        videoUrl: "",
        imageUrl: "",
        phoneNumber: "",
      });

      setImageFile(null);
      setTables([]);
      fetchRestaurants();
    } catch (err) {
      console.error("Error submitting restaurant:", err);
      alert("Failed to add restaurant");
    }
  };

  const openEditDialog = async (restaurant) => {
    try {
      const res = await axios.get(`http://localhost:8085/api/restaurants/${restaurant.id}`);
      setEditingRestaurant(res.data);
      setEditForm({ ...res.data, tables: res.data.tables || [] });
      setEditImageFile(null);
      setEditDialogOpen(true);
    } catch (err) {
      console.error("Failed to load full restaurant", err);
      alert("Failed to load full restaurant data");
    }
  };

  const handleDialogUpdate = async () => {
    try {
      let updatedImageUrl = editForm.imageUrl;

      if (editImageFile) {
        const mainFormData = new FormData();
        mainFormData.append("file", editImageFile);

        const uploadResponse = await axios.post(
          "http://localhost:8085/api/restaurants/upload-image",
          mainFormData,
          { headers: { "Content-Type": "multipart/form-data" } }
        );

        updatedImageUrl = uploadResponse.data;
      }

      const updatedTables = await Promise.all(
        editForm.tables.map(async (table) => {
          let tableImageUrl = table.imageUrl;

          if (!table.imageUrl && table.imageFile) {
            const tableFormData = new FormData();
            tableFormData.append("file", table.imageFile);

            const uploadTableResponse = await axios.post(
              "http://localhost:8085/api/restaurants/upload-image",
              tableFormData,
              { headers: { "Content-Type": "multipart/form-data" } }
            );

            tableImageUrl = uploadTableResponse.data;
          }

          return {
            numberOfSeats: table.numberOfSeats,
            available: table.available,
            imageUrl: tableImageUrl,
          };
        })
      );

      const updatedRestaurant = {
        ...editForm,
        imageUrl: updatedImageUrl,
        tables: updatedTables,
      };

      await axios.put(
        `http://localhost:8085/api/restaurants/${editingRestaurant.id}`,
        updatedRestaurant
      );

      alert("Restaurant updated!");
      setEditDialogOpen(false);
      setEditForm({
        name: "",
        latitude: "",
        longitude: "",
        address: "",
        videoUrl: "",
        imageUrl: "",
        phoneNumber: "",
        tables: [],
      });
      setEditImageFile(null);
      fetchRestaurants();
    } catch (error) {
      console.error("Error updating restaurant:", error);
      alert("Failed to update restaurant.");
    }
  };

  return (
    <> 

    <nav style={{
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        zIndex: 1000,
        padding: '16px',
        backgroundColor: '#ffffff',
        boxShadow: '0px 2px 10px rgba(0,0,0,1)',
        marginBottom: '20px'
    }}
    >
         <span style={{ color: '#007bff', fontWeight: 'bold', fontSize: '28px' }}>✈ MORVision.</span>
    </nav>  
   <Box p={4} sx={{ backgroundColor: '#f9fafb', minHeight: '100vh', pt: '100px', }}>
      <Typography variant="h4" gutterBottom color="black">
        ➕ Add a New Restaurant
      </Typography>
      
      <Paper elevation={3} sx={{ p:3, mb: 4, width: '100%'}}>
         <Grid container spacing={2} >
            {["name", "latitude", "longitude", "address", "phoneNumber", "videoUrl"].map((key) => 
             ( <Grid item xs={12} sm={6} md={4} key={key} >
                 <TextField 
                   label={key.charAt(0).toUpperCase() + key.slice(1)}
                   fullWidth
                   size="small"
                   sx={{
                      '& .MuiInputBase-root' : {fontSize: 13, height: 40},
                      '& .MuiInputLabel-root' :{fontSize: 13}

                   }}
                   value={form[key]}
                   onChange= {(e) => setForm({ ...form, [key]: e.target.value
        
                })}  />
                
              </Grid>
              ))}

              <Grid item xs={12} sm={6} md={4}>
                <Button
                  component="label"
                  variant="outlined"
                  fullWidth
                  sx={{ height: "56px" }}
                
                >
                    Upload Image
                <input 
                   type="file"
                   hidden
                   onChange={(e) => setImageFile(e.target.files[0]) } />
                </Button>
                {imageFile && (

                    <Box mt={1}>
                        <img
                        src={URL.createObjectURL(imageFile)}
                        alt="Preview"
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
                   onClick={addTable}
                   sx={{ mr:2 }}
                >
                    Add Table
                </Button>
                <Button
                  variant="contained"
                  color="success"
                  endIcon={<SaveIcon />}
                  onClick={handleSubmit}
                >
                    Submit Restaurant
                </Button>
              </Grid>
         </Grid>
        </Paper>
        {tables.length > 0 && (
            <Box mb={4} >
               <Typography variant="h6" color="black">🍽️ Tables</Typography>
              <Grid container spacing={2}  >
                  {tables.map((table,i) => (
                    <Grid item xs={12} sm={6} md={4} key={i}>
                    <Paper elevation={2} sx={{ p:2 }} >
                        <TextField
                            label="Number of Seats"
                            type="number"
                            fullWidth
                            value={table.numberOfSeats}
                            onChange={(e) => updateTable(i, "numberOfSeats", +e.target.value)}
                            sx={{ mb:2 }}
                        
                        />
                        <TextField
                          label="Available"
                          select
                          SelectProps={{ native: true }}
                          fullWidth
                          value={table.available}
                          onChange={(e) => updateTable(i, "available", e.target.value ) }
                          sx={{ mb:2 }}
                        >
                            <option value="true">Yes</option>
                            <option value="false">No</option>
                        </TextField>
                        <Button
                          component="label"
                          variant="outlined"
                          fullWidth
                          sx={{ mb:2 }}
                        >
                         Upload Table Image
                         <input
                           type="file"
                           hidden
                           accept="image/*"
                           onChange={(e) => {
                            const file = e.target.files[0];
                            if (file) {
                               const updated = [...tables];
                                updated[i].imageFile = file;
                                updated[i].previewUrl = URL.createObjectURL(file);
                                setTables(updated);
                            }
                           }}
                           />
                        </Button>
                       
                       {table.previewUrl && (
                        <img
                          src={table.previewUrl}
                          alt="Table"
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
        <Typography variant="h4" gutterBottom color="black" >
            🍴 Restaurants You Added
        </Typography>
        {userRestaurants.length === 0 ? (
            <Typography>No restaurants added yet.</Typography>
        ): (
            <Grid container spacing={3}>
                {userRestaurants.map((restaurant) =>(
                    <Grid item xs={12} sm={6} md={4} key={restaurant.id}>
                       <Card>
                         <CardMedia 
                           component="img"
                           height="170"
                           image={`http://localhost:8085${restaurant.imageUrl}`}
                           alt={restaurant.name}
                           onError={(e) => {
                            e.target.src =  "https://via.placeholder.com/300x200?text=No+Image";
                           }} 
                         />
                         <CardContent>
                            <Typography variant="h6">{restaurant.name}</Typography>
                            <Typography variant="body2" color="textSecondary">
                                {restaurant.address}
                            </Typography>
                            <Box display="flex" gap={1} mt={1}>
                                <Button 
                                    variant="outlined"
                                    startIcon={<EditIcon />}
                                    onClick={() =>openEditDialog(restaurant)}
                                >
                                    Modify
                                </Button>
                                <Button 
                                    variant="outlined"
                                    color="error"
                                    startIcon={<DeleteIcon />}
                                    onClick={() => handleDeleteRestaurant(restaurant.id) }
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
        <Dialog open={!!editingRestaurant} onClose={ () => setEditingRestaurant(null)}  fullWidth >
            <DialogTitle>🛠️ Update Restaurant</DialogTitle>
            <DialogContent>
                {editForm && 
                ["name", "address", "latitude", "longitude", "phoneNumber"].map((key) => (
                    <TextField
                        key={key}
                        fullWidth
                        margin="normal"
                        label= {key.charAt(0).toUpperCase() + key.slice(1)}
                        value={editForm[key]}
                        onChange={(e) => setEditForm({ ...editForm, [key]: e.target.value   })}
                    />
                ))}
                <Button component="label" variant="outlined" fullWidth sx={{ mt: 2 }} >
                    Upload New Image
                    <input
                      type="file"
                      hidden
                      onChange={(e) => setEditImageFile(e.target.files[0])  }
                    />
                </Button>
                <Box mt={2} >
                  <img src={
                    editImageFile
                    ? URL.createObjectURL(editImageFile)
                    :`http://localhost:8085${editForm?.imageUrl}`  } 
                     onError={(e) => {
                        e.target.src = "https://via.placeholder.com/300x200?text=No+Image";
                     }}
                     alt="Preview"
                     style={{ width: "100%", height: "200px", objectFit: "cover" }}
                    />
                </Box>
                 {editForm?.tables && (
            <Box mt={4}>
              <Typography variant="h6">🍽️ Edit Tables</Typography>
              {editForm.tables.map((table, index) => (
                <Paper key={index} elevation={1} sx={{ p: 2, my: 1 }}>
                  <TextField
                    label="Number of Seats"
                    type="number"
                    fullWidth
                    value={table.numberOfSeats}
                    onChange={(e) => {
                      const updated = [...editForm.tables];
                      updated[index].numberOfSeats = Number(e.target.value);
                      setEditForm({ ...editForm, tables: updated });
                    }}
                    sx={{ mb: 2 }}
                  />
                  <TextField
                    label="Available"
                    select
                    SelectProps={{ native: true }}
                    fullWidth
                    value={table.available}
                    onChange={(e) => {
                      const updated = [...editForm.tables];
                      updated[index].available = e.target.value === "true";
                      setEditForm({ ...editForm, tables: updated });
                    }}
                    sx={{ mb: 2 }}
                  >
                    <option value="true">Yes</option>
                    <option value="false">No</option>
                  </TextField>

                  <Button
                    component="label"
                    variant="outlined"
                    fullWidth
                    sx={{ mb: 2 }}
                  >
                    Upload Table Image
                    <input
                      type="file"
                      hidden
                      accept="image/*"
                      onChange={(e) => {
                        const file = e.target.files[0];
                        if (file) {
                          const updated = [...editForm.tables];
                          updated[index].imageFile = file;
                          updated[index].previewUrl = URL.createObjectURL(file);
                          setEditForm({ ...editForm, tables: updated });
                        }
                      }}
                    />
                  </Button>

                  {table.previewUrl && (
                    <img
                      src={table.previewUrl}
                      alt="Table Preview"
                      style={{
                        width: "100%",
                        height: "120px",
                        objectFit: "cover",
                        borderRadius: "6px",
                      }}
                    />
                  )}
                </Paper>
              ))}
              <Button
                variant="outlined"
                startIcon={<AddIcon />}
                onClick={() => {
                  const newTables = [...editForm.tables, {
                    numberOfSeats: 0,
                    available: true,
                    imageFile: null,
                    previewUrl: ""
                  }];
                  setEditForm({ ...editForm, tables: newTables });
                }}
                sx={{ mt: 2 }}
              >
                Add Table
              </Button>
            </Box>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setEditingRestaurant(null)}>Cancel</Button>
          <Button onClick={handleDialogUpdate} variant="contained" color="primary">
            Save Changes
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  </>
  );
 }

