import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Hash, Clock, RefreshCw, Copy, TrendingUp, TrendingDown, Minus } from "lucide-react";
import { getTrendingHashtags, refreshTrendingHashtags, logCopyActivity } from "@/lib/api";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";

export function TrendingHashtags() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const { data: hashtags, isLoading } = useQuery({
    queryKey: ["/api/hashtags/trending"],
  });

  const refreshMutation = useMutation({
    mutationFn: refreshTrendingHashtags,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/hashtags/trending"] });
      queryClient.invalidateQueries({ queryKey: ["/api/activities"] });
      toast({
        title: "Hashtags Updated",
        description: "Trending hashtags have been refreshed with latest data.",
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Update Failed",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const copyMutation = useMutation({
    mutationFn: (hashtag: string) => {
      navigator.clipboard.writeText(hashtag);
      return logCopyActivity(`Copied trending hashtag: ${hashtag}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/activities"] });
      toast({
        title: "Copied!",
        description: "Hashtag copied to clipboard",
      });
    },
  });

  const handleCopyHashtag = (hashtag: string) => {
    copyMutation.mutate(hashtag);
  };

  const categorizedHashtags = Array.isArray(hashtags) ? hashtags.reduce((acc: any, hashtag: any) => {
    if (!acc[hashtag.category]) {
      acc[hashtag.category] = [];
    }
    acc[hashtag.category].push(hashtag);
    return acc;
  }, {}) : {};

  const getTrendIcon = (changePercent: number) => {
    if (changePercent > 0) return <TrendingUp className="h-3 w-3 text-green-500" />;
    if (changePercent < 0) return <TrendingDown className="h-3 w-3 text-red-500" />;
    return <Minus className="h-3 w-3 text-gray-500" />;
  };

  const getTrendColor = (changePercent: number) => {
    if (changePercent > 0) return "text-green-600";
    if (changePercent < 0) return "text-red-600";
    return "text-gray-600";
  };

  if (isLoading) {
    return (
      <Card id="hashtags" className="overflow-hidden">
        <CardHeader className="border-b border-gray-200">
          <div className="flex items-center space-x-3">
            <div className="w-8 h-8 bg-purple-100 rounded-lg flex items-center justify-center">
              <Hash className="h-4 w-4 text-purple-600" />
            </div>
            <h3 className="text-lg font-semibold text-gray-900">Trending Hashtags</h3>
          </div>
        </CardHeader>
        <CardContent className="p-6">
          <div className="text-center py-8">
            <div className="inline-flex items-center space-x-2 text-gray-600">
              <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-primary"></div>
              <span>Loading trending hashtags...</span>
            </div>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card id="hashtags" className="overflow-hidden">
      <CardHeader className="border-b border-gray-200">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="w-8 h-8 bg-purple-100 rounded-lg flex items-center justify-center">
              <Hash className="h-4 w-4 text-purple-600" />
            </div>
            <h3 className="text-lg font-semibold text-gray-900">Trending Hashtags</h3>
          </div>
          <div className="flex items-center space-x-4">
            <div className="flex items-center text-sm text-gray-500">
              <Clock className="h-4 w-4 mr-1" />
              <span>Updated 2 hours ago</span>
            </div>
            <Button
              variant="outline"
              size="sm"
              onClick={() => refreshMutation.mutate()}
              disabled={refreshMutation.isPending}
            >
              <RefreshCw className={cn("h-4 w-4 mr-1", refreshMutation.isPending && "animate-spin")} />
              Refresh
            </Button>
          </div>
        </div>
        <p className="text-sm text-gray-600 mt-2">Real-time trending hashtags for maximum reach and engagement</p>
      </CardHeader>
      
      <CardContent className="p-6">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {Object.entries(categorizedHashtags).map(([category, tags]) => (
            <div key={category} className="space-y-3">
              <h4 className="font-semibold text-gray-900 text-sm uppercase tracking-wider">{category}</h4>
              <div className="space-y-2">
                {(tags as any[]).map((hashtag) => (
                  <div 
                    key={hashtag.id}
                    className="flex items-center justify-between p-2 hover:bg-gray-50 rounded-lg cursor-pointer group transition-colors"
                  >
                    <div className="flex items-center space-x-2">
                      <span className="text-primary font-medium text-sm">{hashtag.hashtag}</span>
                      <div className="flex items-center">
                        {getTrendIcon(hashtag.changePercent)}
                        <span className={cn("text-xs font-medium ml-1", getTrendColor(hashtag.changePercent))}>
                          {hashtag.changePercent > 0 ? '+' : ''}{hashtag.changePercent}%
                        </span>
                      </div>
                    </div>
                    <Button
                      variant="ghost"
                      size="sm"
                      className="opacity-0 group-hover:opacity-100 transition-opacity"
                      onClick={() => handleCopyHashtag(hashtag.hashtag)}
                      disabled={copyMutation.isPending}
                    >
                      <Copy className="h-3 w-3" />
                    </Button>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
