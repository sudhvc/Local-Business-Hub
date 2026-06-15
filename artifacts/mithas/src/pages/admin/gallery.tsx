import { useState } from "react";
import { 
  useListGallery, 
  useCreateGalleryItem, 
  useDeleteGalleryItem,
  getListGalleryQueryKey 
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";
import { Plus, Trash2 } from "lucide-react";

const gallerySchema = z.object({
  imageUrl: z.string().url("Must be a valid URL"),
  category: z.string().optional(),
  caption: z.string().optional(),
  sortOrder: z.coerce.number().default(0),
});

export default function AdminGallery() {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const { data: gallery, isLoading } = useListGallery();
  const createItem = useCreateGalleryItem();
  const deleteItem = useDeleteGalleryItem();
  
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const form = useForm<z.infer<typeof gallerySchema>>({
    resolver: zodResolver(gallerySchema),
    defaultValues: { imageUrl: "", category: "", caption: "", sortOrder: 0 },
  });

  const onSubmit = (values: z.infer<typeof gallerySchema>) => {
    createItem.mutate(
      { data: values },
      {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: getListGalleryQueryKey() });
          setIsModalOpen(false);
          form.reset();
          toast({ title: "Image added to gallery" });
        }
      }
    );
  };

  const handleDelete = (id: number) => {
    if (confirm("Are you sure you want to remove this image from the gallery?")) {
      deleteItem.mutate(
        { id },
        {
          onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: getListGalleryQueryKey() });
            toast({ title: "Image removed", variant: "destructive" });
          }
        }
      );
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <h1 className="text-3xl font-serif font-bold text-[#1a110e]">Gallery Management</h1>
        <Button onClick={() => setIsModalOpen(true)} className="bg-[#A60F1B] hover:bg-[#8a0d16] text-white">
          <Plus className="w-4 h-4 mr-2" /> Add Image
        </Button>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {[1,2,3,4].map(i => <div key={i} className="bg-gray-100 rounded-lg aspect-square animate-pulse" />)}
        </div>
      ) : gallery?.length ? (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {gallery.map((item) => (
            <Card key={item.id} className="border-0 shadow-sm overflow-hidden group">
              <div className="aspect-square relative">
                <img src={item.imageUrl} alt={item.caption || "Gallery item"} className="w-full h-full object-cover" />
                <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col justify-between p-4">
                  <div className="text-white text-sm font-medium">
                    {item.category && <span className="bg-[#A60F1B] px-2 py-1 rounded text-xs">{item.category}</span>}
                  </div>
                  <Button 
                    variant="destructive" 
                    size="sm" 
                    onClick={() => handleDelete(item.id)}
                    className="w-full bg-red-600 hover:bg-red-700"
                  >
                    <Trash2 className="w-4 h-4 mr-2" /> Remove
                  </Button>
                </div>
              </div>
              {item.caption && (
                <CardContent className="p-3 bg-white">
                  <p className="text-sm font-medium text-[#1a110e] truncate">{item.caption}</p>
                </CardContent>
              )}
            </Card>
          ))}
        </div>
      ) : (
        <div className="text-center py-16 bg-white rounded-lg shadow-sm">
          <p className="text-gray-500">No images in the gallery yet.</p>
        </div>
      )}

      <Dialog open={isModalOpen} onOpenChange={setIsModalOpen}>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle>Add Gallery Image</DialogTitle>
          </DialogHeader>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 pt-4">
              <FormField control={form.control} name="imageUrl" render={({ field }) => (
                <FormItem><FormLabel>Image URL</FormLabel><FormControl><Input placeholder="https://..." {...field} /></FormControl><FormMessage /></FormItem>
              )} />
              <FormField control={form.control} name="category" render={({ field }) => (
                <FormItem><FormLabel>Category (Optional)</FormLabel><FormControl><Input placeholder="e.g. Festival" {...field} /></FormControl><FormMessage /></FormItem>
              )} />
              <FormField control={form.control} name="caption" render={({ field }) => (
                <FormItem><FormLabel>Caption (Optional)</FormLabel><FormControl><Input placeholder="Image description" {...field} /></FormControl><FormMessage /></FormItem>
              )} />
              <FormField control={form.control} name="sortOrder" render={({ field }) => (
                <FormItem><FormLabel>Sort Order</FormLabel><FormControl><Input type="number" {...field} /></FormControl><FormMessage /></FormItem>
              )} />
              
              <div className="flex justify-end pt-4">
                <Button type="button" variant="outline" className="mr-2" onClick={() => setIsModalOpen(false)}>Cancel</Button>
                <Button type="submit" disabled={createItem.isPending} className="bg-[#A60F1B] hover:bg-[#8a0d16] text-white">
                  Add Image
                </Button>
              </div>
            </form>
          </Form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
