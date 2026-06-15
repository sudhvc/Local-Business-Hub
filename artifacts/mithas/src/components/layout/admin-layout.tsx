import { ReactNode } from "react";
import { Link, useLocation, Redirect } from "wouter";
import { useGetMyProfile } from "@workspace/api-client-react";
import { useAuth, useClerk } from "@clerk/react";
import { 
  LayoutDashboard, 
  ListOrdered, 
  Utensils, 
  MessageSquare, 
  Image as ImageIcon, 
  Settings, 
  Users,
  LogOut,
  ArrowLeft
} from "lucide-react";
import { Button } from "@/components/ui/button";

export default function AdminLayout({ children }: { children: ReactNode }) {
  const [location] = useLocation();
  const { isSignedIn, isLoaded } = useAuth();
  const { signOut } = useClerk();
  const { data: profile, isLoading } = useGetMyProfile({ 
    query: { enabled: !!isSignedIn, queryKey: ["getMyProfile"] } 
  });

  if (!isLoaded || isLoading) {
    return <div className="min-h-screen flex items-center justify-center">Loading...</div>;
  }

  if (!isSignedIn) {
    return <Redirect to="/sign-in" />;
  }

  if (profile?.role !== "admin") {
    return <Redirect to="/dashboard" />;
  }

  const navItems = [
    { name: "Dashboard", path: "/admin", icon: LayoutDashboard },
    { name: "Orders", path: "/admin/orders", icon: ListOrdered },
    { name: "Menu", path: "/admin/menu", icon: Utensils },
    { name: "Reviews", path: "/admin/reviews", icon: MessageSquare },
    { name: "Gallery", path: "/admin/gallery", icon: ImageIcon },
    { name: "Users", path: "/admin/users", icon: Users },
    { name: "Settings", path: "/admin/settings", icon: Settings },
  ];

  return (
    <div className="min-h-screen bg-gray-50 flex">
      {/* Sidebar */}
      <div className="w-64 bg-white border-r border-gray-200 hidden md:flex flex-col fixed h-full">
        <div className="p-6 border-b border-gray-200 flex items-center gap-3">
          <img src="/logo.svg" alt="Logo" className="w-8 h-8" />
          <span className="font-serif font-bold text-xl text-[#A60F1B]">Admin Portal</span>
        </div>
        
        <nav className="flex-1 overflow-y-auto p-4 space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = location === item.path || 
              (item.path !== "/admin" && location.startsWith(item.path));
            return (
              <Link
                key={item.path}
                href={item.path}
                className={`flex items-center gap-3 px-3 py-2 rounded-md transition-colors ${
                  isActive 
                    ? "bg-[#A60F1B]/10 text-[#A60F1B] font-medium" 
                    : "text-gray-600 hover:bg-gray-100 hover:text-gray-900"
                }`}
              >
                <Icon className="w-5 h-5" />
                {item.name}
              </Link>
            );
          })}
        </nav>

        <div className="p-4 border-t border-gray-200 space-y-2">
          <Link href="/">
            <Button variant="outline" className="w-full flex items-center gap-2 justify-start">
              <ArrowLeft className="w-4 h-4" />
              Back to Store
            </Button>
          </Link>
          <Button 
            variant="ghost" 
            className="w-full flex items-center gap-2 justify-start text-red-600 hover:text-red-700 hover:bg-red-50"
            onClick={() => signOut({ redirectUrl: "/" })}
          >
            <LogOut className="w-4 h-4" />
            Sign Out
          </Button>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 md:ml-64 flex flex-col min-h-screen">
        {/* Mobile Header */}
        <header className="bg-white border-b border-gray-200 p-4 md:hidden flex items-center justify-between">
          <span className="font-serif font-bold text-xl text-[#A60F1B]">Admin Portal</span>
          <Link href="/">
            <Button variant="outline" size="sm">Store</Button>
          </Link>
        </header>

        <main className="flex-1 p-6 lg:p-8 max-w-7xl mx-auto w-full">
          {children}
        </main>
      </div>
    </div>
  );
}
