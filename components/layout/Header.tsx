"use client";

import { useAuthStore } from "@/stores/auth.store";
import { User, LogOut, ChevronDown } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

export default function Header() {
  const username = useAuthStore((s) => s.username);
  const role = useAuthStore((s) => s.role);
  const logout = useAuthStore((s) => s.logout);

  return (
    <header className="flex h-14 items-center justify-between border-b border-orange-100/50 bg-white/80 px-6 backdrop-blur-sm">
      <div className="flex items-center gap-2">
        <div className="h-5 w-1 rounded-full bg-gradient-to-b from-orange-400 to-orange-600" />
        <span className="text-xs font-medium text-muted-foreground">Administration</span>
      </div>
      <DropdownMenu>
        <DropdownMenuTrigger className="flex items-center gap-2.5 rounded-xl border border-orange-100 bg-gradient-to-r from-orange-50 to-amber-50 px-3 py-1.5 text-sm transition-all hover:shadow-md hover:shadow-orange-100 outline-none">
          <div className="flex size-7 items-center justify-center rounded-lg bg-gradient-to-br from-orange-400 to-orange-600 shadow-sm">
            <User className="size-3.5 text-white" />
          </div>
          <span className="text-sm font-medium text-foreground">{username}</span>
          <Badge className="bg-gradient-to-r from-orange-500 to-orange-600 text-[10px] text-white border-0 shadow-sm">
            {role}
          </Badge>
          <ChevronDown className="size-3.5 text-muted-foreground" />
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-52">
          <DropdownMenuLabel className="font-normal">
            <p className="text-sm font-semibold">{username}</p>
            <p className="text-xs text-muted-foreground">{role}</p>
          </DropdownMenuLabel>
          <DropdownMenuSeparator />
          <DropdownMenuItem variant="destructive" onClick={logout}>
            <LogOut className="size-4" />
            ออกจากระบบ
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </header>
  );
}
