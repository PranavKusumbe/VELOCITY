import react from "@vitejs/plugin-react";
import tailwind from "@tailwindcss/vite";
export default {
  optimizeDeps: {
    include: ["zustand", "@react-three/fiber", "@react-three/drei", "three"],
  },
  plugins: [react(), tailwind()],
};
