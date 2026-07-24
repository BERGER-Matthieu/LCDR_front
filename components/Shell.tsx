"use client";

import { AuthProvider } from "@/lib/auth-context";
import Sidebar from "./Sidebar";

export default function Shell({ children }: { children: React.ReactNode }) {
  return (
    <AuthProvider>
      <div className="min-h-screen bg-canvas">
        <Sidebar />
        <div className="md:pl-24">{children}</div>
      </div>
    </AuthProvider>
  );
}
