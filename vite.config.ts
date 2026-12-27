import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import path from "path";

const here = import.meta.dirname;

export default defineConfig({
  root: path.resolve(here, "client"),
  
  plugins: [react()],
  resolve: {
    alias: {
      "@": path.resolve(here, "client", "src"),
      "@shared": path.resolve(here, "shared"),
    },
  },
  build: { outDir: path.resolve(here, "dist"), emptyOutDir: true },
});
