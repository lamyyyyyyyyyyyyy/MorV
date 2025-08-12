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


export default function AddHotelPage() {
  const [form, setForm] = useState({
    name: "",
    latitude: "",
    longitude: "",
    address: "",
    videoUrl: "",
    imageUrl: "",
    phoneNumber: "",
  });
  const [imageFile, setImageFile] = useState(null);
  const [rooms, setRooms] = useState([]);
  const [userHotels, setUserHotels] = useState([]);
  const [editingHotel, setEditingHotel] = useState(null);
  const [editForm, setEditForm] = useState(null);
  const [editImageFile, setEditImageFile] = useState(null);

  const handleDeleteHotel = async (hotelId) => {
  if (!window.confirm("Are you sure you want to delete this hotel?")) return;

  try {
    await axios.delete(`http://localhost:8084/api/hotels/${hotelId}`);
    alert("Hotel deleted!");
    fetchHotels(); // Refresh the list
  } catch (err) {
    console.error("Error deleting hotel:", err);
    alert("Failed to delete hotel");
  }
};


 let userId = null;

try {
  const token = localStorage.getItem("token");
  if (token) {
    const decoded = jwtDecode(token);
    userId = decoded.sub || null; // assuming sub = email, or you can use decoded.userId
  }
} catch (err) {
  console.error("Failed to decode token", err);
}


  useEffect(() => {
    fetchHotels();
  }, []);

  const fetchHotels = () => {
    axios.get(`http://localhost:8084/api/hotels/user/${userId}`).then((res) => {
      setUserHotels(res.data);
    });
  };

  const addRoom = () => setRooms([...rooms, { category: "", available: 0, price: 0, imageFile: null, previewUrl: "" }]);

  const updateRoom = (i, field, value) => {
    const updated = [...rooms];
    updated[i][field] = value;
    setRooms(updated);
  };

  const handleSubmit = async () => {
  try {
    let imageUrl = form.imageUrl;

    if (imageFile) {
      const formData = new FormData();
      formData.append("file", imageFile);

      const uploadRes = await axios.post(
        "http://localhost:8084/api/hotels/upload-image",
        formData,
        { headers: { "Content-Type": "multipart/form-data" } }
      );

      imageUrl = uploadRes.data;
    }

    // Upload each room image
    const processedRooms = [];
    for (const room of rooms) {
      let roomImageUrl = "";
      if (room.imageFile) {
        const roomFormData = new FormData();
        roomFormData.append("file", room.imageFile);
        const roomUploadRes = await axios.post(
          "http://localhost:8084/api/hotels/upload-image",
          roomFormData,
          { headers: { "Content-Type": "multipart/form-data" } }
        );
        roomImageUrl = roomUploadRes.data;
      }

      processedRooms.push({
        category: room.category,
        available: room.available,
        price: room.price,
        imageUrl: roomImageUrl,
      });
    }

    const hotelData = {
      ...form,
      imageUrl,
      rooms: processedRooms,
      userId,
    };

    await axios.post("http://localhost:8084/api/hotels", hotelData);
    alert("Hotel added!");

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
    setRooms([]);
    fetchHotels();
  } catch (err) {
    console.error("Error submitting hotel:", err);
    alert("Failed to add hotel");
  }
};

 const openEditDialog = async (hotel) => {
  try {
    const res = await axios.get(`http://localhost:8084/api/hotels/${hotel.id}`);
    setEditingHotel(res.data);
    setEditForm({ ...res.data, rooms: res.data.rooms || [] });
    setEditImageFile(null);
  } catch (err) {
    console.error("Failed to load full hotel", err);
    alert("Failed to load full hotel data");
  }
};

  const handleDialogUpdate = async () => {
  try {
    let updatedImageUrl = editForm.imageUrl;

    if (editImageFile) {
      const formData = new FormData();
      formData.append("file", editImageFile);

      const uploadRes = await axios.post(
        "http://localhost:8084/api/hotels/upload-image",
        formData,
        { headers: { "Content-Type": "multipart/form-data" } }
      );

      updatedImageUrl = uploadRes.data;
    }

    // Process room images in editForm
    const updatedRooms = [];

    for (const room of editForm.rooms) {
      let roomImageUrl = room.imageUrl || "";

      if (room.imageFile) {
        const roomFormData = new FormData();
        roomFormData.append("file", room.imageFile);
        const roomUploadRes = await axios.post(
          "http://localhost:8084/api/hotels/upload-image",
          roomFormData,
          { headers: { "Content-Type": "multipart/form-data" } }
        );
        roomImageUrl = roomUploadRes.data;
      }

      updatedRooms.push({
        category: room.category,
        available: room.available,
        price: room.price,
        imageUrl: roomImageUrl,
      });
    }

    const updatedHotel = {
      ...editForm,
      imageUrl: updatedImageUrl,
      rooms: updatedRooms,
    };

    await axios.put(`http://localhost:8084/api/hotels/${editingHotel.id}`, updatedHotel);

    alert("Hotel updated!");
    setEditingHotel(null);
    setEditForm(null);
    setEditImageFile(null);
    fetchHotels();
  } catch (err) {
    console.error("Update failed", err);
    alert("Failed to update hotel");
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
  boxShadow: '0px 2px 10px rgba(0,0,0,0.1)',
  marginBottom: '20px'
}}>
  <span style={{ color: '#007bff', fontWeight: 'bold', fontSize: '28px' }}>✈ MORVision.</span>
</nav>

    <Box p={4} sx={{ backgroundColor: '#f9fafb', minHeight: '100vh' }}>
      <Typography variant="h4" gutterBottom color="black">
  ➕ Add a New Hotel
</Typography>


      <Paper elevation={3} sx={{ p: 3, mb: 4 }}>
        <Grid container spacing={2}>
          {["name", "latitude", "longitude", "address", "phoneNumber", "videoUrl"].map((key) => (
            <Grid item xs={12} sm={6} md={4} key={key}>
              <TextField
                label={key.charAt(0).toUpperCase() + key.slice(1)}
                fullWidth
                size="small"
                 sx={{
          '& .MuiInputBase-root': {
            fontSize: 13,         // ✅ smaller font inside input
            height: 40            // ✅ smaller height
          },
          '& .MuiInputLabel-root': {
            fontSize: 13          // ✅ smaller label
          }
        }}
                value={form[key]}
                onChange={(e) => setForm({ ...form, [key]: e.target.value })}
              />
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
                onChange={(e) => setImageFile(e.target.files[0])}
              />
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
              onClick={addRoom}
              sx={{ mr: 2 }}
            >
              Add Room
            </Button>
            <Button
              variant="contained"
              color="success"
              endIcon={<SaveIcon />}
              onClick={handleSubmit}
            >
              Submit Hotel
            </Button>
          </Grid>
        </Grid>
      </Paper>

      {rooms.length > 0 && (
        <Box mb={4}>
          <Typography variant="h6" color="black">🛏️ Rooms</Typography>
          <Grid container spacing={2}>
            {rooms.map((room, i) => (
              <Grid item xs={12} sm={6} md={4} key={i}>
                <Paper elevation={2} sx={{ p: 2 }}>
                  <TextField
                    label="Category"
                    fullWidth
                    value={room.category}
                    onChange={(e) => updateRoom(i, "category", e.target.value)}
                    sx={{ mb: 2 }}
                  />

                  <TextField
                    label="Available"
                    type="number"
                    fullWidth
                    value={room.available}
                    onChange={(e) => updateRoom(i, "available", +e.target.value)}
                    sx={{ mb: 2 }}
                   />

                   <TextField
                    label="Price"
                    type="number"
                    fullWidth
                    value={room.price}
                    onChange={(e) => updateRoom(i, "price", +e.target.value)}
                    sx={{ mb: 2 }}
                   />

                 <Button
                  component="label"
                  variant="outlined"
                  fullWidth
                 sx={{ mb: 2 }}
                 >
                   Upload Room Image
                <input
                  type="file"
                  hidden
                  accept="image/*"
                  onChange={(e) => {
                  const file = e.target.files[0];
                  if (file) {
                 const updated = [...rooms];
                 updated[i].imageFile = file;
                updated[i].previewUrl = URL.createObjectURL(file);
                setRooms(updated);
               }
             }}
         />
       </Button>

       {room.previewUrl && (
       <img
         src={room.previewUrl}
         alt="Room"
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
        🏨 Hotels You Added
      </Typography>

      {userHotels.length === 0 ? (
        <Typography>No hotels added yet.</Typography>
      ) : (
        <Grid container spacing={3}>
          {userHotels.map((hotel) => (
            <Grid item xs={12} sm={6} md={4} key={hotel.id}>
              <Card>
                <CardMedia
                  component="img"
                  height="170"
                  image={`http://localhost:8084${hotel.imageUrl}`}
                  alt={hotel.name}
                  onError={(e) => {
                    e.target.src = "https://via.placeholder.com/300x200?text=No+Image";
                  }}
                />
                <CardContent>
                  <Typography variant="h6">{hotel.name}</Typography>
                  <Typography variant="body2" color="textSecondary">
                    {hotel.address}
                  </Typography>
                  <Box display="flex" gap={1} mt={1}>
                     <Button
                       variant="outlined"
                       startIcon={<EditIcon />}
                       onClick={() => openEditDialog(hotel)}
                      >
                      Modify
                   </Button>
                   <Button
                    variant="outlined"
                    color="error"
                    startIcon={<DeleteIcon />}
                    onClick={() => handleDeleteHotel(hotel.id)}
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

      <Dialog open={!!editingHotel} onClose={() => setEditingHotel(null)} fullWidth>
        <DialogTitle>🛠️ Update Hotel</DialogTitle>
        <DialogContent>
          {editForm &&
            ["name", "address", "latitude", "longitude", "videoUrl"].map((key) => (
              <TextField
                key={key}
                fullWidth
                margin="normal"
                label={key.charAt(0).toUpperCase() + key.slice(1)}
                value={editForm[key]}
                onChange={(e) => setEditForm({ ...editForm, [key]: e.target.value })}
              />
            ))}

          <Button component="label" variant="outlined" fullWidth sx={{ mt: 2 }}>
            Upload New Image
            <input
              type="file"
              hidden
              onChange={(e) => setEditImageFile(e.target.files[0])}
            />
          </Button>

          <Box mt={2}>
            <img
              src={
                editImageFile
                  ? URL.createObjectURL(editImageFile)
                  : `http://localhost:8084${editForm?.imageUrl}`
              }
              onError={(e) => {
                e.target.src = "https://via.placeholder.com/300x200?text=No+Image";
              }}
              alt="Preview"
              style={{ width: "100%", height: "200px", objectFit: "cover" }}
            />
          </Box>
          {editForm?.rooms && (
  <Box mt={4}>
    <Typography variant="h6">🛏️ Edit Rooms</Typography>
    {editForm.rooms.map((room, index) => (
      <Paper key={index} elevation={1} sx={{ p: 2, my: 1 }}>
        <TextField
          label="Category"
          fullWidth
          value={room.category}
          onChange={(e) => {
            const updatedRooms = [...editForm.rooms];
            updatedRooms[index].category = e.target.value;
            setEditForm({ ...editForm, rooms: updatedRooms });
          }}
          sx={{ mb: 2 }}
        />
        <TextField
          label="Available"
          type="number"
          fullWidth
          value={room.available}
          onChange={(e) => {
            const updatedRooms = [...editForm.rooms];
            updatedRooms[index].available = Number(e.target.value);
            setEditForm({ ...editForm, rooms: updatedRooms });
          }}
          sx={{ mb: 2 }}
        />
        <TextField
          label="Price"
          type="number"
          fullWidth
          value={room.price}
          onChange={(e) => {
            const updatedRooms = [...editForm.rooms];
            updatedRooms[index].price = Number(e.target.value);
            setEditForm({ ...editForm, rooms: updatedRooms });
          }}
          sx={{ mb: 2 }}
        />
        <Button
  component="label"
  variant="outlined"
  fullWidth
  sx={{ mb: 2 }}
>
  Upload Room Image
  <input
    type="file"
    hidden
    accept="image/*"
    onChange={(e) => {
      const file = e.target.files[0];
      if (file) {
        const updatedRooms = [...editForm.rooms];
        updatedRooms[index].imageFile = file;
        updatedRooms[index].previewUrl = URL.createObjectURL(file);
        setEditForm({ ...editForm, rooms: updatedRooms });
      }
    }}
  />
</Button>

{room.previewUrl && (
  <img
    src={room.previewUrl}
    alt="Room Preview"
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
      const newRooms = [...editForm.rooms, {
      category: "",
      available: 0,
      price: 0,
      imageFile: null,
      previewUrl: ""
    }];
    setEditForm({ ...editForm, rooms: newRooms });
  }}
  sx={{ mt: 2 }}
>
  Add Room
</Button>

  </Box>
)}


  </DialogContent>
   <DialogActions>
      <Button onClick={() => setEditingHotel(null)}>Cancel</Button>
        <Button onClick={handleDialogUpdate} variant="contained" color="primary">
            Save Changes
        </Button>
      </DialogActions>
</Dialog>
</Box>
    </>
  );
}