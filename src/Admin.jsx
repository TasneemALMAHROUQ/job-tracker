import React, { useEffect, useState } from "react";
import { collection, getDocs, deleteDoc, doc } from "firebase/firestore";
import { db } from "./firebase";
import { Button, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Paper, Typography } from "@mui/material";

const Admin = () => {
  const [users, setUsers] = useState({});
  const [applications, setApplications] = useState([]);

  const fetchUsers = async () => {
    const snapshot = await getDocs(collection(db, "users"));
    const usersMap = {};
    snapshot.forEach((doc) => {
      usersMap[doc.id] = { 
        name: doc.data().name, 
        email: doc.data().email,   
        role: doc.data().role 
      };
    });
    setUsers(usersMap);
  };


  const fetchApplications = async () => {
    const snapshot = await getDocs(collection(db, "jobApplications"));
    const apps = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
    setApplications(apps);
  };

  useEffect(() => {
    fetchUsers();
    fetchApplications();
  }, []);

 
  const handleDelete = async (id) => {
    await deleteDoc(doc(db, "jobApplications", id));
    setApplications(prev => prev.filter(app => app.id !== id));
  };

  return (
    <div style={{ padding: "2rem" }}>
      <Typography variant="h4" gutterBottom>
        Admin Panel
      </Typography>

      <TableContainer component={Paper} sx={{ boxShadow: 3 }}>
        <Table>
          <TableHead sx={{ backgroundColor: "#1976d2" }}>
            <TableRow>
              <TableCell sx={{ color: "white" }}>User Email</TableCell>
              <TableCell sx={{ color: "white" }}>Company</TableCell>
              <TableCell sx={{ color: "white" }}>Position</TableCell>
              <TableCell sx={{ color: "white" }}>Status</TableCell>
              <TableCell sx={{ color: "white" }}>Actions</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {applications.map(app => (
              <TableRow key={app.id} hover>
               <TableCell>{app.userEmail || "Unknown"}</TableCell>
                <TableCell>{app.company}</TableCell>
                <TableCell>{app.position}</TableCell>
                <TableCell
                  sx={{
                    color:
                      app.status === "applied" ? "orange" :
                      app.status === "interview" ? "blue" :
                      app.status === "rejected" ? "red" :
                      "green",
                    fontWeight: "bold"
                  }}
                >
                  {app.status}
                </TableCell>
                <TableCell>
                  <Button color="error" variant="contained" size="small" onClick={() => handleDelete(app.id)}>
                    Delete
                  </Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>
    </div>
  );
};

export default Admin;
