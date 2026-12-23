"use client";

import React, { useState } from "react";
import { QueryClientProvider } from "@tanstack/react-query";
import { MotionConfig } from "framer-motion";
import { Toaster } from "react-hot-toast";
import { AuthProvider } from "@/context/AuthContext";
import { PlatformConfigProvider } from "@/context/PlatformConfigContext";
import { makeQueryClient } from "@/lib/queryClient";

export function Providers({ children }) {
  const [queryClient] = useState(makeQueryClient);

  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <PlatformConfigProvider>
          <MotionConfig reducedMotion="user">
            {children}
            <Toaster
              position="top-right"
              toastOptions={{
                duration: 3600,
                style: {
                  background: "#ffffff",
                  color: "#1f1b18",
                  border: "1px solid #e6dfd5",
                  fontSize: "14px",
                  borderRadius: "12px",
                  boxShadow: "0 12px 32px -12px rgba(31, 27, 24, 0.14)",
                },
              }}
            />
          </MotionConfig>
        </PlatformConfigProvider>
      </AuthProvider>
    </QueryClientProvider>
  );
}
