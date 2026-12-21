"use client";

import React from "react";
import { MotionConfig } from "framer-motion";
import { Toaster } from "react-hot-toast";
import { ThemeProvider, useTheme } from "@/context/ThemeContext";
import { AuthProvider } from "@/context/AuthContext";

function ThemedToaster() {
  const { isDark } = useTheme();
  return (
    <Toaster
      position="top-right"
      toastOptions={{
        duration: 3800,
        style: isDark
          ? {
              background: "#1f1b17",
              color: "#f5efe6",
              border: "1px solid #342c25",
              fontSize: "14px",
              borderRadius: "12px",
            }
          : {
              background: "#ffffff",
              color: "#1f1b18",
              border: "1px solid #e6dfd5",
              fontSize: "14px",
              borderRadius: "12px",
              boxShadow: "0 12px 32px -12px rgba(31, 27, 24, 0.14)",
            },
      }}
    />
  );
}

export function Providers({ children }) {
  return (
    <ThemeProvider>
      <AuthProvider>
        <MotionConfig reducedMotion="user">
          {children}
          <ThemedToaster />
        </MotionConfig>
      </AuthProvider>
    </ThemeProvider>
  );
}
