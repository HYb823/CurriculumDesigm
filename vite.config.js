import { fileURLToPath, URL } from "node:url";

import { defineConfig } from "vite";
import vue from "@vitejs/plugin-vue";

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [vue()],
  resolve: {
    alias: {
      "@": fileURLToPath(new URL("./src", import.meta.url)),
    },
  },
  // ================== 新增这部分代码 ==================
  server: {
    port: 5173, // 确保前端端口是 5173
    proxy: {
      "/api": {
        target: "http://localhost:8081", // 你的后端地址
        changeOrigin: true, // 允许跨域
        rewrite: (path) => path.replace(/^\/api/, ""), // 【关键】把 /api 去掉再发给后端
      },
    },
  },
  // ====================================================
});
