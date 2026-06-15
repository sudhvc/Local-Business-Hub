import { useState } from "react";
import { useListGallery } from "@workspace/api-client-react";
import { Skeleton } from "@/components/ui/skeleton";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";

// Fallback images if API fails or is empty
const FALLBACK_IMAGES = [
  { id: -1, imageUrl: "/images/gallery-2.png", category: "Sweets", caption: "Kaju Katli" },
  { id: -2, imageUrl: "/images/gallery-3.png", category: "Festival", caption: "Motichoor Ladoo" },
  { id: -3, imageUrl: "/images/gallery-5.png", category: "Sweets", caption: "Jalebi" },
];

export default function GalleryPage() {
  const { data: gallery, isLoading } = useListGallery();
  const [selectedImage, setSelectedImage] = useState<any | null>(null);
  const [filter, setFilter] = useState<string | null>(null);

  const images = gallery?.length ? gallery : FALLBACK_IMAGES;
  const categories = Array.from(new Set(images.map(img => img.category).filter((c): c is string => !!c)));
  
  const filteredImages = filter 
    ? images.filter(img => img.category === filter)
    : images;

  return (
    <div className="pt-24 pb-20 bg-[#fdf8f0] min-h-screen">
      <div className="bg-[#1a110e] text-white py-16 mb-12">
        <div className="container mx-auto px-4 text-center">
          <h1 className="text-4xl md:text-5xl font-serif font-bold text-[#E8B923] mb-4">Our Gallery</h1>
          <p className="text-gray-300 max-w-2xl mx-auto">A visual journey through our heritage of sweet making.</p>
        </div>
      </div>

      <div className="container mx-auto px-4">
        {categories.length > 0 && (
          <div className="flex flex-wrap gap-2 justify-center mb-12">
            <Button 
              variant={filter === null ? "default" : "outline"}
              onClick={() => setFilter(null)}
              className={filter === null ? "bg-[#A60F1B] text-white" : "border-[#A60F1B] text-[#A60F1B] bg-white"}
            >
              All
            </Button>
            {categories.map(cat => (
              <Button 
                key={cat}
                variant={filter === cat ? "default" : "outline"}
                onClick={() => setFilter(cat)}
                className={filter === cat ? "bg-[#A60F1B] text-white" : "border-[#A60F1B] text-[#A60F1B] bg-white"}
              >
                {cat}
              </Button>
            ))}
          </div>
        )}

        {isLoading ? (
          <div className="columns-1 md:columns-2 lg:columns-3 gap-4 space-y-4">
            {[1, 2, 3, 4, 5, 6].map(i => (
              <Skeleton key={i} className={`w-full rounded-xl ${i % 2 === 0 ? 'h-64' : 'h-96'}`} />
            ))}
          </div>
        ) : (
          <div className="columns-1 md:columns-2 lg:columns-3 gap-4 space-y-4">
            {filteredImages.map((img) => (
              <div 
                key={img.id} 
                className="break-inside-avoid relative group cursor-pointer overflow-hidden rounded-xl"
                onClick={() => setSelectedImage(img)}
              >
                <img 
                  src={img.imageUrl} 
                  alt={img.caption || "Gallery image"} 
                  className="w-full h-auto object-cover group-hover:scale-105 transition-transform duration-500"
                />
                <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center">
                  <span className="text-white font-medium border border-white px-4 py-2 rounded-full">View</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <Dialog open={!!selectedImage} onOpenChange={(open) => !open && setSelectedImage(null)}>
        <DialogContent className="max-w-4xl bg-transparent border-0 shadow-none p-0">
          {selectedImage && (
            <div className="relative">
              <img 
                src={selectedImage.imageUrl} 
                alt={selectedImage.caption || "Gallery"} 
                className="w-full h-auto max-h-[80vh] object-contain rounded-lg"
              />
              {selectedImage.caption && (
                <div className="absolute bottom-0 w-full p-4 bg-gradient-to-t from-black/80 to-transparent text-white text-center rounded-b-lg">
                  <p className="font-serif text-xl">{selectedImage.caption}</p>
                </div>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
