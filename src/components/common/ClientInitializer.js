'use client'

import { useEffect } from "react";
import Aos from "aos";
import ScrollToTop from "@/components/common/ScrollTop";

export default function ClientInitializer({ children }) {
  useEffect(() => {
    if (typeof window !== "undefined") {
      import("bootstrap"); // 这里导入了 bootstrap
    }
    
    Aos.init({
      duration: 1200,
      once: true,
    });
  }, []);

  return (
    <>
      {children}
      <ScrollToTop />
    </>
  );
} 