import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// The API runs on port 5001. The proxy keeps API requests same-origin in
// development so the client needs no environment variables locally.
export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: {
      "/api": {
        target: "http://127.0.0.1:5001",
        changeOrigin: true,
      },
    },
  },
});
