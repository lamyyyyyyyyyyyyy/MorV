import React, { useState, useEffect } from "react";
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
  FormControlLabel,
  Checkbox,
} from "@mui/material";
import AddIcon from "@mui/icons-material/Add";
import SaveIcon from "@mui/icons-material/Save";
import EditIcon from "@mui/icons-material/Edit";
import DeleteIcon from "@mui/icons-material/Delete";
import { jwtDecode } from "jwt-decode"; // ✅ Correct way to import


export default function AddTransportPage() {
  const [form, setForm] = useState({
    ownerName: "",
    phoneNumber: "",
    carName: "",
    targetFrom: "",
    targetTo: "",
    available: false,
    userId: "",
  });
  const [carImageFile, setCarImageFile] = useState(null);
  const [ownerImageFile, setOwnerImageFile] = useState(null);

  const [userTransports, setUserTransports] = useState([]);
  const [editingTransport, setEditingTransport] = useState(null);
  const [editForm, setEditForm] = useState(null);
  const [editCarImageFile, setEditCarImageFile] = useState(null);
  const [editOwnerImageFile, setEditOwnerImageFile] = useState(null);

  // Decode user ID from token if available
  useEffect(() => {
    try {
      const token = localStorage.getItem("token");
      if (token) {
        const decoded = jwtDecode(token);
        setForm((f) => ({ ...f, userId: decoded.sub || "" }));
        fetchTransports(decoded.sub);
      }
    } catch (err) {
      console.error("Failed to decode token", err);
    }
  }, []);

  const fetchTransports = (userIdParam) => {
    if (!userIdParam) return;
    axios
      .get(`http://localhost:8086/api/transports/user/${userIdParam}`)
      .then((res) => {
        setUserTransports(res.data);
      })
      .catch((err) => console.error("Failed to fetch transports:", err));
  };

  const handleSubmit = async () => {
    try {
      // Compose targetLocation from from/to
      const targetLocation = form.targetFrom + " to " + form.targetTo;

      const transportData = {
        ownerName: form.ownerName,
        phoneNumber: form.phoneNumber,
        carName: form.carName,
        targetLocation,
        available: form.available,
        userId: form.userId,
      };

      const multipartData = new FormData();
      multipartData.append("data", new Blob([JSON.stringify(transportData)], { type: "application/json" }));
      if (carImageFile) multipartData.append("carImage", carImageFile);
      if (ownerImageFile) multipartData.append("ownerImage", ownerImageFile);

      await axios.post("http://localhost:8086/api/transports", multipartData, {
        headers: { "Content-Type": "multipart/form-data" },
      });

      alert("Transport added!");
      setForm({
        ownerName: "",
        phoneNumber: "",
        carName: "",
        targetFrom: "",
        targetTo: "",
        available: false,
        userId: form.userId,
      });
      setCarImageFile(null);
      setOwnerImageFile(null);
      fetchTransports(form.userId);
    } catch (err) {
      console.error("Failed to add transport:", err);
      alert("Failed to add transport");
    }
  };

  const openEditDialog = (transport) => {
    // Split targetLocation into from/to
    const [from, to] = (transport.targetLocation || "").split(" to ");
    setEditingTransport(transport);
    setEditForm({
      ...transport,
      targetFrom: from || "",
      targetTo: to || "",
    });
    setEditCarImageFile(null);
    setEditOwnerImageFile(null);
  };

  const handleUpdate = async () => {
    try {
      const targetLocation = editForm.targetFrom + " to " + editForm.targetTo;
      const updatedData = {
        ownerName: editForm.ownerName,
        phoneNumber: editForm.phoneNumber,
        carName: editForm.carName,
        targetLocation,
        available: editForm.available,
        userId: editForm.userId,
      };

      const multipartData = new FormData();
      multipartData.append("data", new Blob([JSON.stringify(updatedData)], { type: "application/json" }));
      if (editCarImageFile) multipartData.append("carImage", editCarImageFile);
      if (editOwnerImageFile) multipartData.append("ownerImage", editOwnerImageFile);

      await axios.put(`http://localhost:8086/api/transports/${editingTransport.id}`, multipartData, {
        headers: { "Content-Type": "multipart/form-data" },
      });

      alert("Transport updated!");
      setEditingTransport(null);
      setEditForm(null);
      setEditCarImageFile(null);
      setEditOwnerImageFile(null);
      fetchTransports(editForm.userId);
    } catch (err) {
      console.error("Update failed:", err);
      alert("Failed to update transport");
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this transport?")) return;
    try {
      await axios.delete(`http://localhost:8086/api/transports/${id}`);
      alert("Transport deleted!");
      fetchTransports(form.userId);
    } catch (err) {
      console.error("Failed to delete transport:", err);
      alert("Failed to delete transport");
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
     <Box p={4} sx={{ backgroundColor: '#f9fafb', minHeight: '100vh',  paddingTop: '80px'  }}>
      <Typography variant="h4" gutterBottom color="black">
        ➕ Add Transport
      </Typography>

      <Paper elevation={3} sx={{ p: 3, mb: 4 }}>
        <Grid container spacing={2}>
          {[
            { label: "Owner Name", name: "ownerName", type: "text" },
            { label: "Phone Number", name: "phoneNumber", type: "tel" },
            { label: "Car Name", name: "carName", type: "text" },
            { label: "Target From", name: "targetFrom", type: "text" },
            { label: "Target To", name: "targetTo", type: "text" },
          ].map(({ label, name, type }) => (
            <Grid item xs={12} sm={6} key={name}>
              <TextField
                label={label}
                name={name}
                type={type}
                fullWidth
                size="small"
                value={form[name]}
                onChange={(e) => setForm({ ...form, [name]: e.target.value })}
              />
            </Grid>
          ))}

          <Grid item xs={12} sm={6}>
            <FormControlLabel
              control={
                <Checkbox
                  checked={form.available}
                  onChange={(e) => setForm({ ...form, available: e.target.checked })}
                />
              }
              label="Available"
            />
          </Grid>

          <Grid item xs={12} sm={6}>
            <Button component="label" fullWidth variant="outlined">
              Upload Car Image
              <input type="file" hidden accept="image/*" onChange={(e) => setCarImageFile(e.target.files[0])} />
            </Button>
            {carImageFile && (
              <Box mt={1}>
                <img
                  src={URL.createObjectURL(carImageFile)}
                  alt="Car Preview"
                  style={{ width: "100%", height: 180, objectFit: "cover", borderRadius: 6 }}
                />
              </Box>
            )}
          </Grid>

          <Grid item xs={12} sm={6}>
            <Button component="label" fullWidth variant="outlined">
              Upload Owner Image
              <input type="file" hidden accept="image/*" onChange={(e) => setOwnerImageFile(e.target.files[0])} />
            </Button>
            {ownerImageFile && (
              <Box mt={1}>
                <img
                  src={URL.createObjectURL(ownerImageFile)}
                  alt="Owner Preview"
                  style={{ width: "100%", height: 180, objectFit: "cover", borderRadius: 6 }}
                />
              </Box>
            )}
          </Grid>

          <Grid item xs={12}>
            <Button
              variant="contained"
              startIcon={<AddIcon />}
              onClick={handleSubmit}
              fullWidth
              sx={{ height: 50 }}
            >
              Add Transport
            </Button>
          </Grid>
        </Grid>
      </Paper>

      <Typography variant="h5" gutterBottom color="black">
        🚚 Your Transports
      </Typography>
      {userTransports.length === 0 && <Typography color="black">No transports added yet.</Typography>}

      <Grid container spacing={2}>
        {userTransports.map((transport) => (
          <Grid item xs={12} sm={6} md={4} key={transport.id}>
            <Card>
              <CardMedia
                component="img"
                height="180"
                image={`http://localhost:8086${transport.carImageUrl || ""}`}
                alt={transport.carName}
                onError={(e) => (e.target.src = "https://via.placeholder.com/300x200?text=No+Image")}
              />
              <CardContent>
                <Typography variant="h6">{transport.carName}</Typography>
                <Typography variant="body2" color="textSecondary">
                  Owner: {transport.ownerName}
                </Typography>
                <Typography variant="body2" color="textSecondary">
                  Phone: {transport.phoneNumber}
                </Typography>
                <Typography variant="body2" color="textSecondary">
                  Route: {transport.targetLocation}
                </Typography>
                <Typography variant="body2" color="textSecondary">
                  Available: {transport.available ? "Yes" : "No"}
                </Typography>
                <Box mt={1} display="flex" gap={1}>
                  <Button
                    variant="outlined"
                    startIcon={<EditIcon />}
                    onClick={() => openEditDialog(transport)}
                    fullWidth
                  >
                    Edit
                  </Button>
                  <Button
                    variant="outlined"
                    color="error"
                    startIcon={<DeleteIcon />}
                    onClick={() => handleDelete(transport.id)}
                    fullWidth
                  >
                    Delete
                  </Button>
                </Box>
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>

      {/* Edit dialog */}
      <Dialog open={!!editingTransport} onClose={() => setEditingTransport(null)} fullWidth maxWidth="sm">
        <DialogTitle>✏️ Update Transport</DialogTitle>
        <DialogContent>
          {editForm && (
            <Grid container spacing={2} sx={{ mt: 1 }}>
              {[
                { label: "Owner Name", name: "ownerName", type: "text" },
                { label: "Phone Number", name: "phoneNumber", type: "tel" },
                { label: "Car Name", name: "carName", type: "text" },
                { label: "Target From", name: "targetFrom", type: "text" },
                { label: "Target To", name: "targetTo", type: "text" },
              ].map(({ label, name, type }) => (
                <Grid item xs={12} sm={6} key={name}>
                  <TextField
                    label={label}
                    name={name}
                    type={type}
                    fullWidth
                    size="small"
                    value={editForm[name]}
                    onChange={(e) => setEditForm({ ...editForm, [name]: e.target.value })}
                  />
                </Grid>
              ))}

              <Grid item xs={12} sm={6}>
                <FormControlLabel
                  control={
                    <Checkbox
                      checked={editForm.available}
                      onChange={(e) => setEditForm({ ...editForm, available: e.target.checked })}
                    />
                  }
                  label="Available"
                />
              </Grid>

              <Grid item xs={12} sm={6}>
                <Button component="label" fullWidth variant="outlined">
                  Upload Car Image
                  <input
                    type="file"
                    hidden
                    accept="image/*"
                    onChange={(e) => setEditCarImageFile(e.target.files[0])}
                  />
                </Button>
                {(editCarImageFile || editForm.carImageUrl) && (
                  <Box mt={1}>
                    <img
                      src={
                        editCarImageFile
                          ? URL.createObjectURL(editCarImageFile)
                          : `http://localhost:8086${editForm.carImageUrl}`
                      }
                      alt="Car Preview"
                      style={{ width: "100%", height: 180, objectFit: "cover", borderRadius: 6 }}
                    />
                  </Box>
                )}
              </Grid>

              <Grid item xs={12} sm={6}>
                <Button component="label" fullWidth variant="outlined">
                  Upload Owner Image
                  <input
                    type="file"
                    hidden
                    accept="image/*"
                    onChange={(e) => setEditOwnerImageFile(e.target.files[0])}
                  />
                </Button>
                {(editOwnerImageFile || editForm.ownerImageUrl) && (
                  <Box mt={1}>
                    <img
                      src={
                        editOwnerImageFile
                          ? URL.createObjectURL(editOwnerImageFile)
                          : `http://localhost:8086${editForm.ownerImageUrl}`
                      }
                      alt="Owner Preview"
                      style={{ width: "100%", height: 180, objectFit: "cover", borderRadius: 6 }}
                    />
                  </Box>
                )}
              </Grid>
            </Grid>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setEditingTransport(null)}>Cancel</Button>
          <Button onClick={handleUpdate} variant="contained" color="primary" startIcon={<SaveIcon />}>
            Save Changes
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
    </>
  );
}
