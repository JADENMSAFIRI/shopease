import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Star, Send } from 'lucide-react';
import { useCreateReview } from '@workspace/api-client-react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { useToast } from '@/hooks/use-toast';
import { useAuth } from '@/hooks/use-auth';
import { cn } from '@/lib/utils';

const reviewSchema = z.object({
  rating: z.number().min(1, 'Please select a rating').max(5, 'Rating must be between 1 and 5'),
  comment: z.string().min(10, 'Review must be at least 10 characters').max(1000, 'Review must be less than 1000 characters'),
});

interface ReviewFormProps {
  productId: number;
  onSuccess?: () => void;
}

export function ReviewForm({ productId, onSuccess }: ReviewFormProps) {
  const { isAuthenticated } = useAuth();
  const { toast } = useToast();
  const [isSubmitting, setIsSubmitting] = useState(false);

  const form = useForm<z.infer<typeof reviewSchema>>({
    resolver: zodResolver(reviewSchema),
    defaultValues: {
      rating: 5,
      comment: '',
    },
  });

  const { mutate: createReview } = useCreateReview({
    mutation: {
      onSuccess: () => {
        toast({ title: 'Review submitted successfully!' });
        form.reset();
        onSuccess?.();
        setIsSubmitting(false);
      },
      onError: (error: any) => {
        toast({ 
          title: 'Failed to submit review', 
          description: error.response?.data?.message || 'Please try again',
          variant: 'destructive' 
        });
        setIsSubmitting(false);
      },
    },
  });

  const onSubmit = (data: z.infer<typeof reviewSchema>) => {
    if (!isAuthenticated) {
      toast({ 
        title: 'Please login', 
        description: 'You need to be logged in to write a review',
        variant: 'destructive' 
      });
      return;
    }

    setIsSubmitting(true);
    createReview({ 
      productId, 
      data 
    });
  };

  const [hoveredRating, setHoveredRating] = useState(0);
  const rating = form.watch('rating');

  return (
    <div className="bg-secondary/20 rounded-2xl p-6 border border-border/50">
      <h3 className="font-semibold text-lg mb-4">Write a Review</h3>
      
      {!isAuthenticated && (
        <div className="mb-4 p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
          <p className="text-sm text-yellow-800">
            Please <a href="/login" className="underline font-medium">login</a> to write a review
          </p>
        </div>
      )}

      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
          <FormField
            control={form.control}
            name="rating"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Rating</FormLabel>
                <div className="flex gap-1">
                  {Array.from({ length: 5 }).map((_, i) => {
                    const starValue = i + 1;
                    return (
                      <button
                        key={i}
                        type="button"
                        className="transition-colors"
                        onClick={() => field.onChange(starValue)}
                        onMouseEnter={() => setHoveredRating(starValue)}
                        onMouseLeave={() => setHoveredRating(0)}
                      >
                        <Star 
                          className={cn(
                            "h-6 w-6 transition-colors",
                            starValue <= (hoveredRating || rating) 
                              ? "fill-yellow-400 text-yellow-400" 
                              : "text-gray-300"
                          )} 
                        />
                      </button>
                    );
                  })}
                </div>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="comment"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Review</FormLabel>
                <FormControl>
                  <Textarea
                    placeholder="Share your experience with this product..."
                    className="min-h-[120px] resize-none"
                    {...field}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <Button 
            disabled={isSubmitting || !isAuthenticated}
            className="w-full rounded-full"
          >
            {isSubmitting ? (
              'Submitting...'
            ) : (
              <>
                <Send className="mr-2 h-4 w-4" />
                Submit Review
              </>
            )}
          </Button>
        </form>
      </Form>
    </div>
  );
}
