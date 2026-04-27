import { useState, useEffect } from 'react';
import { ThumbsUp, Smile, Heart, Angry } from 'lucide-react';
import { useAuth } from '@/hooks/use-auth';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';
import { REACTION_TYPES, REACTION_EMOJIS } from '../lib/reactions';
import { ReviewReaction } from '@workspace/api-client-react';

interface ReviewReactionsProps {
  reviewId: number;
  reactions: ReviewReaction[];
  userReactions?: number[]; // Array of reaction types the current user has made
}

export function ReviewReactions({ reviewId, reactions, userReactions = [] }: ReviewReactionsProps) {
  const { isAuthenticated } = useAuth();
  const { toast } = useToast();
  const [isLoading, setIsLoading] = useState<number | null>(null);

  // Group reactions by type and count
  const reactionCounts = reactions.reduce((acc, reaction) => {
    acc[reaction.type] = (acc[reaction.type] || 0) + 1;
    return acc;
  }, {} as Record<number, number>);

  const handleReaction = async (reactionType: number) => {
    if (!isAuthenticated) {
      toast({
        title: 'Please login',
        description: 'You need to be logged in to react to reviews',
        variant: 'destructive'
      });
      return;
    }

    setIsLoading(reactionType);
    
    try {
      const response = await fetch(`/api/products/${reviewId}/reviews/${reviewId}/reactions`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ type: reactionType }),
      });

      if (!response.ok) {
        throw new Error('Failed to react');
      }

      const result = await response.json();
      
      // Show feedback based on action
      if (result.action === 'added') {
        toast({
          title: 'Reaction added',
          description: `You reacted with ${REACTION_EMOJIS[reactionType as keyof typeof REACTION_EMOJIS]}`,
        });
      } else {
        toast({
          title: 'Reaction removed',
          description: 'Your reaction has been removed',
        });
      }

      // Refresh the page to show updated reactions
      window.location.reload();
    } catch (error) {
      toast({
        title: 'Failed to react',
        description: 'Please try again',
        variant: 'destructive'
      });
    } finally {
      setIsLoading(null);
    }
  };

  const reactionButtons = [
    { type: REACTION_TYPES.HELPFUL, icon: ThumbsUp, label: 'Helpful', emoji: REACTION_EMOJIS[REACTION_TYPES.HELPFUL as keyof typeof REACTION_EMOJIS] },
    { type: REACTION_TYPES.FUNNY, icon: Smile, label: 'Funny', emoji: REACTION_EMOJIS[REACTION_TYPES.FUNNY as keyof typeof REACTION_EMOJIS] },
    { type: REACTION_TYPES.LOVE, icon: Heart, label: 'Love', emoji: REACTION_EMOJIS[REACTION_TYPES.LOVE as keyof typeof REACTION_EMOJIS] },
    { type: REACTION_TYPES.ANGRY, icon: Angry, label: 'Angry', emoji: REACTION_EMOJIS[REACTION_TYPES.ANGRY as keyof typeof REACTION_EMOJIS] },
  ];

  return (
    <div className="flex items-center gap-2 mt-3">
      {reactionButtons.map(({ type, icon: Icon, label, emoji }) => {
        const count = reactionCounts[type] || 0;
        const hasReacted = userReactions.includes(type);
        const isCurrentLoading = isLoading === type;

        return (
          <button
            key={type}
            onClick={() => handleReaction(type)}
            disabled={isCurrentLoading}
            className={cn(
              "flex items-center gap-1 px-3 py-1.5 rounded-full text-sm transition-all duration-200",
              "border border-border/50 hover:bg-secondary/80",
              hasReacted 
                ? "bg-primary/10 border-primary/30 text-primary" 
                : "bg-background hover:bg-secondary/50"
              ,
              isCurrentLoading && "opacity-50 cursor-not-allowed"
            )}
            title={label}
          >
            <Icon className="h-3.5 w-3.5" />
            <span className="font-medium">{count}</span>
          </button>
        );
      })}
    </div>
  );
}
