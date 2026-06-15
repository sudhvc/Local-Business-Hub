import { useGetAdminDashboard } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { ListOrdered, Users, Utensils, DollarSign, MessageSquare, Clock } from "lucide-react";
import { format } from "date-fns";

export default function AdminDashboard() {
  const { data: dashboard, isLoading } = useGetAdminDashboard();

  if (isLoading) {
    return (
      <div className="space-y-6">
        <h1 className="text-3xl font-serif font-bold text-[#1a110e]">Dashboard Overview</h1>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3, 4, 5, 6].map(i => <Skeleton key={i} className="h-32 rounded-xl" />)}
        </div>
      </div>
    );
  }

  const statCards = [
    { title: "Total Orders", value: dashboard?.totalOrders || 0, icon: ListOrdered, color: "text-blue-600", bg: "bg-blue-100" },
    { title: "Pending Orders", value: dashboard?.pendingOrders || 0, icon: Clock, color: "text-amber-600", bg: "bg-amber-100" },
    { title: "Est. Revenue", value: `$${dashboard?.estimatedRevenue?.toFixed(2) || '0.00'}`, icon: DollarSign, color: "text-emerald-600", bg: "bg-emerald-100" },
    { title: "Total Customers", value: dashboard?.totalCustomers || 0, icon: Users, color: "text-purple-600", bg: "bg-purple-100" },
    { title: "Menu Items", value: dashboard?.totalMenuItems || 0, icon: Utensils, color: "text-orange-600", bg: "bg-orange-100" },
    { title: "Pending Reviews", value: dashboard?.pendingReviews || 0, icon: MessageSquare, color: "text-rose-600", bg: "bg-rose-100" },
  ];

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
    <div className="space-y-8">
      <h1 className="text-3xl font-serif font-bold text-[#1a110e]">Dashboard Overview</h1>
      
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {statCards.map((stat, i) => {
          const Icon = stat.icon;
          return (
            <Card key={i} className="border-0 shadow-sm">
              <CardContent className="p-6 flex items-center gap-4">
                <div className={`w-14 h-14 rounded-full flex items-center justify-center ${stat.bg} ${stat.color}`}>
                  <Icon className="w-7 h-7" />
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-500">{stat.title}</p>
                  <h3 className="text-2xl font-bold text-[#1a110e]">{stat.value}</h3>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      <Card className="border-0 shadow-sm mt-8">
        <CardHeader className="bg-white border-b border-gray-100 px-6 py-4">
          <CardTitle className="font-serif text-xl text-[#1a110e]">Recent Orders</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-gray-50 text-gray-500 text-sm border-b border-gray-100">
                  <th className="px-6 py-4 font-medium">Order ID</th>
                  <th className="px-6 py-4 font-medium">Customer</th>
                  <th className="px-6 py-4 font-medium">Date</th>
                  <th className="px-6 py-4 font-medium">Total</th>
                  <th className="px-6 py-4 font-medium">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {dashboard?.recentOrders?.length ? (
                  dashboard.recentOrders.map((order) => (
                    <tr key={order.id} className="hover:bg-gray-50/50 transition-colors">
                      <td className="px-6 py-4 font-medium">#{order.id}</td>
                      <td className="px-6 py-4">{order.customerName}</td>
                      <td className="px-6 py-4 text-gray-500">{format(new Date(order.createdAt), "MMM d, h:mm a")}</td>
                      <td className="px-6 py-4 font-medium text-[#A60F1B]">${order.total.toFixed(2)}</td>
                      <td className="px-6 py-4">
                        <Badge variant="outline" className={getStatusColor(order.status)}>
                          {order.status}
                        </Badge>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={5} className="px-6 py-8 text-center text-gray-500">
                      No recent orders found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
