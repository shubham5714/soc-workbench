"use client";

import { ChevronDown, LogOut } from "lucide-react";
import Image from "next/image";
import { useAuth } from "@/components/auth/auth-provider";
import { signOut } from "@/lib/supabase";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

export default function User() {
  const { user } = useAuth();

  const handleSignOut = async () => {
    await signOut();
  };

  if (!user) {
    return null;
  }

  const tenantId = user.user_metadata?.tenant_id || 'Unknown';
  const email = user.email || 'Unknown';

  return (
    <div className="flex h-16 items-center border-b border-border px-2">
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <div className="flex w-full items-center justify-between rounded-md px-2 py-1 hover:bg-slate-200 dark:hover:bg-slate-800 cursor-pointer">
            <div className="flex items-center">
              <Image
                src="/avatar.png"
                alt="User"
                className="mr-2 rounded-full"
                width={36}
                height={36}
              />
              <div className="flex flex-col">
                <span className="text-sm font-medium truncate max-w-32">{email}</span>
                <span className="text-xs text-muted-foreground">Tenant: {tenantId}</span>
              </div>
            </div>
            <ChevronDown size={16} />
          </div>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-56">
          <DropdownMenuItem onClick={handleSignOut} className="cursor-pointer">
            <LogOut className="mr-2 h-4 w-4" />
            Sign Out
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
}
