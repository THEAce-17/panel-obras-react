import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// "base" es la ruta donde vive la app en GitHub Pages: theace-17.github.io/panel-obras-react/
export default defineConfig({
  plugins: [react()],
  base: "/panel-obras-react/",
  test: {
    environment: "jsdom",
    setupFiles: "./tests/setup.js",
    globals: true,
  },
});
