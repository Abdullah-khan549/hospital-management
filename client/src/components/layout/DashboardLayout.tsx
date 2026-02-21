import { ReactNode } from "react";
import { Link, useLocation } from "wouter";
import { useAuth } from "@/hooks/use-auth";
import { 
  LayoutDashboard, 
  Package, 
  ShoppingCart, 
  Truck, 
  Users, 
  LogOut,
  Menu,
  Bell,
  Pill,
  Factory
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

interface DashboardLayoutProps {
  children: ReactNode;
}

export function DashboardLayout({ children }: DashboardLayoutProps) {
  const { user, logout } = useAuth();
  const [location] = useLocation();

  const getNavItems = () => {
    // Common items
    const items = [
      { name: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
    ];

    // Role specific items
    if (user?.role === 'admin') {
      items.push({ name: "User Management", href: "/dashboard/users", icon: Users });
    }

    if (user?.role === 'supplier' || user?.role === 'manufacturer') {
      items.push({ name: "Raw Materials", href: "/dashboard/raw-materials", icon: Factory });
    }

    if (user?.role === 'manufacturer' || user?.role === 'distributor' || user?.role === 'wholesaler') {
      items.push({ name: "Medicines", href: "/dashboard/medicines", icon: Pill });
    }

    // Everyone deals with orders except maybe pure consumers who just view status? 
    // Assuming everyone needs orders page
    items.push({ name: "Orders", href: "/dashboard/orders", icon: ShoppingCart });
    
    // Everyone can track shipments
    items.push({ name: "Shipments", href: "/dashboard/shipments", icon: Truck });

    return items;
  };

  const navItems = getNavItems();

  return (
    <div className="min-h-screen bg-gray-50/50 flex">
      {/* Desktop Sidebar */}
      <aside className="hidden md:flex flex-col w-64 border-r bg-white fixed h-full z-30">
        <div className="p-6 border-b flex items-center gap-2">
          <div className="bg-primary/10 p-2 rounded-lg">
            <Pill className="h-6 w-6 text-primary" />
          </div>
          <span className="font-display font-bold text-xl tracking-tight text-primary">PharmaChain</span>
        </div>

        <nav className="flex-1 p-4 space-y-1">
          {navItems.map((item) => (
            <Link key={item.href} href={item.href} className={`
              flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors
              ${location === item.href 
                ? "bg-primary text-primary-foreground shadow-md shadow-primary/20" 
                : "text-muted-foreground hover:bg-secondary hover:text-foreground"}
            `}>
              <item.icon className="h-4 w-4" />
              {item.name}
            </Link>
          ))}
        </nav>

        <div className="p-4 border-t">
          <div className="bg-secondary/50 rounded-xl p-4 flex items-center gap-3">
            <Avatar className="h-10 w-10 border-2 border-white shadow-sm">
              <AvatarImage src={user?.profileImageUrl || ""} />
              <AvatarFallback>{user?.firstName?.[0] || "U"}</AvatarFallback>
            </Avatar>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold truncate">{user?.firstName} {user?.lastName}</p>
              <p className="text-xs text-muted-foreground truncate capitalize">{user?.role || "User"}</p>
            </div>
          </div>
        </div>
      </aside>

      {/* Mobile Nav & Main Content */}
      <div className="flex-1 md:ml-64 flex flex-col min-h-screen">
        <header className="h-16 border-b bg-white/80 backdrop-blur-md sticky top-0 z-20 px-6 flex items-center justify-between">
          <div className="flex items-center gap-4 md:hidden">
            <Sheet>
              <SheetTrigger asChild>
                <Button variant="ghost" size="icon">
                  <Menu className="h-5 w-5" />
                </Button>
              </SheetTrigger>
              <SheetContent side="left" className="w-64 p-0">
                <div className="p-6 border-b flex items-center gap-2">
                  <Pill className="h-6 w-6 text-primary" />
                  <span className="font-bold text-xl">PharmaChain</span>
                </div>
                <nav className="p-4 space-y-1">
                  {navItems.map((item) => (
                    <Link key={item.href} href={item.href} className={`
                      flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium
                      ${location === item.href ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:bg-secondary"}
                    `}>
                      <item.icon className="h-4 w-4" />
                      {item.name}
                    </Link>
                  ))}
                </nav>
              </SheetContent>
            </Sheet>
            <span className="font-bold text-lg md:hidden">PharmaChain</span>
          </div>

          <div className="ml-auto flex items-center gap-4">
            <Button variant="ghost" size="icon" className="relative text-muted-foreground hover:text-foreground">
              <Bell className="h-5 w-5" />
              <span className="absolute top-2.5 right-2.5 h-2 w-2 bg-red-500 rounded-full border-2 border-white" />
            </Button>

            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" className="gap-2 pl-2 pr-4 rounded-full border border-border hover:bg-secondary/50">
                  <Avatar className="h-8 w-8">
                    <AvatarImage src={user?.profileImageUrl || ""} />
                    <AvatarFallback>{user?.firstName?.[0]}</AvatarFallback>
                  </Avatar>
                  <span className="hidden sm:inline-block font-medium text-sm">Account</span>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56">
                <DropdownMenuLabel>My Account</DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={() => logout()}>
                  <LogOut className="mr-2 h-4 w-4" />
                  Log out
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </header>

        <main className="flex-1 p-6 md:p-8 max-w-7xl mx-auto w-full">
          {children}
        </main>
      </div>
    </div>
  );
}
