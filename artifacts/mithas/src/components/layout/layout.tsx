import { ReactNode, useState, useEffect } from "react";
import { Link, useLocation } from "wouter";
import { useGetMyProfile, useGetSettings } from "@workspace/api-client-react";
import { useAuth, useUser, useClerk } from "@clerk/react";
import { ShoppingBag, Menu, X, User } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useCart } from "@/lib/cart-context";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

export default function MainLayout({ children }: { children: ReactNode }) {
  const [location] = useLocation();
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { isSignedIn, isLoaded } = useAuth();
  const { user } = useUser();
  const { signOut } = useClerk();
  const { data: profile } = useGetMyProfile({ query: { enabled: !!isSignedIn, queryKey: ["getMyProfile"] } });
  const { data: settings } = useGetSettings();
  const { totalItems } = useCart();
  
  const isHome = location === "/";

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const navLinks = [
    { name: "Home", path: "/" },
    { name: "Menu", path: "/menu" },
    { name: "Gallery", path: "/gallery" },
    { name: "About Us", path: "/about" },
    { name: "Contact", path: "/contact" },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-[#fdf8f0]">
      <header
        className={`fixed top-0 w-full z-50 transition-all duration-300 ${
          isScrolled || !isHome ? "bg-white shadow-md py-3" : "bg-transparent py-5"
        }`}
      >
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center">
            {/* Logo */}
            <Link href="/" className="flex items-center gap-2 z-50 relative">
              <img src="/logo.svg" alt="Mithas Logo" className="h-10 w-auto" />
              <span className={`font-serif text-2xl font-bold tracking-tight ${isScrolled || !isHome ? "text-[#A60F1B]" : "text-[#A60F1B] lg:text-white"}`}>
                {settings?.shopName || "Mithas"}
              </span>
            </Link>

            {/* Desktop Nav */}
            <nav className="hidden lg:flex items-center gap-8">
              {navLinks.map((link) => (
                <Link
                  key={link.name}
                  href={link.path}
                  className={`font-medium tracking-wide transition-colors ${
                    location === link.path
                      ? "text-[#E8B923]"
                      : isScrolled || !isHome
                      ? "text-[#1a110e] hover:text-[#A60F1B]"
                      : "text-white/90 hover:text-white"
                  }`}
                >
                  {link.name}
                </Link>
              ))}
            </nav>

            {/* Desktop Actions */}
            <div className="hidden lg:flex items-center gap-4">
              <Link href="/order" className="relative text-[#A60F1B] p-2 hover:bg-[#A60F1B]/10 rounded-full transition-colors">
                <ShoppingBag className={`h-6 w-6 ${!isScrolled && isHome ? "text-white" : "text-[#A60F1B]"}`} />
                {totalItems > 0 && (
                  <span className="absolute top-0 right-0 bg-[#E8B923] text-[#1a110e] text-xs font-bold w-5 h-5 flex items-center justify-center rounded-full">
                    {totalItems}
                  </span>
                )}
              </Link>
              
              {isLoaded && (
                isSignedIn ? (
                  <div className="flex items-center gap-3">
                    <Link href="/dashboard" className="flex items-center gap-2 group">
                      <Avatar className="h-9 w-9 border-2 border-transparent group-hover:border-[#E8B923] transition-colors">
                        <AvatarImage src={user?.imageUrl} />
                        <AvatarFallback className="bg-[#A60F1B] text-white">
                          {user?.firstName?.charAt(0) || "U"}
                        </AvatarFallback>
                      </Avatar>
                      <div className="flex flex-col">
                        <span className={`text-sm font-bold ${isScrolled || !isHome ? "text-[#1a110e]" : "text-white"}`}>
                          {user?.firstName}
                        </span>
                      </div>
                    </Link>
                    {profile?.role === "admin" && (
                      <Link href="/admin">
                        <Button variant="outline" size="sm" className="border-[#A60F1B] text-[#A60F1B]">
                          Admin
                        </Button>
                      </Link>
                    )}
                  </div>
                ) : (
                  <Link href="/sign-in">
                    <Button className="bg-[#A60F1B] text-white hover:bg-[#8a0d16]">
                      Sign In
                    </Button>
                  </Link>
                )
              )}
            </div>

            {/* Mobile Menu Toggle */}
            <div className="lg:hidden flex items-center gap-4 z-50 relative">
              <Link href="/order" className="relative p-2 text-[#A60F1B]">
                <ShoppingBag className={`h-6 w-6 ${!isScrolled && isHome ? "text-white" : "text-[#A60F1B]"}`} />
                {totalItems > 0 && (
                  <span className="absolute top-0 right-0 bg-[#E8B923] text-[#1a110e] text-xs font-bold w-5 h-5 flex items-center justify-center rounded-full">
                    {totalItems}
                  </span>
                )}
              </Link>
              <button
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                className={`p-2 ${!isScrolled && isHome && !mobileMenuOpen ? "text-white" : "text-[#A60F1B]"}`}
              >
                {mobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
              </button>
            </div>
          </div>
        </div>

        {/* Mobile Menu Overlay */}
        <AnimatePresence>
          {mobileMenuOpen && (
            <motion.div
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="absolute top-full left-0 w-full bg-white shadow-xl py-4 px-4 flex flex-col gap-4 border-t lg:hidden"
            >
              {navLinks.map((link) => (
                <Link
                  key={link.name}
                  href={link.path}
                  onClick={() => setMobileMenuOpen(false)}
                  className="text-[#1a110e] font-medium text-lg py-2 border-b border-gray-100"
                >
                  {link.name}
                </Link>
              ))}
              
              <div className="pt-4 flex flex-col gap-3">
                {isLoaded && (
                  isSignedIn ? (
                    <>
                      <Link
                        href="/dashboard"
                        onClick={() => setMobileMenuOpen(false)}
                        className="flex items-center gap-3 py-2 text-[#1a110e] font-medium"
                      >
                        <User className="h-5 w-5 text-[#A60F1B]" />
                        My Account
                      </Link>
                      {profile?.role === "admin" && (
                        <Link
                          href="/admin"
                          onClick={() => setMobileMenuOpen(false)}
                          className="flex items-center gap-3 py-2 text-[#A60F1B] font-bold"
                        >
                          Admin Dashboard
                        </Link>
                      )}
                      <Button
                        variant="outline"
                        onClick={() => {
                          signOut();
                          setMobileMenuOpen(false);
                        }}
                        className="w-full mt-2"
                      >
                        Sign Out
                      </Button>
                    </>
                  ) : (
                    <div className="flex gap-2">
                      <Link href="/sign-in" className="flex-1" onClick={() => setMobileMenuOpen(false)}>
                        <Button variant="outline" className="w-full">Sign In</Button>
                      </Link>
                      <Link href="/sign-up" className="flex-1" onClick={() => setMobileMenuOpen(false)}>
                        <Button className="w-full bg-[#A60F1B] text-white hover:bg-[#8a0d16]">Sign Up</Button>
                      </Link>
                    </div>
                  )
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      <main className="flex-1 flex flex-col">
        {children}
      </main>

      <footer className="bg-[#1a110e] text-[#fdf8f0] py-12 lg:py-16">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 lg:gap-12">
            <div>
              <Link href="/" className="flex items-center gap-2 mb-6">
                <img src="/logo.svg" alt="Mithas Logo" className="h-10 w-auto brightness-0 invert" />
                <span className="font-serif text-2xl font-bold tracking-tight text-[#E8B923]">
                  {settings?.shopName || "Mithas"}
                </span>
              </Link>
              <p className="text-gray-400 mb-6 text-sm leading-relaxed">
                {settings?.aboutText ? settings.aboutText.substring(0, 150) + "..." : "Taste the tradition with every bite. Handcrafted Indian sweets made with pure ingredients, love, and centuries-old recipes."}
              </p>
            </div>
            
            <div>
              <h3 className="font-serif text-xl font-bold mb-6 text-[#E8B923]">Quick Links</h3>
              <ul className="space-y-3">
                {navLinks.map((link) => (
                  <li key={link.name}>
                    <Link href={link.path} className="text-gray-400 hover:text-white transition-colors">
                      {link.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
            
            <div>
              <h3 className="font-serif text-xl font-bold mb-6 text-[#E8B923]">Contact Us</h3>
              <ul className="space-y-3 text-gray-400">
                <li>{settings?.shopAddress || "123 Sweet Lane, Food City"}</li>
                <li>{settings?.shopPhone || "+1 (555) 123-4567"}</li>
                <li>{settings?.shopEmail || "hello@mithas.com"}</li>
              </ul>
            </div>
            
            <div>
              <h3 className="font-serif text-xl font-bold mb-6 text-[#E8B923]">Opening Hours</h3>
              <p className="text-gray-400 whitespace-pre-line">
                {settings?.openingHours || "Mon-Sun: 9:00 AM - 9:00 PM\nOpen on all public holidays"}
              </p>
            </div>
          </div>
          <div className="border-t border-gray-800 mt-12 pt-8 text-center text-gray-500 text-sm">
            <p>&copy; {new Date().getFullYear()} {settings?.shopName || "Mithas Sweet House"}. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
