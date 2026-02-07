import { useState, useEffect } from "react";
import API from "../../api/api";

import {
  Typography,
  Card,
  CardContent,
  Stack,
  TextField,
  Button,
  Table,
  TableHead,
  TableRow,
  TableCell,
  TableBody,
} from "@mui/material";

export default function UsersPage() {
  const [users, setUsers] = useState([]);

  // Form state for adding new users
  const [user, setUser] = useState({
    name: "",
    email: "",
  });

  // Fetch all users from API
  const loadUsers = async () => {
    const res = await API.get("/members");
    setUsers(res.data);
  };

  // Load users on component mount
  useEffect(() => {
    loadUsers();
  }, []);

  // Register new member
  const addUser = async () => {
    try {
      await API.post("/members", user);

      setUser({ name: "", email: "" });
      loadUsers();
    } catch (err) {
      if (err.response?.data?.detail) {
        alert(err.response.data.detail);
      } else {
        alert("Failed to add user");
      }
    }
  };

  // Remove member from library
  const deleteUser = async (id) => {
    await API.delete(`/members/${id}`);
    loadUsers();
  };

  return (
    <>
      <Typography variant="h5">👤 Users</Typography>

      <Card sx={{ mt: 2 }}>
        <CardContent>
          <Stack direction="row" spacing={2}>
            <TextField
              label="Name"
              value={user.name}
              onChange={(e) => setUser({ ...user, name: e.target.value })}
            />

            <TextField
              label="Email"
              value={user.email}
              onChange={(e) => setUser({ ...user, email: e.target.value })}
            />

            <Button variant="contained" onClick={addUser}>
              Add
            </Button>
          </Stack>
        </CardContent>
      </Card>

      <Table sx={{ mt: 3 }}>
        <TableHead>
          <TableRow>
            <TableCell>ID</TableCell>
            <TableCell>Name</TableCell>
            <TableCell>Email</TableCell>
            <TableCell />
          </TableRow>
        </TableHead>

        <TableBody>
          {users.map((u) => (
            <TableRow key={u.id}>
              <TableCell>{u.id}</TableCell>
              <TableCell>{u.name}</TableCell>
              <TableCell>{u.email}</TableCell>

              <TableCell>
                <Button
                  size="small"
                  color="error"
                  onClick={() => deleteUser(u.id)}
                >
                  Delete
                </Button>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </>
  );
}
