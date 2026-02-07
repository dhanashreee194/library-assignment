import {
  Drawer,
  List,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Toolbar,
} from "@mui/material";

import MenuBookIcon from "@mui/icons-material/MenuBook";
import PeopleIcon from "@mui/icons-material/People";
import SyncAltIcon from "@mui/icons-material/SyncAlt";

export default function Sidebar({ page, setPage, drawerWidth }) {
  return (
    <Drawer
      variant="permanent"
      sx={{
        width: drawerWidth,
        flexShrink: 0,

        "& .MuiDrawer-paper": {
          width: drawerWidth,
          boxSizing: "border-box",
        },
      }}
    >
      {/* Push below AppBar */}
      <Toolbar />

      <List>
        <ListItemButton
          selected={page === "books"}
          onClick={() => setPage("books")}
        >
          <ListItemIcon>
            <MenuBookIcon />
          </ListItemIcon>
          <ListItemText primary="Books" />
        </ListItemButton>

        <ListItemButton
          selected={page === "users"}
          onClick={() => setPage("users")}
        >
          <ListItemIcon>
            <PeopleIcon />
          </ListItemIcon>
          <ListItemText primary="Users" />
        </ListItemButton>

        <ListItemButton
          selected={page === "borrow"}
          onClick={() => setPage("borrow")}
        >
          <ListItemIcon>
            <SyncAltIcon />
          </ListItemIcon>
          <ListItemText primary="Borrow / Return" />
        </ListItemButton>
      </List>
    </Drawer>
  );
}
