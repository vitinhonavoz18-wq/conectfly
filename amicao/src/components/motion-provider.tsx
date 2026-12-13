"use client";

import { MotionConfig } from "framer-motion";

/** Respeita a opção "reduzir movimento" do aparelho do visitante. */
export function MotionProvider({ children }: { children: React.ReactNode }) {
  return <MotionConfig reducedMotion="user">{children}</MotionConfig>;
}
