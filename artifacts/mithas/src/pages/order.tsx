import { useState } from "react";
import { Link, useLocation } from "wouter";
import { useAuth, useUser } from "@clerk/react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useCreateOrder, getListOrdersQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { useCart } from "@/lib/cart-context";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Separator } from "@/components/ui/separator";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { Minus, Plus, Trash2, ShoppingBag, ArrowLeft, CheckCircle2 } from "lucide-react";

const checkoutSchema = z.object({
  customerName: z.string().min(2, "Name is required"),
  customerEmail: z.string().email("Valid email is required"),
  customerPhone: z.string().min(10, "Valid phone number is required"),
  notes: z.string().optional(),
});

export default function OrderPage() {
  const [, setLocation] = useLocation();
  const { user } = useUser();
  const queryClient = useQueryClient();
  const { items, updateQuantity, removeFromCart, totalPrice, clearCart } = useCart();
  const createOrder = useCreateOrder();
  
  const [successModalOpen, setSuccessModalOpen] = useState(false);
  const [placedOrderId, setPlacedOrderId] = useState<number | null>(null);

  const form = useForm<z.infer<typeof checkoutSchema>>({
    resolver: zodResolver(checkoutSchema),
    defaultValues: {
      customerName: user?.fullName || "",
      customerEmail: user?.primaryEmailAddress?.emailAddress || "",
      customerPhone: "",
      notes: "",
    },
  });

  const onSubmit = (values: z.infer<typeof checkoutSchema>) => {
    if (items.length === 0) return;

    createOrder.mutate(
      {
        data: {
          ...values,
          items: items.map(i => ({
            menuItemId: i.menuItemId,
            name: i.name,
            quantity: i.quantity,
            price: i.price
          }))
        }
      },
      {
        onSuccess: (data) => {
          queryClient.invalidateQueries({ queryKey: getListOrdersQueryKey() });
          setPlacedOrderId(data.id);
          setSuccessModalOpen(true);
          clearCart();
        }
      }
    );
  };

  const handleModalClose = () => {
    setSuccessModalOpen(false);
    setLocation("/dashboard");
  };

  if (items.length === 0 && !successModalOpen) {
    return (
      <div className="pt-32 pb-20 bg-[#fdf8f0] min-h-[80vh] flex items-center justify-center">
        <div className="text-center">
          <div className="w-24 h-24 bg-white rounded-full shadow-sm flex items-center justify-center mx-auto mb-6">
            <ShoppingBag className="w-12 h-12 text-gray-300" />
          </div>
          <h2 className="text-3xl font-serif font-bold text-[#1a110e] mb-4">Your cart is empty</h2>
          <p className="text-gray-500 mb-8 max-w-md mx-auto">Looks like you haven't added any sweets to your cart yet. Explore our menu to find your favorites.</p>
          <Link href="/menu">
            <Button className="bg-[#A60F1B] hover:bg-[#8a0d16] text-white h-12 px-8 text-lg rounded-full">
              Explore Menu
            </Button>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="pt-24 pb-20 bg-[#fdf8f0] min-h-screen">
      <div className="container mx-auto px-4 max-w-6xl">
        <div className="mb-8">
          <Link href="/menu" className="inline-flex items-center text-[#A60F1B] hover:underline font-medium">
            <ArrowLeft className="w-4 h-4 mr-2" />
            Continue Shopping
          </Link>
        </div>

        <h1 className="text-4xl font-serif font-bold text-[#1a110e] mb-8">Checkout</h1>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Cart Items */}
          <div className="lg:col-span-7">
            <Card className="border-0 shadow-sm overflow-hidden">
              <CardHeader className="bg-white border-b border-gray-100">
                <CardTitle className="font-serif text-xl">Order Summary</CardTitle>
              </CardHeader>
              <CardContent className="p-0">
                <ul className="divide-y divide-gray-100">
                  {items.map((item) => (
                    <li key={item.menuItemId} className="p-6 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-white hover:bg-gray-50/50 transition-colors">
                      <div className="flex-1">
                        <h3 className="font-bold text-[#1a110e] text-lg mb-1">{item.name}</h3>
                        <p className="text-[#A60F1B] font-medium">${item.price.toFixed(2)}</p>
                      </div>
                      
                      <div className="flex items-center gap-6 w-full sm:w-auto justify-between sm:justify-end">
                        <div className="flex items-center border border-gray-200 rounded-md bg-white">
                          <button 
                            className="w-8 h-8 flex items-center justify-center text-gray-500 hover:text-[#A60F1B] hover:bg-red-50 transition-colors rounded-l-md"
                            onClick={() => updateQuantity(item.menuItemId, item.quantity - 1)}
                          >
                            <Minus className="w-4 h-4" />
                          </button>
                          <span className="w-10 text-center font-medium">{item.quantity}</span>
                          <button 
                            className="w-8 h-8 flex items-center justify-center text-gray-500 hover:text-[#A60F1B] hover:bg-red-50 transition-colors rounded-r-md"
                            onClick={() => updateQuantity(item.menuItemId, item.quantity + 1)}
                          >
                            <Plus className="w-4 h-4" />
                          </button>
                        </div>
                        <div className="font-bold text-[#1a110e] min-w-[80px] text-right">
                          ${(item.price * item.quantity).toFixed(2)}
                        </div>
                        <button 
                          onClick={() => removeFromCart(item.menuItemId)}
                          className="text-gray-400 hover:text-red-500 transition-colors p-2"
                        >
                          <Trash2 className="w-5 h-5" />
                        </button>
                      </div>
                    </li>
                  ))}
                </ul>
                
                <div className="p-6 bg-gray-50 border-t border-gray-100">
                  <div className="flex justify-between items-center text-lg font-bold text-[#1a110e]">
                    <span>Total Amount</span>
                    <span className="text-[#A60F1B] text-2xl">${totalPrice.toFixed(2)}</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Checkout Form */}
          <div className="lg:col-span-5">
            <Card className="border-0 shadow-md">
              <CardHeader className="bg-white border-b border-gray-100">
                <CardTitle className="font-serif text-xl">Contact Details</CardTitle>
              </CardHeader>
              <CardContent className="p-6 bg-white">
                <Form {...form}>
                  <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                    <FormField
                      control={form.control}
                      name="customerName"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Full Name</FormLabel>
                          <FormControl>
                            <Input placeholder="John Doe" {...field} className="bg-white" />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <FormField
                        control={form.control}
                        name="customerEmail"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Email Address</FormLabel>
                            <FormControl>
                              <Input type="email" placeholder="john@example.com" {...field} className="bg-white" />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <FormField
                        control={form.control}
                        name="customerPhone"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Phone Number</FormLabel>
                            <FormControl>
                              <Input placeholder="(555) 123-4567" {...field} className="bg-white" />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </div>
                    
                    <FormField
                      control={form.control}
                      name="notes"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Special Instructions (Optional)</FormLabel>
                          <FormControl>
                            <Textarea 
                              placeholder="Any specific instructions for your order?" 
                              className="resize-none bg-white" 
                              {...field} 
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <Button 
                      type="submit" 
                      className="w-full bg-[#A60F1B] hover:bg-[#8a0d16] text-white h-14 text-lg font-bold rounded-xl"
                      disabled={createOrder.isPending}
                    >
                      {createOrder.isPending ? "Processing..." : `Place Order • $${totalPrice.toFixed(2)}`}
                    </Button>
                  </form>
                </Form>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>

      <Dialog open={successModalOpen} onOpenChange={handleModalClose}>
        <DialogContent className="sm:max-w-md text-center p-8 border-0 shadow-2xl">
          <div className="w-20 h-20 bg-green-100 text-green-600 rounded-full flex items-center justify-center mx-auto mb-6">
            <CheckCircle2 className="w-10 h-10" />
          </div>
          <DialogHeader>
            <DialogTitle className="text-3xl font-serif font-bold text-[#1a110e] text-center mb-2">Order Confirmed!</DialogTitle>
            <DialogDescription className="text-gray-600 text-center text-base">
              Thank you for your order. We're getting your sweets ready.
            </DialogDescription>
          </DialogHeader>
          <div className="bg-[#fdf8f0] p-4 rounded-lg my-6 border border-[#e8ded5]">
            <p className="text-sm text-gray-500 uppercase tracking-wider font-bold mb-1">Order Number</p>
            <p className="text-2xl font-bold text-[#A60F1B]">#{placedOrderId}</p>
          </div>
          <DialogFooter className="sm:justify-center">
            <Button onClick={handleModalClose} className="bg-[#A60F1B] hover:bg-[#8a0d16] text-white px-8">
              View My Orders
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
