import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { MessageSquare, Wand2, Check, Copy, CheckCircle } from "lucide-react";
import { analyzeLinkedinPost, generateComments, logCopyActivity } from "@/lib/api";
import { useToast } from "@/hooks/use-toast";

export function CommentGenerator() {
  const [linkedinUrl, setLinkedinUrl] = useState("");
  const [analyzedPost, setAnalyzedPost] = useState<any>(null);
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const analyzeMutation = useMutation({
    mutationFn: analyzeLinkedinPost,
    onSuccess: (data) => {
      setAnalyzedPost(data);
      // Automatically generate comments after successful analysis
      generateCommentsMutation.mutate(data.id);
      queryClient.invalidateQueries({ queryKey: ["/api/activities"] });
      toast({
        title: "Post Analyzed",
        description: "LinkedIn post content has been successfully analyzed.",
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Analysis Failed",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const { data: comments, isLoading: commentsLoading } = useQuery({
    queryKey: ["/api/posts", analyzedPost?.id, "comments"],
    queryFn: () => fetch(`/api/posts/${analyzedPost?.id}/comments`).then(res => res.json()),
    enabled: !!analyzedPost?.id,
    refetchOnMount: true,
  });

  const generateCommentsMutation = useMutation({
    mutationFn: (postId: string) => generateComments(postId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/posts", analyzedPost?.id, "comments"] });
      queryClient.invalidateQueries({ queryKey: ["/api/activities"] });
    },
  });

  const copyMutation = useMutation({
    mutationFn: (content: string) => {
      navigator.clipboard.writeText(content);
      return logCopyActivity(`Copied AI-generated comment: ${content.substring(0, 50)}...`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/activities"] });
      toast({
        title: "Copied!",
        description: "Comment copied to clipboard",
      });
    },
  });

  const handleAnalyze = () => {
    if (!linkedinUrl.trim()) {
      toast({
        title: "URL Required",
        description: "Please enter a LinkedIn post URL",
        variant: "destructive",
      });
      return;
    }
    analyzeMutation.mutate(linkedinUrl);
  };

  const handleCopyComment = (content: string) => {
    copyMutation.mutate(content);
  };

  // Comments are automatically generated in analyzeMutation.onSuccess

  return (
    <Card id="comments" className="overflow-hidden">
      <CardHeader className="border-b border-gray-200">
        <div className="flex items-center space-x-3">
          <div className="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center">
            <MessageSquare className="h-4 w-4 text-primary" />
          </div>
          <h3 className="text-lg font-semibold text-gray-900">AI Comment Generator</h3>
        </div>
        <p className="text-sm text-gray-600 mt-2">Paste a LinkedIn post URL to generate contextually appropriate comments</p>
      </CardHeader>
      
      <CardContent className="p-6 space-y-4">
        <div>
          <Label htmlFor="linkedinUrl" className="block text-sm font-medium text-gray-700 mb-2">
            LinkedIn Post URL
          </Label>
          <div className="flex space-x-3">
            <Input 
              id="linkedinUrl"
              type="url" 
              placeholder="https://www.linkedin.com/feed/update/urn:li:activity:..."
              value={linkedinUrl}
              onChange={(e) => setLinkedinUrl(e.target.value)}
              className="flex-1"
            />
            <Button 
              onClick={handleAnalyze}
              disabled={analyzeMutation.isPending}
              className="px-6"
            >
              <Wand2 className="h-4 w-4 mr-2" />
              {analyzeMutation.isPending ? "Analyzing..." : "Analyze"}
            </Button>
          </div>
        </div>

        {analyzedPost && (
          <div className="bg-gray-50 rounded-lg p-4 border border-gray-200">
            <div className="flex items-start space-x-3">
              <div className="w-8 h-8 bg-green-100 rounded-full flex items-center justify-center flex-shrink-0">
                <CheckCircle className="h-4 w-4 text-green-600" />
              </div>
              <div className="flex-1">
                <h4 className="font-medium text-gray-900 mb-2">Post Analysis Complete</h4>
                <p className="text-sm text-gray-700 mb-3">
                  <span className="font-medium">Topic:</span> {analyzedPost.topic} |
                  <span className="font-medium ml-2">Sentiment:</span> {analyzedPost.sentiment} |
                  <span className="font-medium ml-2">Tone:</span> {analyzedPost.tone}
                </p>
                {analyzedPost.hashtags && analyzedPost.hashtags.length > 0 && (
                  <div className="flex flex-wrap gap-2">
                    {analyzedPost.hashtags.map((hashtag: string, index: number) => (
                      <Badge key={index} variant="secondary" className="text-xs">
                        {hashtag}
                      </Badge>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {(commentsLoading || generateCommentsMutation.isPending) && (
          <div className="text-center py-8">
            <div className="inline-flex items-center space-x-2 text-gray-600">
              <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-primary"></div>
              <span>Generating AI comments...</span>
            </div>
          </div>
        )}

        {comments && Array.isArray(comments) && comments.length > 0 && (
          <div className="space-y-3">
            <Label className="block text-sm font-medium text-gray-700">Generated Comment Options</Label>
            
            {(comments as any[]).map((comment: any, index: number) => (
              <div 
                key={comment.id} 
                className="border border-gray-200 rounded-lg p-4 hover:border-primary transition-colors cursor-pointer group"
              >
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center space-x-2 mb-2">
                      <Badge 
                        variant={comment.tone === "Professional" ? "default" : 
                                comment.tone === "Engaging" ? "secondary" : "outline"}
                        className="text-xs"
                      >
                        {comment.tone}
                      </Badge>
                      <span className="text-xs text-gray-500">{comment.engagementScore}% engagement score</span>
                    </div>
                    <p className="text-gray-900 text-sm leading-relaxed">
                      {comment.content}
                    </p>
                  </div>
                  <div className="flex items-center space-x-2 ml-4 opacity-0 group-hover:opacity-100 transition-opacity">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleCopyComment(comment.content)}
                      disabled={copyMutation.isPending}
                    >
                      <Copy className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
