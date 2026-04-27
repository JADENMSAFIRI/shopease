import { Star } from 'lucide-react';
import { Review } from '@workspace/api-client-react';
import { ReviewReactions } from './ReviewReactions';
import { format } from 'date-fns';
import { cn } from '@/lib/utils';

interface ReviewCardProps {
  review: Review;
  userReactions?: number[];
}

export function ReviewCard({ review, userReactions = [] }: ReviewCardProps) {
  return (
    <div className="border-b border-border/50 pb-8 last:border-0">
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-2">
          {Array.from({ length: 5 }).map((_, i) => (
            <Star 
              key={i} 
              className={cn(
                "h-4 w-4 transition-colors",
                i < review.rating 
                  ? "fill-yellow-400 text-yellow-400" 
                  : "text-gray-300"
              )} 
            />
          ))}
          <span className="text-sm font-semibold ml-2">{review.rating}.0</span>
        </div>
        <span className="text-xs text-muted-foreground">
          {format(new Date(review.createdAt), "MMMM d, yyyy")}
        </span>
      </div>
      
      <p className="text-sm font-semibold mb-1">{review.user?.name}</p>
      <p className="text-foreground/80 mb-3 leading-relaxed">{review.comment}</p>
      
      <ReviewReactions 
        reviewId={review.id}
        reactions={review.reactions || []}
        userReactions={userReactions}
      />
    </div>
  );
}
