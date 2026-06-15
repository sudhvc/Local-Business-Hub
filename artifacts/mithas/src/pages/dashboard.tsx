import { useAuth, useUser, useClerk } from "@clerk/react";
import { Redirect } from "wouter";
import { useGetMyProfile, useListOrders } from "@workspace/api-client-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { LogOut, Package, User } from "lucide-react";
import { format } from "date-fns";

export default function DashboardPage() {
  const { isSignedIn, isLoaded } = useAuth();
  const { user } = useUser();
  const { signOut } = useClerk();
  
  const { data: profile, isLoading: loadingProfile } = useGetMyProfile({
    query: { enabled: !!isSignedIn, queryKey: ["getMyProfile"] }
  });
  
  const { data: orders, isLoading: loadingOrders } = useListOrders(
    {}, 
    { query: { enabled: !!isSignedIn, queryKey: ["listOrders"] } }
  );

  if (!isLoaded) return <div className="min-h-screen pt-24 pb-20 bg-[#fdf8f0] flex justify-center"><Skeleton className="w-1/2 h-96" /></div>;
  if (!isSignedIn) return <Redirect to="/sign-in" />;

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending': return 'bg-amber-100 text-amber-800 border-amber-200';
      case 'confirmed': return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'preparing': return 'bg-orange-100 text-orange-800 border-orange-200';
      case 'ready': return 'bg-green-100 text-green-800 border-green-200';
      case 'delivered': return 'bg-emerald-100 text-emerald-800 border-emerald-200';
      case 'cancelled': return 'bg-red-100 text-red-800 border-red-200';
      default: return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  return (
    <div className="pt-24 pb-20 bg-[#fdf8f0] min-h-screen">
      <div className="container mx-auto px-4 max-w-5xl">
        <h1 className="text-3xl font-serif font-bold text-[#1a110e] mb-8">My Account</h1>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {/* Profile Sidebar */}
          <div className="md:col-span-1">
            <Card className="border-0 shadow-sm sticky top-24">
              <CardContent className="p-6">
                <div className="flex flex-col items-center text-center pb-6 border-b border-gray-100 mb-6">
                  <Avatar className="w-24 h-24 mb-4 border-4 border-[#fdf8f0] shadow-sm">
                    <AvatarImage src={user?.imageUrl} />
                    <AvatarFallback className="bg-[#A60F1B] text-white text-2xl">
                      {user?.firstName?.charAt(0) || "U"}
                    </AvatarFallback>
                  </Avatar>
                  <h2 className="text-xl font-bold text-[#1a110e]">{profile?.name || user?.fullName}</h2>
                  <p className="text-gray-500 text-sm mb-2">{user?.primaryEmailAddress?.emailAddress}</p>
                  <Badge variant="outline" className="bg-[#E8B923]/10 text-[#1a110e] border-[#E8B923]/30">
                    {profile?.role === 'admin' ? 'Administrator' : 'Customer'}
                  </Badge>
                </div>
                
                <div className="space-y-4">
                  <div className="flex items-center gap-3 text-gray-600">
                    <User className="w-5 h-5 text-[#A60F1B]" />
                    <span className="text-sm">Profile Details</span>
                  </div>
                  <div className="flex items-center gap-3 text-[#A60F1B] font-medium bg-[#A60F1B]/5 p-2 rounded-md">
                    <Package className="w-5 h-5" />
                    <span className="text-sm">Order History</span>
                  </div>
                </div>

                <div className="mt-8 pt-6 border-t border-gray-100">
                  <Button 
                    variant="outline" 
                    className="w-full text-red-600 border-red-200 hover:bg-red-50 hover:text-red-700"
                    onClick={() => signOut({ redirectUrl: "/" })}
                  >
                    <LogOut className="w-4 h-4 mr-2" />
                    Sign Out
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Main Content - Orders */}
          <div className="md:col-span-2 space-y-6">
            <h2 className="text-2xl font-serif font-bold text-[#A60F1B]">Recent Orders</h2>
            
            {loadingOrders ? (
              <div className="space-y-4">
                {[1, 2, 3].map(i => <Skeleton key={i} className="h-32 w-full rounded-xl" />)}
              </div>
            ) : orders && orders.length > 0 ? (
              <div className="space-y-4">
                {orders.map((order) => (
                  <Card key={order.id} className="border-0 shadow-sm overflow-hidden">
                    <div className="bg-gray-50 px-6 py-3 border-b border-gray-100 flex flex-wrap justify-between items-center gap-4">
                      <div>
                        <p className="text-sm text-gray-500">Order Placed</p>
                        <p className="font-medium text-[#1a110e]">{format(new Date(order.createdAt), "MMM d, yyyy")}</p>
                      </div>
                      <div>
                        <p className="text-sm text-gray-500">Total</p>
                        <p className="font-medium text-[#A60F1B]">${order.total.toFixed(2)}</p>
                      </div>
                      <div className="text-right">
                        <p className="text-sm text-gray-500 mb-1">Order #{order.id}</p>
                        <Badge variant="outline" className={getStatusColor(order.status)}>
                          {order.status.charAt(0).toUpperCase() + order.status.slice(1)}
                        </Badge>
                      </div>
                    </div>
                    <CardContent className="p-6">
                      <ul className="divide-y divide-gray-100">
                        {order.items.map((item, idx) => (
                          <li key={idx} className="py-3 flex justify-between items-center first:pt-0 last:pb-0">
                            <div className="flex items-center gap-3">
                              <div className="bg-[#fdf8f0] w-10 h-10 rounded flex items-center justify-center text-[#A60F1B] font-medium text-sm">
                                {item.quantity}x
                              </div>
                              <span className="font-medium text-[#1a110e]">{item.name}</span>
                            </div>
                            <span className="text-gray-600">${(item.price * item.quantity).toFixed(2)}</span>
                          </li>
                        ))}
                      </ul>
                    </CardContent>
                  </Card>
                ))}
              </div>
            ) : (
              <Card className="border-0 shadow-sm bg-white text-center py-16">
                <div className="w-16 h-16 bg-gray-50 rounded-full flex items-center justify-center mx-auto mb-4 text-gray-400">
                  <Package className="w-8 h-8" />
                </div>
                <h3 className="text-lg font-bold text-[#1a110e] mb-2">No orders yet</h3>
                <p className="text-gray-500 mb-6">Looks like you haven't placed any orders with us yet.</p>
                <Button asChild className="bg-[#A60F1B] hover:bg-[#8a0d16] text-white">
                  <a href="/menu">Browse Menu</a>
                </Button>
              </Card>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
