import React, { useEffect, useState } from "react";
import {
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  TextField,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  IconButton,
  MenuItem
} from "@mui/material";
import { Edit, Delete } from "@mui/icons-material";
import axios from "axios";
import NavbarAdmin from "../components/NavbarAdmin";


export default function AdminUserManagementPage() {
  const [users, setUsers] = useState([]);
  const [openDialog, setOpenDialog] = useState(false);
  const [editingUser, setEditingUser] = useState(null);
  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
    country: "",
    language: "",
    role: "",
    password: ""
  });
  
  const [visibleCount, setVisibleCount] = useState(6);

  // Fetch all users on load
  useEffect(() => {
    fetchUsers();
  }, []);

const fetchUsers = async () => {
    try {
        const token = localStorage.getItem("token");
        const res = await axios.get("http://localhost:8080/auth/users", {
            headers: {
                Authorization: `Bearer ${token}`
            } }
        );
        setUsers(res.data);
    } catch(err){
       console.error(err);
    }
};

  const handleOpenDialog = (user = null) => {
    setEditingUser(user);
    setFormData(
      user || {
        firstName: "",
        lastName: "",
        email: "",
        phone: "",
        country: "",
        language: "",
        role: "",
        password: ""
      }
    );
    setOpenDialog(true);
  };

  const handleCloseDialog = () => {
    setOpenDialog(false);
    setEditingUser(null);
  };

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSave = async () => {

    try {       
       const token = localStorage.getItem("token");
       if (editingUser) {
        await axios.put(
          `http://localhost:8080/auth/users/${editingUser.id}`,
          formData, 
          {
            headers: {
                Authorization: `Bearer ${token}`
            }
          }
        );
      } else {
        await axios.post("http://localhost:8080/auth/users", 
            formData,
            {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            }
        );
      }
      fetchUsers();
      handleCloseDialog();
    } catch (err) {
      console.error(err);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this user?")) return;
    try {
         const token = localStorage.getItem("token");
      await axios.delete(`http://localhost:8080/auth/users/${id}`,
        {
            headers: {
                Authorization: `Bearer ${token}`
            }
        }
      );
      fetchUsers();
    } catch (err) {
      console.error(err);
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
    <NavbarAdmin onLogout={handleLogout} />
    <div style={{ padding: "20px", minHeight: "100vh", backgroundColor: "white" }}>
      <h2 style={{ color: "black" }}>User Management</h2>
      <Button
        variant="contained"
        color="primary"
        style={{ marginBottom: "20px" }}
        onClick={() => handleOpenDialog()}
      >
        Add User
      </Button>

      <Table>
        <TableHead>
          <TableRow>
            <TableCell>First Name</TableCell>
            <TableCell>Last Name</TableCell>
            <TableCell>Email</TableCell>
            <TableCell>Phone</TableCell>
            <TableCell>Country</TableCell>
            <TableCell>Language</TableCell>
            <TableCell>Role</TableCell>
            <TableCell>Actions</TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {users.slice(0, visibleCount).map((user) => (
            <TableRow key={user.id}>
              <TableCell>{user.firstName}</TableCell>
              <TableCell>{user.lastName}</TableCell>
              <TableCell>{user.email}</TableCell>
              <TableCell>{user.phone}</TableCell>
              <TableCell>{user.country}</TableCell>
              <TableCell>{user.language}</TableCell>
              <TableCell>{user.role}</TableCell>
              <TableCell>
                <IconButton
                  color="primary"
                  onClick={() => handleOpenDialog(user)}
                >
                  <Edit />
                </IconButton>
                <IconButton
                  color="secondary"
                  onClick={() => handleDelete(user.id)}
                >
                  <Delete />
                </IconButton>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>

      {visibleCount < users.length && (
        <Button
          variant="outlined"
          color="primary"
          style={{ marginTop: "10px"}}
          onClick={() => setVisibleCount(users.length)}
        >
          + Show More
        </Button>
      )

      }

      {/* Dialog for Add/Edit */}
      <Dialog open={openDialog} onClose={handleCloseDialog} fullWidth>
        <DialogTitle>
          {editingUser ? "Update User" : "Add User"}
        </DialogTitle>
        <DialogContent>
          {[
            "firstName",
            "lastName",
            "email",
            "phone",
            "country",
            "language",
            "password"
          ].map((field) => (
            <TextField
              key={field}
              margin="dense"
              label={field.charAt(0).toUpperCase() + field.slice(1)}
              name={field}
              type={field === "password" ? "password" : "text"}
              value={formData[field]}
              onChange={handleChange}
              fullWidth
            />
          ))}
          <TextField
            select
            margin="dense"
            name="role"
            label="Role"
            value={formData.role}
            onChange={handleChange}
            fullWidth
          >
            {["USER", "ADMIN", "TRANSPORT_MANAGER", "HOTEL_MANAGER", "RESTAURANT_MANAGER"].map((roleOption) => (
                <MenuItem key={roleOption} value={roleOption}>
                    {roleOption}
                </MenuItem>
            ))}
          </TextField>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleCloseDialog}>Cancel</Button>
          <Button onClick={handleSave} variant="contained" color="primary">
            {editingUser ? "Update" : "Add"}
          </Button>
        </DialogActions>
      </Dialog>
    </div>
    </>
  );
}
