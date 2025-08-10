import { useState } from "react";
import { useForm } from "react-hook-form";
import { useMutation, useQueryClient, useQuery } from "@tanstack/react-query";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Edit, Wand2, Copy, Calendar, Heart, MessageCircle, Share2 } from "lucide-react";
import { generatePost, logCopyActivity, getTrendingHashtags } from "@/lib/api";
import { useToast } from "@/hooks/use-toast";

const postFormSchema = z.object({
  niche: z.string().min(1, "Please select a niche"),
  postType: z.string().min(1, "Please select a post type"),
  tone: z.string().min(1, "Please select a tone"),
  length: z.string().min(1, "Please select post length"),
  topic: z.string().min(10, "Please provide more details about your topic"),
  includeEmojis: z.boolean().default(true),
  includeTrendingHashtags: z.boolean().default(true),
});

type PostFormData = z.infer<typeof postFormSchema>;

export function PostCreator() {
  const [generatedPost, setGeneratedPost] = useState<any>(null);
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const { data: trendingHashtags } = useQuery({
    queryKey: ["/api/hashtags/trending"],
  });

  const form = useForm<PostFormData>({
    resolver: zodResolver(postFormSchema),
    defaultValues: {
      niche: "",
      postType: "",
      tone: "Professional",
      length: "Medium (150-250 words)",
      topic: "",
      includeEmojis: true,
      includeTrendingHashtags: true,
    },
  });

  const generateMutation = useMutation({
    mutationFn: generatePost,
    onSuccess: (data) => {
      setGeneratedPost(data);
      queryClient.invalidateQueries({ queryKey: ["/api/activities"] });
      toast({
        title: "Post Generated",
        description: "Your LinkedIn post has been generated successfully!",
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Generation Failed",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const copyMutation = useMutation({
    mutationFn: (content: string) => {
      navigator.clipboard.writeText(content);
      return logCopyActivity(`Copied AI-generated post: ${content.substring(0, 50)}...`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/activities"] });
      toast({
        title: "Copied!",
        description: "Post content copied to clipboard",
      });
    },
  });

  const onSubmit = (data: PostFormData) => {
    generateMutation.mutate({
      ...data,
      includeEmojis: data.includeEmojis ? "true" : "false",
      includeTrendingHashtags: data.includeTrendingHashtags ? "true" : "false",
    });
  };

  const handleCopyPost = () => {
    if (generatedPost) {
      const fullContent = `${generatedPost.content}\n\n${generatedPost.hashtags.join(' ')}`;
      copyMutation.mutate(fullContent);
    }
  };

  return (
    <Card id="creator" className="overflow-hidden">
      <CardHeader className="border-b border-gray-200">
        <div className="flex items-center space-x-3">
          <div className="w-8 h-8 bg-green-100 rounded-lg flex items-center justify-center">
            <Edit className="h-4 w-4 text-green-600" />
          </div>
          <h3 className="text-lg font-semibold text-gray-900">AI Post Creator</h3>
        </div>
        <p className="text-sm text-gray-600 mt-2">Generate engaging LinkedIn posts tailored to your niche and audience</p>
      </CardHeader>
      
      <CardContent className="p-6">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Input Form */}
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="niche">Niche/Industry</Label>
                <Select onValueChange={(value) => form.setValue("niche", value)}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select your niche" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Digital Marketing">Digital Marketing</SelectItem>
                    <SelectItem value="Technology & AI">Technology & AI</SelectItem>
                    <SelectItem value="Business Strategy">Business Strategy</SelectItem>
                    <SelectItem value="Entrepreneurship">Entrepreneurship</SelectItem>
                    <SelectItem value="Leadership & Management">Leadership & Management</SelectItem>
                    <SelectItem value="Data Science">Data Science</SelectItem>
                    <SelectItem value="Product Management">Product Management</SelectItem>
                    <SelectItem value="Sales & Business Development">Sales & Business Development</SelectItem>
                    <SelectItem value="HR & Talent">HR & Talent</SelectItem>
                    <SelectItem value="Finance & Investment">Finance & Investment</SelectItem>
                  </SelectContent>
                </Select>
                {form.formState.errors.niche && (
                  <p className="text-sm text-red-600 mt-1">{form.formState.errors.niche.message}</p>
                )}
              </div>
              
              <div>
                <Label htmlFor="postType">Post Type</Label>
                <Select onValueChange={(value) => form.setValue("postType", value)}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select post type" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Industry Insight">Industry Insight</SelectItem>
                    <SelectItem value="Personal Story">Personal Story</SelectItem>
                    <SelectItem value="Tips & Advice">Tips & Advice</SelectItem>
                    <SelectItem value="Market Analysis">Market Analysis</SelectItem>
                    <SelectItem value="Company Update">Company Update</SelectItem>
                    <SelectItem value="Question/Poll">Question/Poll</SelectItem>
                    <SelectItem value="Inspiration">Inspiration</SelectItem>
                  </SelectContent>
                </Select>
                {form.formState.errors.postType && (
                  <p className="text-sm text-red-600 mt-1">{form.formState.errors.postType.message}</p>
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="tone">Tone</Label>
                <Select defaultValue="Professional" onValueChange={(value) => form.setValue("tone", value)}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Professional">Professional</SelectItem>
                    <SelectItem value="Conversational">Conversational</SelectItem>
                    <SelectItem value="Inspirational">Inspirational</SelectItem>
                    <SelectItem value="Educational">Educational</SelectItem>
                    <SelectItem value="Thought-provoking">Thought-provoking</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              
              <div>
                <Label htmlFor="length">Post Length</Label>
                <Select defaultValue="Medium (150-250 words)" onValueChange={(value) => {
                  form.setValue("length", value);
                  // Clear previous generated post when length changes
                  setGeneratedPost(null);
                }}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Short (50-150 words)">Short (50-150 words)</SelectItem>
                    <SelectItem value="Medium (150-250 words)">Medium (150-250 words)</SelectItem>
                    <SelectItem value="Long (250-400 words)">Long (250-400 words)</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div>
              <Label htmlFor="topic">Topic/Key Message</Label>
              <Textarea 
                {...form.register("topic")}
                rows={3} 
                placeholder="Brief description of what you want to discuss or share..."
                className="resize-none"
              />
              {form.formState.errors.topic && (
                <p className="text-sm text-red-600 mt-1">{form.formState.errors.topic.message}</p>
              )}
            </div>

            <div className="flex items-center space-x-4">
              <div className="flex items-center space-x-2">
                <Checkbox 
                  id="includeEmojis"
                  checked={form.watch("includeEmojis")}
                  onCheckedChange={(checked) => form.setValue("includeEmojis", !!checked)}
                />
                <Label htmlFor="includeEmojis" className="text-sm">Include emojis</Label>
              </div>
              <div className="flex items-center space-x-2">
                <Checkbox 
                  id="includeTrendingHashtags"
                  checked={form.watch("includeTrendingHashtags")}
                  onCheckedChange={(checked) => form.setValue("includeTrendingHashtags", !!checked)}
                />
                <Label htmlFor="includeTrendingHashtags" className="text-sm">Add trending hashtags</Label>
              </div>
            </div>

            <Button 
              type="submit"
              className="w-full bg-accent hover:bg-red-600"
              disabled={generateMutation.isPending}
            >
              <Wand2 className="h-4 w-4 mr-2" />
              {generateMutation.isPending ? "Generating..." : "Generate Post"}
            </Button>
          </form>

          {/* Preview Panel */}
          <div className="space-y-4">
            {!generatedPost ? (
              <div className="bg-gray-50 rounded-lg p-4 border-2 border-dashed border-gray-200 min-h-64 flex items-center justify-center">
                <div className="text-center text-gray-500">
                  <Edit className="h-12 w-12 mx-auto mb-4 text-gray-400" />
                  <p className="text-sm">Generated post will appear here</p>
                </div>
              </div>
            ) : (
              <div className="bg-white border border-gray-200 rounded-lg p-6 shadow-sm">
                <div className="flex items-start space-x-3 mb-4">
                  <img 
                    src="https://pixabay.com/get/ge170de7b22212f9505111b5bc1c7ff74c2075fb2638af84ce68f50e9af4308f321596937c566c1270cf7176b4c04afccafdcf29b86ac9a97d3a5874a0aec13a2_1280.jpg" 
                    alt="Profile picture" 
                    className="w-10 h-10 rounded-full object-cover" 
                  />
                  <div className="flex-1">
                    <h4 className="font-semibold text-gray-900">Sarah Johnson</h4>
                    <p className="text-sm text-gray-500">Digital Marketing Strategist • 2nd</p>
                  </div>
                </div>
                
                <div className="prose prose-sm max-w-none">
                  <p className="text-gray-900 leading-relaxed whitespace-pre-wrap">
                    {generatedPost.content}
                  </p>
                  
                  {generatedPost.hashtags && generatedPost.hashtags.length > 0 && (
                    <div className="mt-4 pt-4 border-t border-gray-100">
                      <div className="flex flex-wrap gap-2">
                        {generatedPost.hashtags.map((hashtag: string, index: number) => (
                          <Badge key={index} variant="outline" className="text-primary">
                            {hashtag}
                          </Badge>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
                
                <div className="flex items-center justify-between mt-6 pt-4 border-t border-gray-100">
                  <div className="flex items-center space-x-6 text-sm text-gray-500">
                    <button className="flex items-center space-x-1 hover:text-primary transition-colors">
                      <Heart className="h-4 w-4" />
                      <span>Like</span>
                    </button>
                    <button className="flex items-center space-x-1 hover:text-primary transition-colors">
                      <MessageCircle className="h-4 w-4" />
                      <span>Comment</span>
                    </button>
                    <button className="flex items-center space-x-1 hover:text-primary transition-colors">
                      <Share2 className="h-4 w-4" />
                      <span>Share</span>
                    </button>
                  </div>
                  <div className="flex space-x-2">
                    <Button 
                      variant="outline"
                      size="sm"
                      onClick={handleCopyPost}
                      disabled={copyMutation.isPending}
                    >
                      <Copy className="h-4 w-4 mr-1" />
                      Copy
                    </Button>
                    <Button size="sm">
                      <Calendar className="h-4 w-4 mr-1" />
                      Schedule
                    </Button>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
