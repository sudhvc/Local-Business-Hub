import { useState } from "react";
import { useListMenuItems, useListMenuCategories } from "@workspace/api-client-react";
import { useCart } from "@/lib/cart-context";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Search, ShoppingBag } from "lucide-react";

export default function MenuPage() {
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState<string | undefined>(undefined);
  
  const { data: items, isLoading } = useListMenuItems({ search, category });
  const { data: categories } = useListMenuCategories();
  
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
    <div className="pt-24 pb-20 bg-[#fdf8f0] min-h-screen">
      {/* Header */}
      <div className="bg-[#1a110e] text-white py-16 mb-12">
        <div className="container mx-auto px-4 text-center">
          <h1 className="text-4xl md:text-5xl font-serif font-bold text-[#E8B923] mb-4">Our Menu</h1>
          <p className="text-gray-300 max-w-2xl mx-auto">Explore our wide variety of authentic Indian sweets, freshly made every day with pure ingredients.</p>
        </div>
      </div>

      <div className="container mx-auto px-4">
        {/* Filters */}
        <div className="flex flex-col md:flex-row gap-6 mb-12 items-center justify-between">
          <div className="flex flex-wrap gap-2 justify-center md:justify-start">
            <Button 
              variant={category === undefined ? "default" : "outline"}
              onClick={() => setCategory(undefined)}
              className={category === undefined ? "bg-[#A60F1B] text-white hover:bg-[#8a0d16]" : "border-[#A60F1B] text-[#A60F1B] bg-white"}
            >
              All Sweets
            </Button>
            {categories?.map(cat => (
              <Button 
                key={cat}
                variant={category === cat ? "default" : "outline"}
                onClick={() => setCategory(cat)}
                className={category === cat ? "bg-[#A60F1B] text-white hover:bg-[#8a0d16]" : "border-[#A60F1B] text-[#A60F1B] bg-white"}
              >
                {cat}
              </Button>
            ))}
          </div>
          
          <div className="relative w-full md:w-72">
            <Input 
              type="text" 
              placeholder="Search sweets..." 
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-10 border-gray-300 focus-visible:ring-[#A60F1B]"
            />
            <Search className="absolute left-3 top-2.5 h-5 w-5 text-gray-400" />
          </div>
        </div>

        {/* Grid */}
        {isLoading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
            {[...Array(8)].map((_, i) => (
              <Skeleton key={i} className="h-[350px] w-full rounded-2xl" />
            ))}
          </div>
        ) : items?.length === 0 ? (
          <div className="text-center py-20 bg-white rounded-2xl shadow-sm border border-gray-100">
            <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4 text-gray-400">
              <Search className="w-8 h-8" />
            </div>
            <h3 className="text-xl font-bold text-[#1a110e] mb-2">No sweets found</h3>
            <p className="text-gray-500">Try adjusting your search or filters.</p>
            <Button variant="link" onClick={() => {setSearch(""); setCategory(undefined)}} className="text-[#A60F1B] mt-4">
              Clear all filters
            </Button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
            {items?.map((item) => (
              <Card key={item.id} className="border-0 shadow-md hover:shadow-xl transition-all duration-300 overflow-hidden flex flex-col bg-white">
                <div className="h-56 overflow-hidden relative bg-gray-50">
                  {item.imageUrl ? (
                    <img src={item.imageUrl} alt={item.name} className="w-full h-full object-cover hover:scale-105 transition-transform duration-500" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-gray-300 bg-gray-100">
                      No Image
                    </div>
                  )}
                  {item.isBestseller && (
                    <div className="absolute top-3 left-3 bg-[#E8B923] text-[#1a110e] text-xs font-bold px-2 py-1 rounded shadow-sm">
                      Best Seller
                    </div>
                  )}
                  <div className="absolute top-3 right-3 bg-black/60 text-white text-xs font-medium px-2 py-1 rounded backdrop-blur-sm">
                    {item.category}
                  </div>
                </div>
                <CardContent className="p-5 flex-1 flex flex-col justify-between">
                  <div className="mb-4">
                    <div className="flex justify-between items-start mb-2 gap-2">
                      <h3 className="font-serif text-xl font-bold text-[#1a110e]">{item.name}</h3>
                      <span className="font-bold text-[#A60F1B] text-lg whitespace-nowrap">${item.price.toFixed(2)}</span>
                    </div>
                    <p className="text-gray-500 text-sm line-clamp-2">{item.description}</p>
                  </div>
                  <Button 
                    onClick={() => handleAddToCart(item)}
                    disabled={!item.inStock}
                    className="w-full bg-white border-2 border-[#A60F1B] text-[#A60F1B] hover:bg-[#A60F1B] hover:text-white font-bold h-11"
                  >
                    <ShoppingBag className="w-4 h-4 mr-2" />
                    {item.inStock ? "Add to Cart" : "Out of Stock"}
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
