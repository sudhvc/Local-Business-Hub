import { Link } from "wouter";
import { 
  useListBestsellers, 
  useListMenuItems, 
  useListReviews, 
  useListGallery, 
  useGetSettings,
  useGetOrderStats
} from "@workspace/api-client-react";
import { Button } from "@/components/ui/button";
import { ShoppingBag, Star, MapPin, Phone, Clock, ArrowRight, CheckCircle2 } from "lucide-react";
import { motion } from "framer-motion";
import { Carousel, CarouselContent, CarouselItem, CarouselNext, CarouselPrevious } from "@/components/ui/carousel";
import { Skeleton } from "@/components/ui/skeleton";
import { Card, CardContent } from "@/components/ui/card";
import { useCart } from "@/lib/cart-context";
import { useToast } from "@/hooks/use-toast";

export default function HomePage() {
  const { data: settings } = useGetSettings();
  const { data: bestsellers, isLoading: loadingBestsellers } = useListBestsellers();
  const { data: featuredItems, isLoading: loadingFeatured } = useListMenuItems({ featured: true });
  const { data: reviews, isLoading: loadingReviews } = useListReviews({ approved: true });
  const { data: gallery, isLoading: loadingGallery } = useListGallery();
  const { data: stats } = useGetOrderStats();
  
  const { addToCart } = useCart();
  const { toast } = useToast();

  const handleAddToCart = (item: any) => {
    addToCart(item);
    toast({
      title: "Added to cart",
      description: `${item.name} has been added to your order.`,
    });
  };

  return (
    <div className="w-full overflow-hidden">
      {/* 1. Hero Section */}
      <section className="relative h-[90vh] min-h-[600px] flex items-center justify-center">
        <div 
          className="absolute inset-0 bg-cover bg-center bg-no-repeat"
          style={{ 
            backgroundImage: `url(${settings?.heroImageUrl || '/images/hero.png'})`,
            backgroundColor: '#1a110e'
          }}
        >
          <div className="absolute inset-0 bg-black/60" />
        </div>
        
        <div className="relative z-10 container mx-auto px-4 text-center">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className="max-w-3xl mx-auto"
          >
            <h1 className="text-5xl md:text-7xl lg:text-8xl font-serif font-bold text-white mb-6 drop-shadow-lg">
              {settings?.heroTitle || "Taste the Tradition"}
            </h1>
            <p className="text-xl md:text-2xl text-gray-200 mb-10 font-medium tracking-wide">
              {settings?.heroSubtitle || "Authentic Indian sweets made with pure love and centuries of heritage."}
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link href="/order">
                <Button size="lg" className="w-full sm:w-auto bg-[#E8B923] text-[#1a110e] hover:bg-[#c29a1d] text-lg font-bold h-14 px-8 rounded-full">
                  <ShoppingBag className="mr-2 h-5 w-5" />
                  Order Now
                </Button>
              </Link>
              <Link href="/menu">
                <Button size="lg" variant="outline" className="w-full sm:w-auto text-white border-white hover:bg-white hover:text-[#1a110e] text-lg font-medium h-14 px-8 rounded-full">
                  Explore Menu
                </Button>
              </Link>
              {settings?.whatsappNumber && (
                <a href={`tel:${settings.whatsappNumber}`} target="_blank" rel="noopener noreferrer">
                  <Button size="lg" className="w-full sm:w-auto bg-green-600 text-white hover:bg-green-700 text-lg font-medium h-14 px-8 rounded-full">
                    <Phone className="mr-2 h-5 w-5" />
                    WhatsApp Us
                  </Button>
                </a>
              )}
            </div>
          </motion.div>
        </div>
      </section>

      {/* 2. Best Sellers Carousel */}
      <section className="py-20 bg-white">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-4xl font-serif font-bold text-[#A60F1B] mb-4">Our Best Sellers</h2>
            <p className="text-gray-600 max-w-2xl mx-auto">Discover the most loved traditional sweets that our customers keep coming back for.</p>
          </div>

          {loadingBestsellers ? (
            <div className="flex gap-4 overflow-x-auto pb-8">
              {[1, 2, 3, 4].map(i => (
                <Skeleton key={i} className="min-w-[280px] h-[350px] rounded-xl" />
              ))}
            </div>
          ) : (
            <Carousel className="w-full max-w-5xl mx-auto">
              <CarouselContent>
                {bestsellers?.map((item) => (
                  <CarouselItem key={item.id} className="md:basis-1/2 lg:basis-1/3">
                    <Card className="border-0 shadow-lg overflow-hidden group h-full flex flex-col">
                      <div className="h-48 overflow-hidden bg-gray-100 relative">
                        {item.imageUrl ? (
                          <img 
                            src={item.imageUrl} 
                            alt={item.name} 
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center text-[#A60F1B]/20">
                            <Utensils className="h-12 w-12" />
                          </div>
                        )}
                        <div className="absolute top-2 right-2 bg-[#E8B923] text-[#1a110e] text-xs font-bold px-2 py-1 rounded">
                          Best Seller
                        </div>
                      </div>
                      <CardContent className="p-5 flex-1 flex flex-col justify-between">
                        <div>
                          <div className="flex justify-between items-start mb-2">
                            <h3 className="font-serif text-xl font-bold text-[#1a110e] line-clamp-1">{item.name}</h3>
                            <span className="font-bold text-[#A60F1B]">${item.price.toFixed(2)}</span>
                          </div>
                          <p className="text-gray-500 text-sm line-clamp-2 mb-4">{item.description}</p>
                        </div>
                        <Button 
                          onClick={() => handleAddToCart(item)}
                          disabled={!item.inStock}
                          className="w-full bg-white border border-[#A60F1B] text-[#A60F1B] hover:bg-[#A60F1B] hover:text-white transition-colors"
                        >
                          {item.inStock ? "Add to Cart" : "Out of Stock"}
                        </Button>
                      </CardContent>
                    </Card>
                  </CarouselItem>
                ))}
              </CarouselContent>
              <div className="hidden md:block">
                <CarouselPrevious className="-left-12" />
                <CarouselNext className="-right-12" />
              </div>
            </Carousel>
          )}
        </div>
      </section>

      {/* 3. Why Choose Us */}
      <section className="py-20 bg-[#fdf8f0]">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {[
              { title: "Authenticity", desc: "100% pure desi ghee and traditional recipes passed down through generations." },
              { title: "Quality", desc: "Premium ingredients sourced directly from the best farms across India." },
              { title: "Heritage", desc: "Over 50 years of legacy in crafting the perfect sweets for every occasion." },
              { title: "Trust", desc: "Millions of happy customers who make us part of their every celebration." }
            ].map((feature, i) => (
              <motion.div 
                key={i}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                className="bg-white p-8 rounded-2xl shadow-sm text-center border border-[#e8ded5]"
              >
                <div className="w-12 h-12 mx-auto bg-[#A60F1B]/10 text-[#A60F1B] rounded-full flex items-center justify-center mb-4">
                  <CheckCircle2 className="h-6 w-6" />
                </div>
                <h3 className="font-serif text-xl font-bold text-[#1a110e] mb-2">{feature.title}</h3>
                <p className="text-gray-600 text-sm">{feature.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* 4. Featured Sweets Grid */}
      <section className="py-20 bg-white">
        <div className="container mx-auto px-4">
          <div className="flex justify-between items-end mb-12">
            <div>
              <h2 className="text-4xl font-serif font-bold text-[#A60F1B] mb-2">Featured Delicacies</h2>
              <p className="text-gray-600">Handpicked selections for the season</p>
            </div>
            <Link href="/menu" className="hidden sm:flex items-center text-[#A60F1B] font-medium hover:underline">
              View All <ArrowRight className="ml-1 w-4 h-4" />
            </Link>
          </div>

          {loadingFeatured ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {[1, 2, 3, 4].map(i => <Skeleton key={i} className="h-[300px] rounded-xl" />)}
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {featuredItems?.slice(0, 8).map(item => (
                <Card key={item.id} className="border-0 shadow-md hover:shadow-xl transition-shadow group">
                  <div className="h-48 overflow-hidden bg-gray-50">
                    {item.imageUrl ? (
                      <img src={item.imageUrl} alt={item.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                    ) : (
                      <div className="w-full h-full bg-[#fdf8f0]" />
                    )}
                  </div>
                  <CardContent className="p-4">
                    <h3 className="font-serif text-lg font-bold text-[#1a110e] mb-1">{item.name}</h3>
                    <div className="flex justify-between items-center mt-4">
                      <span className="font-bold text-[#A60F1B]">${item.price.toFixed(2)}</span>
                      <Button 
                        size="sm" 
                        onClick={() => handleAddToCart(item)}
                        disabled={!item.inStock}
                        className="bg-[#A60F1B] text-white hover:bg-[#8a0d16]"
                      >
                        Add
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
          <div className="mt-8 text-center sm:hidden">
            <Link href="/menu">
              <Button variant="outline" className="border-[#A60F1B] text-[#A60F1B]">
                View All Menu
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* 5. Reviews */}
      <section className="py-20 bg-[#1a110e] text-white">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-serif font-bold text-[#E8B923] mb-4">What Our Customers Say</h2>
            <p className="text-gray-400">The sweetest words from our extended family.</p>
          </div>

          {loadingReviews ? (
            <div className="flex justify-center gap-6"><Skeleton className="w-[300px] h-[200px]" /></div>
          ) : reviews && reviews.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {reviews.slice(0, 3).map(review => (
                <div key={review.id} className="bg-white/5 p-6 rounded-2xl border border-white/10">
                  <div className="flex text-[#E8B923] mb-4">
                    {[...Array(5)].map((_, i) => (
                      <Star key={i} className={`w-4 h-4 ${i < review.rating ? "fill-current" : "opacity-30"}`} />
                    ))}
                  </div>
                  <p className="text-gray-300 mb-6 italic">"{review.message}"</p>
                  <p className="font-bold text-white">— {review.reviewerName}</p>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center text-gray-500">No reviews yet.</div>
          )}
        </div>
      </section>

      {/* 6. Gallery Preview */}
      <section className="py-20 bg-white">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-4xl font-serif font-bold text-[#A60F1B] mb-4">Moments of Sweetness</h2>
            <Link href="/gallery" className="text-[#A60F1B] font-medium hover:underline inline-flex items-center">
              View Full Gallery <ArrowRight className="ml-1 w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {loadingGallery ? (
              [1,2,3,4].map(i => <Skeleton key={i} className="aspect-square rounded-lg" />)
            ) : (
              gallery?.slice(0, 8).map((img, i) => (
                <div key={img.id} className={`overflow-hidden rounded-lg ${i === 0 ? "md:col-span-2 md:row-span-2" : ""}`}>
                  <img src={img.imageUrl} alt={img.caption || "Sweet"} className="w-full h-full object-cover hover:scale-110 transition-transform duration-700 aspect-square" />
                </div>
              ))
            )}
          </div>
        </div>
      </section>

      {/* 7. Stats & Contact Preview */}
      <section className="py-20 bg-[#fdf8f0]">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-16">
            <div>
              <h2 className="text-4xl font-serif font-bold text-[#A60F1B] mb-8">Visit Our Store</h2>
              <div className="space-y-6">
                <div className="flex items-start gap-4">
                  <div className="bg-white p-3 rounded-full shadow-sm text-[#A60F1B]">
                    <MapPin className="w-6 h-6" />
                  </div>
                  <div>
                    <h3 className="font-bold text-[#1a110e] text-lg mb-1">Address</h3>
                    <p className="text-gray-600">{settings?.shopAddress || "123 Sweet Lane, Food City"}</p>
                  </div>
                </div>
                <div className="flex items-start gap-4">
                  <div className="bg-white p-3 rounded-full shadow-sm text-[#A60F1B]">
                    <Phone className="w-6 h-6" />
                  </div>
                  <div>
                    <h3 className="font-bold text-[#1a110e] text-lg mb-1">Phone</h3>
                    <p className="text-gray-600">{settings?.shopPhone || "+1 (555) 123-4567"}</p>
                  </div>
                </div>
                <div className="flex items-start gap-4">
                  <div className="bg-white p-3 rounded-full shadow-sm text-[#A60F1B]">
                    <Clock className="w-6 h-6" />
                  </div>
                  <div>
                    <h3 className="font-bold text-[#1a110e] text-lg mb-1">Hours</h3>
                    <p className="text-gray-600 whitespace-pre-line">{settings?.openingHours || "Mon-Sun: 9:00 AM - 9:00 PM"}</p>
                  </div>
                </div>
              </div>
            </div>
            <div className="h-[400px] rounded-2xl overflow-hidden shadow-lg border-4 border-white">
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
                <div className="w-full h-full bg-gray-200 flex items-center justify-center text-gray-500">Map missing</div>
              )}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

// Dummy Utensils icon for fallback
function Utensils(props: any) {
  return <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}><path d="M3 2v7c0 1.1.9 2 2 2h4a2 2 0 0 0 2-2V2"/><path d="M7 2v20"/><path d="M21 15V2v0a5 5 0 0 0-5 5v6c0 1.1.9 2 2 2h3Zm0 0v7"/></svg>
}
