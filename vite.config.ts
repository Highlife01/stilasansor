import { defineConfig } from "vite";
import react from "@vitejs/plugin-react-swc";
import path from "path";

export default defineConfig(() => ({
  server: {
    host: "::",
    port: 8080,
    hmr: {
      overlay: false,
    },
  },
  plugins: [react()],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
  build: {
    target: "es2020",
    cssMinify: true,
    chunkSizeWarningLimit: 600,
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (!id.includes("node_modules")) return undefined;
          if (id.includes("/tslib/")) {
            return "vendor-react";
          }
          if (
            id.includes("/react/") ||
            id.includes("/react-dom/") ||
            id.includes("/react-router/") ||
            id.includes("/react-router-dom/") ||
            id.includes("/scheduler/")
          ) {
            return "vendor-react";
          }
          if (id.includes("/lucide-react/")) {
            return "vendor-icons";
          }
          if (
            id.includes("/@firebase/firestore") ||
            id.includes("/firebase/firestore")
          ) {
            return "vendor-firebase-db";
          }
          if (
            id.includes("/@firebase/auth") ||
            id.includes("/firebase/auth") ||
            id.includes("/@firebase/app") ||
            id.includes("/firebase/app")
          ) {
            return "vendor-firebase-auth";
          }
          return undefined;
        },
      },
    },
  },
}));
