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

export default function BooksPage() {
  const [books, setBooks] = useState([]);

  // Form state for adding new books
  const [book, setBook] = useState({
    title: "",
    author: "",
    quantity: "",
  });

  // Fetch all books from API
  const loadBooks = async () => {
    const res = await API.get("/books");
    setBooks(res.data);
  };

  // Load books on component mount
  useEffect(() => {
    loadBooks();
  }, []);

  // Add new book to library
  const addBook = async () => {
    await API.post("/books", book);
    setBook({ title: "", author: "", quantity: "" });
    loadBooks();
  };

  // Remove book from library
  const deleteBook = async (id) => {
    await API.delete(`/books/${id}`);
    loadBooks();
  };

  return (
    <>
      <Typography variant="h5">📚 Books</Typography>

      <Card sx={{ mt: 2 }}>
        <CardContent>
          <Stack direction="row" spacing={2}>
            <TextField
              label="Title"
              value={book.title}
              onChange={(e) => setBook({ ...book, title: e.target.value })}
            />

            <TextField
              label="Author"
              value={book.author}
              onChange={(e) => setBook({ ...book, author: e.target.value })}
            />

            <TextField
              label="Quantity"
              type="number"
              value={book.quantity}
              onChange={(e) => setBook({ ...book, quantity: e.target.value })}
            />

            <Button variant="contained" onClick={addBook}>
              Add
            </Button>
          </Stack>
        </CardContent>
      </Card>

      <Table sx={{ mt: 3 }}>
        <TableHead>
          <TableRow>
            <TableCell>ID</TableCell>
            <TableCell>Title</TableCell>
            <TableCell>Author</TableCell>
            <TableCell>Qty</TableCell>
            <TableCell>Available</TableCell>
            <TableCell />
          </TableRow>
        </TableHead>

        <TableBody>
          {books.map((b) => (
            <TableRow key={b.id}>
              <TableCell>{b.id}</TableCell>
              <TableCell>{b.title}</TableCell>
              <TableCell>{b.author}</TableCell>
              <TableCell>{b.quantity}</TableCell>
              <TableCell>{b.available_count}</TableCell>

              <TableCell>
                <Button
                  size="small"
                  color="error"
                  onClick={() => deleteBook(b.id)}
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
