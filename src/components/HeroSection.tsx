
import { Box, Container, Typography } from "@mui/material";
import image from "../assets/images/heroImage.svg"
import content from "../content/content.json";

export default function HeroSection() {
  return (
    <Box sx={{ py: 3, backgroundColor: "#ffffffff" }}>
      <Container>
        <Box
          sx={{
            display: "flex",
            flexDirection: { xs: "column", md: "row" }, 
            alignItems: "center",
            gap: 4,
          }}
        >
          {/* Left: Text */}
          <Box sx={{ flex: 1 }}>
            <Typography variant="subtitle1" color="primary" gutterBottom>
              {content.welcomeMessage}
            </Typography>
            <Typography variant="h3" sx={{ fontWeight: "bold", mb: 2 }}>
              {content.heroTitle}
            </Typography>
            <Typography
              variant="body1"
              color="text.secondary"
              sx={{ maxWidth: 500 }}
            >
              {content.heroSubtitle}
            </Typography>
          </Box>

          {/* Right: Image */}
          <Box sx={{ flex: 1, textAlign: "center" }}>
            <Box
              component="img"
              src={image}
              alt="Hero Banner"
              sx={{
                width: "100%",
                maxWidth: 500,
                borderRadius: 2,
                boxShadow: 3,
              }}
            />
          </Box>
        </Box>
      </Container>
    </Box>
  );
}
