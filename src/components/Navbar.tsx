import React, { useState } from "react";
import {
  AppBar,
  Toolbar,
  Button,
  Box,
  Typography,
  IconButton,
  Drawer,
  List,
  ListItem,
  ListItemButton,
  ListItemText,
} from "@mui/material";
import { Link as RouterLink, useNavigate } from "react-router-dom";
import { useSelector, useDispatch } from "react-redux";
import { RootState } from "../store/store";
import { userHasAccess } from "../utils/accessControl";
import { logout } from "../store/userSlice";
import MenuIcon from "@mui/icons-material/Menu";
import logoImg from "../assets/images/logo.svg";
import content from "../content/content.json"

export default function Navbar() {
  const plugins = useSelector((s: RootState) => s.plugins.items);
  const currentUser = useSelector((s: RootState) => s.user.currentUser);
  const role = currentUser?.role ?? null;
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);
  const handleDrawerToggle = () => setMobileOpen(!mobileOpen);

  const navItems = plugins
    .flatMap((p) =>
      p.routes.map((r) => ({
        remoteName: p.remoteName,
        path: r.path,
        label: r.navLabel || r.path,
        permissions: r.permissions,
      }))
    )
    .filter((item) => userHasAccess(role, item.permissions));

  const featureNav = navItems.filter(
    (n) => !["/login", "/profile"].includes(n.path.toLowerCase())
  );
  const authNav = navItems.find((n) => n.path.toLowerCase() === "/login");

  // Drawer for mobile menu
  const drawer = (
    <Box onClick={handleDrawerToggle} sx={{ textAlign: "center", mt: 2 }}>
      <List>
        <ListItem disablePadding>
          <ListItemButton component={RouterLink} to="/">
            <ListItemText primary="Home" />
          </ListItemButton>
        </ListItem>
        <ListItem disablePadding>
          <ListItemButton component={RouterLink} to="/about">
            <ListItemText primary="About Us" />
          </ListItemButton>
        </ListItem>

        {featureNav.map((n) => (
          <ListItem key={n.path} disablePadding>
            <ListItemButton component={RouterLink} to={n.path}>
              <ListItemText primary={n.label} />
            </ListItemButton>
          </ListItem>
        ))}

        {currentUser ? (
          <>
            <ListItem>
              <Typography variant="body2" sx={{ mx: "auto" }}>
                Logged in as <strong>{currentUser.name}</strong>
              </Typography>
            </ListItem>
            <ListItem disablePadding>
              <ListItemButton component={RouterLink} to="/profile">
                <ListItemText primary="Profile" />
              </ListItemButton>
            </ListItem>
            <ListItem disablePadding>
              <ListItemButton
                onClick={() => {
                  dispatch(logout());
                  navigate("/login");
                }}
              >
                <ListItemText primary="Logout" sx={{ color: "red" }} />
              </ListItemButton>
            </ListItem>
          </>
        ) : (
          authNav && (
            <ListItem disablePadding>
              <ListItemButton component={RouterLink} to={authNav.path}>
                <ListItemText primary="Login" />
              </ListItemButton>
            </ListItem>
          )
        )}
      </List>
    </Box>
  );

  return (
    <>
      <AppBar
        position="static"
        color="transparent"
        elevation={0}
        sx={{
          borderBottom: "1px solid #e0e0e0",
          px: 4,
        }}
      >
        <Toolbar sx={{ display: "flex", justifyContent: "space-between" }}>
          <Box
            component={RouterLink}
            to="/"
            sx={{
              display: "flex",
              alignItems: "center",
              textDecoration: "none",
              gap: 1.5,
            }}
          >
            <Box
              component="img"
              src={logoImg}
              alt="Logo"
              sx={{ height: 50, width: "auto" }}
            />
            <Typography
              variant="h6"
              sx={{
                fontWeight: "bold",
                fontSize: "1.5rem",
                color: "#1976d2",
              }}
            >
              {content.siteName}
            </Typography>
          </Box>
          <Box
            sx={{ display: { xs: "none", md: "flex" }, alignItems: "center", gap: 3 }}
          >
            <Button component={RouterLink} to="/" sx={{ color: "#000", fontWeight: 500 }}>
              {content.home}
            </Button>

            {featureNav.map((n) => (
              <Button
                key={n.path}
                component={RouterLink}
                to={n.path}
                sx={{ color: "#000", fontWeight: 500 }}
              >
                {n.label}
              </Button>
            ))}

            {currentUser ? (
              <>
                <Typography variant="body2" sx={{ color: "#555" }}>
                  Logged in as <strong>{currentUser.name}</strong>
                </Typography>
                <Button
                  component={RouterLink}
                  to="/profile"
                  variant="outlined"
                  sx={{
                    borderRadius: "20px",
                    textTransform: "none",
                    px: 3,
                    color: "#1976d2",
                    borderColor: "#1976d2",
                    "&:hover": { borderColor: "#115293" },
                  }}
                >
                  Profile
                </Button>
                <Button
                  onClick={() => {
                    dispatch(logout());
                    navigate("/login");
                  }}
                  variant="outlined"
                  sx={{
                    borderRadius: "20px",
                    textTransform: "none",
                    px: 3,
                    color: "#d32f2f",
                    borderColor: "#d32f2f",
                    "&:hover": { borderColor: "#9a0007", color: "#9a0007" },
                  }}
                >
                  {content.logoutBtnText}
                </Button>
              </>
            ) : (
              authNav && (
                <Button
                  component={RouterLink}
                  to={authNav.path}
                  variant="outlined"
                  sx={{
                    borderRadius: "20px",
                    textTransform: "none",
                    px: 3,
                    color: "#1976d2",
                    borderColor: "#1976d2",
                    "&:hover": { borderColor: "#115293" },
                  }}
                >
                  {content.loginBtnText}
                </Button>
              )
            )}
          </Box>
          <IconButton
            color="inherit"
            edge="end"
            onClick={handleDrawerToggle}
            sx={{ display: { xs: "block", md: "none" } }}
          >
            <MenuIcon />
          </IconButton>
        </Toolbar>
      </AppBar>

      <Drawer
        anchor="right"
        open={mobileOpen}
        onClose={handleDrawerToggle}
        sx={{ display: { xs: "block", md: "none" } }}
      >
        {drawer}
      </Drawer>
    </>
  );
}
