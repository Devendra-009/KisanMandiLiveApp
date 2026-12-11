import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import Navbar from "@/components/layout/Navbar/Navbar";
import Sidebar from "@/components/layout/Sidebar/Sidebar";
import BottomNavigation from "@/components/layout/BottomNavigation";

const DENSE_KEY = "kisan-dense-mode";

export default function MainLayout({ children }) {
  const [open, setOpen] = useState(false);
  const [dense, setDense] = useState(() => localStorage.getItem(DENSE_KEY) === "true");

  useEffect(() => {
    const apply = () => setDense(localStorage.getItem(DENSE_KEY) === "true");
    window.addEventListener("kisan-preferences-change", apply);
    return () => window.removeEventListener("kisan-preferences-change", apply);
  }, []);

  return (
    <div className={`app-shell ${dense ? "compact-mode" : ""}`}>
      <Sidebar open={open} onClose={() => setOpen(false)} />
      <div className="lg:pl-64">
        <Navbar onMenuClick={() => setOpen((value) => !value)} />
        <motion.main
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.28 }}
          className="min-h-screen px-3 pb-24 pt-20 sm:px-5 lg:px-8"
        >
          {children}
        </motion.main>
      </div>
      <BottomNavigation />
    </div>
  );
}
