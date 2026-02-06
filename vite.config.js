import { defineConfig } from "vite";

export default defineConfig({
  server: {
    host: true
  },
  base: "/guestbook/",
  build: { outDir: "build/guestbook" }
});
