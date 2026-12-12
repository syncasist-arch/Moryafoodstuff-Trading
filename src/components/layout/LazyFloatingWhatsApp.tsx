"use client";

import dynamic from "next/dynamic";

const DynamicFloatingWhatsApp = dynamic(
  () => import("./FloatingWhatsApp").then((m) => m.FloatingWhatsApp),
  { ssr: false }
);

export function LazyFloatingWhatsApp() {
  return <DynamicFloatingWhatsApp />;
}
