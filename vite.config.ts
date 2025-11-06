import { defineConfig } from "vite";
import react from "@vitejs/plugin-react-swc";
import tailwindcss from "@tailwindcss/vite";
import { TanStackRouterVite } from "@tanstack/router-plugin/vite";
import path from "path";

export default defineConfig({
  plugins: [
    TanStackRouterVite({ target: "react", autoCodeSplitting: true }),
    react(),
    tailwindcss(),
  ],
  server: {
    port: 3000,
    open: true,
    strictPort: true,
    host: true,
    proxy: {
      "/api": {
        target: "https://backend.calandra.be",
        changeOrigin: true,
        secure: true,
        // Cross-browser cookie handling
        cookieDomainRewrite: {
          "backend.calandra.be": "localhost",
        },
        configure: (proxy, _options) => {
          proxy.on("error", (err, _req, _res) => {
            console.error("Proxy error:", err);
          });
          proxy.on("proxyRes", (proxyRes, req, _res) => {
            // Handle cookies for all browsers (Safari, Chrome, Firefox)
            if (proxyRes.headers["set-cookie"]) {
              proxyRes.headers["set-cookie"] = proxyRes.headers["set-cookie"].map((cookie: string) => {
                // Remove secure flag and domain restrictions for local development
                return cookie
                  .replace(/; secure/gi, "")
                  .replace(/; domain=[^;]+/gi, "")
                  .replace(/; samesite=none/gi, "; samesite=lax");
              });
            }
            console.log(`${req.method} ${req.url} -> ${proxyRes.statusCode}`);
          });
        },
      },
      "/chat-hub": {
        target: "https://backend.calandra.be",
        changeOrigin: true,
        secure: true,
        ws: true,
        cookieDomainRewrite: {
          "backend.calandra.be": "localhost",
        },
        configure: (proxy, _options) => {
          proxy.on("error", (err, _req, _res) => {
            console.error("Proxy error:", err);
          });
          proxy.on("proxyRes", (proxyRes, req, _res) => {
            if (proxyRes.headers["set-cookie"]) {
              proxyRes.headers["set-cookie"] = proxyRes.headers["set-cookie"].map((cookie: string) => {
                return cookie
                  .replace(/; secure/gi, "")
                  .replace(/; domain=[^;]+/gi, "")
                  .replace(/; samesite=none/gi, "; samesite=lax");
              });
            }
            console.log(`${req.method} ${req.url} -> ${proxyRes.statusCode}`);
          });
        },
      },
    },
  },
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
});
