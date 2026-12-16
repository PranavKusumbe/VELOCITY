import react from "@vitejs/plugin-react";
import tailwind from "@tailwindcss/vite";
export default {
  optimizeDeps: {
    include: ["zustand"],
  },
  plugins: [react(), tailwind()],
};
