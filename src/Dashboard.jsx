import React, { useState, useEffect } from "react";
import {
  collection,
  addDoc,
  getDocs,
  query,
  where,
  orderBy,
  deleteDoc,
  doc,
  updateDoc
} from "firebase/firestore";
import { db, auth } from "./firebase";
import { Box, Typography, TextField, Button, Select, MenuItem, Paper, Stack } from "@mui/material";

const Dashboard = () => {
  const [company, setCompany] = useState("");
  const [position, setPosition] = useState("");
  const [status, setStatus] = useState("applied");
  const [statusFilter, setStatusFilter] = useState("all");
  const [applications, setApplications] = useState([]);
  const [editingId, setEditingId] = useState(null);

  const userId = auth.currentUser.uid;

  const fetchApplications = async () => {
    let q;
    if (statusFilter === "all") {
      q = query(
        collection(db, "jobApplications"),
        where("userId", "==", userId),
        orderBy("createdAt", "desc")
      );
    } else {
      q = query(
        collection(db, "jobApplications"),
        where("userId", "==", userId),
        where("status", "==", statusFilter),
        orderBy("createdAt", "desc")
      );
    }

    const querySnapshot = await getDocs(q);
    const apps = querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
    setApplications(apps);
  };

  useEffect(() => {
    fetchApplications();
  }, [statusFilter]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!company || !position) return;

    if (editingId) {
     
      await updateDoc(doc(db, "jobApplications", editingId), { company, position, status });
      setEditingId(null);
    } else {
      
      await addDoc(collection(db, "jobApplications"), {
        company,
        position,
        status,
        userId,
        userName: auth.currentUser.displayName || "Unknown",
        userEmail: auth.currentUser.email,
        createdAt: new Date()
      });
    }

    setCompany("");
    setPosition("");
    setStatus("applied");
    fetchApplications();
  };

  const handleDelete = async (id) => {
    await deleteDoc(doc(db, "jobApplications", id));
    fetchApplications();
  };

  const handleEdit = (app) => {
    setCompany(app.company);
    setPosition(app.position);
    setStatus(app.status);
    setEditingId(app.id);
  };

  return (
    <Box
      sx={{
        minHeight: "100vh",
        bgcolor: "#f0f4f8",
        p: 4,
        display: "flex",
        flexDirection: "column",
        alignItems: "center"
      }}
    >
      <Typography variant="h4" sx={{ mb: 3, fontWeight: "bold", color: "#1976d2" }}>
        Your Dashboard
      </Typography>

     
      <Box sx={{ mb: 3 }}>
        <Typography>Filter by Status:</Typography>
        <Select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          sx={{ ml: 2, minWidth: 140 }}
        >
          <MenuItem value="all">All</MenuItem>
          <MenuItem value="applied">Applied</MenuItem>
          <MenuItem value="interview">Interview</MenuItem>
          <MenuItem value="rejected">Rejected</MenuItem>
          <MenuItem value="hired">Hired</MenuItem>
        </Select>
      </Box>

      
      <Paper sx={{ p: 3, mb: 4, width: "100%", maxWidth: 500, borderRadius: 3, boxShadow: 4 }}>
        <Typography variant="h6" sx={{ mb: 2 }}>
          {editingId ? "Edit Application" : "Add New Application"}
        </Typography>
        <Stack spacing={2} component="form" onSubmit={handleSubmit}>
          <TextField
            label="Company"
            fullWidth
            value={company}
            onChange={(e) => setCompany(e.target.value)}
            required
          />
          <TextField
            label="Position"
            fullWidth
            value={position}
            onChange={(e) => setPosition(e.target.value)}
            required
          />
          <Select value={status} onChange={(e) => setStatus(e.target.value)}>
            <MenuItem value="applied">Applied</MenuItem>
            <MenuItem value="interview">Interview</MenuItem>
            <MenuItem value="rejected">Rejected</MenuItem>
            <MenuItem value="hired">Hired</MenuItem>
          </Select>
          <Button
            type="submit"
            variant="contained"
            sx={{ py: 1.5, fontWeight: "bold", transition: "0.3s", "&:hover": { transform: "scale(1.05)" } }}
          >
            {editingId ? "Update Application" : "Add Application"}
          </Button>
        </Stack>
      </Paper>

      
      <Box sx={{ width: "100%", maxWidth: 600 }}>
        {applications.map((app) => (
          <Paper
            key={app.id}
            sx={{
              p: 2,
              mb: 2,
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              transition: "0.3s",
              "&:hover": { boxShadow: 6 }
            }}
          >
            <Box>
              <Typography variant="subtitle1" sx={{ fontWeight: "bold" }}>
                {app.company} - {app.position}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Status: {app.status}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                User: {app.userName} ({app.userEmail})
              </Typography>
            </Box>
            <Stack direction="row" spacing={1}>
              <Button variant="outlined" color="primary" onClick={() => handleEdit(app)}>
                Edit
              </Button>
              <Button variant="outlined" color="error" onClick={() => handleDelete(app.id)}>
                Delete
              </Button>
            </Stack>
          </Paper>
        ))}
      </Box>
    </Box>
  );
};

export default Dashboard;
