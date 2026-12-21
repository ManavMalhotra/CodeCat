"use client";

import React from "react";
import { motion } from "framer-motion";

const EDITORIAL_EASE = [0.16, 1, 0.3, 1];

export function HeroEntrance({ children, className = "" }) {
  return <div className={className}>{children}</div>;
}

export function SectionArrival({ children, delay = 0, className = "" }) {
  return (
    <motion.div
      initial={{ opacity: 1, y: 14 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: "some" }}
      transition={{ duration: 0.45, delay, ease: EDITORIAL_EASE }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

export function InteractivePress({ children, className = "" }) {
  return (
    <motion.div
      whileHover={{ y: -2 }}
      whileTap={{ scale: 0.985 }}
      transition={{ duration: 0.2, ease: EDITORIAL_EASE }}
      className={className}
    >
      {children}
    </motion.div>
  );
}
