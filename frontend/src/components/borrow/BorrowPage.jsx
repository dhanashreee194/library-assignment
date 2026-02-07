import { useState, useEffect } from "react";
import API from "../../api/api";

import {
  Typography,
  Card,
  CardContent,
  Stack,
  Button,
  Select,
  MenuItem,
  Table,
  TableHead,
  TableRow,
  TableCell,
  TableBody,
} from "@mui/material";

export default function BorrowPage() {
  const [books, setBooks] = useState([]);
  const [users, setUsers] = useState([]);
  const [history, setHistory] = useState([]);

  // Form state for borrowing
  const [borrow, setBorrow] = useState({
    book_id: "",
    member_id: "",
  });

  // Load books and members on component mount
  const loadAll = async () => {
    try {
      const [b, u] = await Promise.all([
        API.get("/books"),
        API.get("/members"),
      ]);

      setBooks(b.data);
      setUsers(u.data);

      if (u.data.length > 0) {
        setBorrow((prev) => ({
          ...prev,
          member_id: u.data[0].id,
        }));
      }
    } catch (err) {
      console.error("Load error:", err);
    }
  };

  // Fetch loan history for selected member
  const loadHistory = async (memberId) => {
    if (!memberId) return;

    try {
      const res = await API.get(`/members/${memberId}/loans`);
      setHistory(res.data);
    } catch (err) {
      console.error("History error:", err);
    }
  };

  // Initial load
  useEffect(() => {
    loadAll();
  }, []);

  // Reload history when member changes
  useEffect(() => {
    if (borrow.member_id) {
      loadHistory(borrow.member_id);
    }
  }, [borrow.member_id]);

  // Submit borrow request to API
  const borrowBook = async () => {
    if (!borrow.book_id || !borrow.member_id) return;

    try {
      await API.post("/borrow", borrow);

      setBorrow((prev) => ({
        ...prev,
        book_id: "",
      }));

      loadAll();
      loadHistory(borrow.member_id);
    } catch (err) {
      alert(err.response?.data?.detail || "Borrow failed");
    }
  };

  // Return book and update history
  const returnBook = async (bookId) => {
    try {
      await API.post("/return", { book_id: bookId });

      loadAll();
      loadHistory(borrow.member_id);
    } catch (err) {
      alert("Return failed");
    }
  };

  // Utility functions for getting names from IDs
  const getBookName = (id) => {
    return books.find((b) => b.id === id)?.title || "-";
  };

  const getUserName = (id) => {
    return users.find((u) => u.id === id)?.name || "-";
  };

  const getStatus = (loan) => {
    return loan.returned_at ? "Returned" : "Active";
  };

  return (
    <>
      <Typography variant="h5">🔄 Borrow / Return</Typography>

      <Card sx={{ mt: 2 }}>
        <CardContent>
          <Stack direction="row" spacing={2}>
            <Select
              value={borrow.member_id}
              displayEmpty
              onChange={(e) =>
                setBorrow({
                  ...borrow,
                  member_id: e.target.value,
                })
              }
              sx={{ minWidth: 180 }}
            >
              <MenuItem value="">Select User</MenuItem>

              {users.map((u) => (
                <MenuItem key={u.id} value={u.id}>
                  {u.name}
                </MenuItem>
              ))}
            </Select>

            {/* BOOK SELECT (ONLY AVAILABLE) */}
            <Select
              value={borrow.book_id}
              displayEmpty
              onChange={(e) =>
                setBorrow({
                  ...borrow,
                  book_id: e.target.value,
                })
              }
              sx={{ minWidth: 220 }}
            >
              <MenuItem value="">Select Book</MenuItem>

              {books
                .filter((b) => b.available_count > 0)
                .map((b) => (
                  <MenuItem key={b.id} value={b.id}>
                    {b.title} ({b.available_count})
                  </MenuItem>
                ))}
            </Select>

            <Button
              variant="contained"
              onClick={borrowBook}
              disabled={!borrow.book_id || !borrow.member_id}
            >
              Borrow
            </Button>
          </Stack>
        </CardContent>
      </Card>

      <Typography sx={{ mt: 3 }}>📜 Borrow History</Typography>

      <Table sx={{ mt: 1 }}>
        <TableHead>
          <TableRow>
            <TableCell>Book Name</TableCell>
            <TableCell>Borrower</TableCell>
            <TableCell>Borrow Date</TableCell>
            <TableCell>Return Date</TableCell>
            <TableCell>Status</TableCell>
            <TableCell>Action</TableCell>
          </TableRow>
        </TableHead>

        <TableBody>
          {history.length === 0 && (
            <TableRow>
              <TableCell colSpan={6} align="center">
                No history found
              </TableCell>
            </TableRow>
          )}

          {history.map((h) => (
            <TableRow key={h.id}>
              <TableCell>{h.book_title}</TableCell>

              <TableCell>{h.member_name}</TableCell>

              <TableCell>{new Date(h.borrowed_at).toLocaleString()}</TableCell>

              {/* Return Date */}
              <TableCell>
                {h.returned_at ? new Date(h.returned_at).toLocaleString() : "—"}
              </TableCell>

              {/* Status */}
              <TableCell>{h.returned_at ? "Returned" : "Active"}</TableCell>

              {/* Action */}
              <TableCell>
                {!h.returned_at && (
                  <Button size="small" onClick={() => returnBook(h.book_id)}>
                    Return
                  </Button>
                )}
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </>
  );
}
