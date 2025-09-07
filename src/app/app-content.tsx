"use client";

import { SideNav } from "@/components/nav";
import { useAuth } from "@/components/auth/auth-provider";
import LoginForm from "@/components/auth/login-form";

export function AppContent({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="flex min-h-[100dvh] items-center justify-center">
        <div className="text-lg">Loading...</div>
      </div>
    );
  }

  if (!user) {
    return <LoginForm />;
  }

  return (
    <div className="flex min-h-[100dvh]">
      <SideNav />
      <div className="flex-grow overflow-auto">{children}</div>
    </div>
  );
}
