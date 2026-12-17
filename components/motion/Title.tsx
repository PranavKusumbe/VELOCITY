"use client";
import { m as motion } from "framer-motion";
export default function Title({ children }: { children: string }) {
  return (
    <h1 className="overflow-hidden">
      <motion.span
        className="block"
        variants={{ hidden: { y: "106%" }, visible: { y: 0 } }}
        initial="hidden"
        animate="visible"
        transition={{ duration: 0.65, ease: [0.2, 0.75, 0.2, 1] }}
      >
        {children}
      </motion.span>
    </h1>
  );
}
