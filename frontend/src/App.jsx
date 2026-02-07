import { useState, createContext } from "react";
import { ThemeProvider, createTheme, CssBaseline } from "@mui/material";

import Layout from "./components/layout/Layout";

export const ThemeContext = createContext();

export default function App() {
  const [darkMode, setDarkMode] = useState(true);

  const theme = createTheme({
    palette: {
      mode: darkMode ? "dark" : "light",
      primary: {
        main: "#7c4dff",
      },
    },
  });

  return (
    <ThemeContext.Provider value={{ darkMode, setDarkMode }}>
      <ThemeProvider theme={theme}>
        <CssBaseline />
        <Layout />
      </ThemeProvider>
    </ThemeContext.Provider>
  );
}
