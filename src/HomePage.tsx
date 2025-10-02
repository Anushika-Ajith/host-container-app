import { Box, Button, Container, Typography } from "@mui/material";
import HeroSection from "./components/HeroSection";
import Footer from "./components/Footer";
import { useNavigate } from "react-router-dom";
import content from "./content/content.json"

export default function HomePage() {
  const navigate = useNavigate();

  return (
    <Box>
      {/* Hero Banner */}
      <HeroSection />
      <Container sx={{ textAlign: "center", my: 6 }}>
        <Typography variant="h5" sx={{ fontWeight: "bold", mb: 2 }}>
          {content.text}
        </Typography>
        <Button
          variant="contained"
          size="large"
          sx={{ borderRadius: 3, px: 5, py: 1.5 }}
          onClick={() => navigate("/bookingForm")}
        >
          {content.bookNowBtn}
        </Button>
      </Container>

      {/* Footer */}
      <Footer />
    </Box>
  );
}
