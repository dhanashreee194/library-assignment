import { useState } from "react";
import { Box, AppBar, Toolbar, Typography, IconButton } from "@mui/material";

import DarkModeIcon from "@mui/icons-material/DarkMode";
import LightModeIcon from "@mui/icons-material/LightMode";

import Sidebar from "./Sidebar";
import BooksPage from "../books/BooksPage";
import UsersPage from "../users/UsersPage";
import BorrowPage from "../borrow/BorrowPage";

const drawerWidth = 220;

export default function Layout() {
  const [page, setPage] = useState("books");
  const [darkMode, setDarkMode] = useState(true);

  return (
    <Box sx={{ display: "flex", height: "100vh" }}>
      {/* APP BAR */}
      <AppBar
        position="fixed"
        sx={{
          zIndex: (theme) => theme.zIndex.drawer + 1,
        }}
      >
        <Toolbar>
          <Typography sx={{ flexGrow: 1 }} variant="h6">
            📚 Library Management System
          </Typography>

          <IconButton color="inherit" onClick={() => setDarkMode(!darkMode)}>
            {darkMode ? <LightModeIcon /> : <DarkModeIcon />}
          </IconButton>
        </Toolbar>
      </AppBar>

      {/* SIDEBAR */}
      <Sidebar page={page} setPage={setPage} drawerWidth={drawerWidth} />

      {/* MAIN CONTENT */}
      <Box
        component="main"
        sx={{
          flexGrow: 1,
          mt: "64px",
          p: 2,
        }}
      >
        {page === "books" && <BooksPage />}
        {page === "users" && <UsersPage />}
        {page === "borrow" && <BorrowPage />}
      </Box>
    </Box>
  );
}
