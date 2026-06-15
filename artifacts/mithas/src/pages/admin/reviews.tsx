import { useState } from "react";
import { 
  useListReviews, 
  useUpdateReview, 
  useDeleteReview,
  getListReviewsQueryKey 
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { useToast } from "@/hooks/use-toast";
import { format } from "date-fns";
import { Star, Trash2 } from "lucide-react";

export default function AdminReviews() {
  const { data: reviews, isLoading } = useListReviews();
  const updateReview = useUpdateReview();
  const deleteReview = useDeleteReview();
  
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const handleApprovalToggle = (id: number, approved: boolean) => {
    updateReview.mutate(
      { id, data: { approved } },
      {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: getListReviewsQueryKey() });
          toast({ title: `Review ${approved ? 'approved' : 'hidden'}` });
        }
      }
    );
  };

  const handleDelete = (id: number) => {
    if (confirm("Are you sure you want to delete this review?")) {
      deleteReview.mutate(
        { id },
        {
          onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: getListReviewsQueryKey() });
            toast({ title: "Review deleted", variant: "destructive" });
          }
        }
      );
    }
  };

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-serif font-bold text-[#1a110e]">Reviews Management</h1>

      <Card className="border-0 shadow-sm">
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-gray-50 text-gray-500 text-sm border-b border-gray-100">
                  <th className="px-6 py-4 font-medium">Customer</th>
                  <th className="px-6 py-4 font-medium">Rating</th>
                  <th className="px-6 py-4 font-medium">Message</th>
                  <th className="px-6 py-4 font-medium">Date</th>
                  <th className="px-6 py-4 font-medium">Approved (Visible)</th>
                  <th className="px-6 py-4 font-medium text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {isLoading ? (
                  <tr><td colSpan={6} className="px-6 py-8 text-center text-gray-500">Loading...</td></tr>
                ) : reviews?.length ? (
                  reviews.map((review) => (
                    <tr key={review.id} className="hover:bg-gray-50/50">
                      <td className="px-6 py-4 font-medium text-[#1a110e]">{review.reviewerName}</td>
                      <td className="px-6 py-4">
                        <div className="flex text-[#E8B923]">
                          {[...Array(5)].map((_, i) => (
                            <Star key={i} className={`w-4 h-4 ${i < review.rating ? "fill-current" : "opacity-30"}`} />
                          ))}
                        </div>
                      </td>
                      <td className="px-6 py-4 text-gray-600 max-w-xs truncate" title={review.message}>
                        {review.message}
                      </td>
                      <td className="px-6 py-4 text-gray-500 text-sm">
                        {format(new Date(review.createdAt), "MMM d, yyyy")}
                      </td>
                      <td className="px-6 py-4">
                        <Switch 
                          checked={review.approved}
                          onCheckedChange={(checked) => handleApprovalToggle(review.id, checked)}
                        />
                      </td>
                      <td className="px-6 py-4 text-right">
                        <Button 
                          variant="outline" 
                          size="sm" 
                          className="text-red-600 hover:bg-red-50 hover:text-red-700" 
                          onClick={() => handleDelete(review.id)}
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr><td colSpan={6} className="px-6 py-8 text-center text-gray-500">No reviews found</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
