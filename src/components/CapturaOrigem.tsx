"use client";

import { useEffect } from "react";
import { capturarOrigem } from "@/lib/tracking";

export function CapturaOrigem() {
  useEffect(() => {
    capturarOrigem();
  }, []);
  return null;
}
