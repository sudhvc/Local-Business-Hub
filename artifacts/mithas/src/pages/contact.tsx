import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useGetSettings, useCreateReview } from "@workspace/api-client-react";
import { useToast } from "@/hooks/use-toast";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { MapPin, Phone, Mail, Clock, MessageSquare } from "lucide-react";

const formSchema = z.object({
  reviewerName: z.string().min(2, "Name is required"),
  message: z.string().min(10, "Message must be at least 10 characters"),
  rating: z.number().min(1).max(5)
});

export default function ContactPage() {
  const { data: settings } = useGetSettings();
  const { toast } = useToast();
  const createReview = useCreateReview();

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      reviewerName: "",
      message: "",
      rating: 5,
    },
  });

  const onSubmit = (values: z.infer<typeof formSchema>) => {
    createReview.mutate(
      { data: values },
      {
        onSuccess: () => {
          toast({
            title: "Message Sent",
            description: "Thank you for reaching out! We'll get back to you soon.",
          });
          form.reset();
        },
        onError: () => {
          toast({
            variant: "destructive",
            title: "Error",
            description: "Failed to send message. Please try again.",
          });
        }
      }
    );
  };

  return (
    <div className="pt-24 pb-20 bg-[#fdf8f0] min-h-screen">
      <div className="bg-[#1a110e] text-white py-16 mb-12">
        <div className="container mx-auto px-4 text-center">
          <h1 className="text-4xl md:text-5xl font-serif font-bold text-[#E8B923] mb-4">Contact Us</h1>
          <p className="text-gray-300 max-w-2xl mx-auto">We'd love to hear from you. Reach out for bulk orders, catering, or just to say hello.</p>
        </div>
      </div>

      <div className="container mx-auto px-4 max-w-6xl">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
          
          {/* Contact Info & Map */}
          <div className="space-y-8">
            <div className="bg-white p-8 rounded-2xl shadow-sm border border-gray-100">
              <h2 className="text-2xl font-serif font-bold text-[#A60F1B] mb-6">Get in Touch</h2>
              
              <div className="space-y-6">
                <div className="flex items-start gap-4">
                  <div className="bg-[#fdf8f0] p-3 rounded-full text-[#A60F1B]">
                    <MapPin className="w-6 h-6" />
                  </div>
                  <div>
                    <h3 className="font-bold text-[#1a110e]">Address</h3>
                    <p className="text-gray-600">{settings?.shopAddress || "123 Sweet Lane, Food City"}</p>
                  </div>
                </div>
                
                <div className="flex items-start gap-4">
                  <div className="bg-[#fdf8f0] p-3 rounded-full text-[#A60F1B]">
                    <Phone className="w-6 h-6" />
                  </div>
                  <div>
                    <h3 className="font-bold text-[#1a110e]">Phone</h3>
                    <p className="text-gray-600">{settings?.shopPhone || "+1 (555) 123-4567"}</p>
                  </div>
                </div>
                
                <div className="flex items-start gap-4">
                  <div className="bg-[#fdf8f0] p-3 rounded-full text-[#A60F1B]">
                    <Mail className="w-6 h-6" />
                  </div>
                  <div>
                    <h3 className="font-bold text-[#1a110e]">Email</h3>
                    <p className="text-gray-600">{settings?.shopEmail || "hello@mithas.com"}</p>
                  </div>
                </div>
                
                <div className="flex items-start gap-4">
                  <div className="bg-[#fdf8f0] p-3 rounded-full text-[#A60F1B]">
                    <Clock className="w-6 h-6" />
                  </div>
                  <div>
                    <h3 className="font-bold text-[#1a110e]">Hours</h3>
                    <p className="text-gray-600 whitespace-pre-line">{settings?.openingHours || "Mon-Sun: 9:00 AM - 9:00 PM"}</p>
                  </div>
                </div>
              </div>

              {settings?.whatsappNumber && (
                <div className="mt-8 pt-8 border-t border-gray-100">
                  <a href={`tel:${settings.whatsappNumber}`} target="_blank" rel="noopener noreferrer">
                    <Button className="w-full bg-green-600 hover:bg-green-700 text-white h-12">
                      <MessageSquare className="w-5 h-5 mr-2" />
                      Chat on WhatsApp
                    </Button>
                  </a>
                </div>
              )}
            </div>

            <div className="h-[300px] rounded-2xl overflow-hidden shadow-sm border border-gray-100">
              {settings?.mapEmbedUrl ? (
                <iframe 
                  src={settings.mapEmbedUrl} 
                  width="100%" 
                  height="100%" 
                  style={{ border: 0 }} 
                  allowFullScreen 
                  loading="lazy" 
                  referrerPolicy="no-referrer-when-downgrade"
                />
              ) : (
                <div className="w-full h-full bg-gray-200 flex items-center justify-center text-gray-500">Map area</div>
              )}
            </div>
          </div>

          {/* Contact Form */}
          <div className="bg-white p-8 rounded-2xl shadow-sm border border-gray-100">
            <h2 className="text-2xl font-serif font-bold text-[#A60F1B] mb-6">Send a Message</h2>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                <FormField
                  control={form.control}
                  name="reviewerName"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Your Name</FormLabel>
                      <FormControl>
                        <Input placeholder="John Doe" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                
                <FormField
                  control={form.control}
                  name="message"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Message</FormLabel>
                      <FormControl>
                        <Textarea 
                          placeholder="How can we help you?" 
                          className="min-h-[150px] resize-none"
                          {...field} 
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <Button 
                  type="submit" 
                  className="w-full bg-[#A60F1B] text-white hover:bg-[#8a0d16] h-12 text-lg"
                  disabled={createReview.isPending}
                >
                  {createReview.isPending ? "Sending..." : "Send Message"}
                </Button>
              </form>
            </Form>
          </div>
          
        </div>
      </div>
    </div>
  );
}
