import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { z } from "zod";
import { insertLinkedinPostSchema, insertGeneratedPostSchema } from "@shared/schema";
import { analyzeLinkedinPost, generateComments, generateLinkedinPost } from "./services/openai";
import { scrapeLinkedinPost } from "./services/scraper";
import { fetchTrendingHashtags } from "./services/hashtags";

export async function registerRoutes(app: Express): Promise<Server> {
  
  // Analyze LinkedIn post
  app.post("/api/posts/analyze", async (req, res) => {
    try {
      const { url } = insertLinkedinPostSchema.parse(req.body);
      
      // Check if post already analyzed
      let existingPost = await storage.getLinkedinPostByUrl(url);
      
      if (!existingPost) {
        // Scrape post content
        const { content, author } = await scrapeLinkedinPost(url);
        
        try {
          // Analyze with AI
          const analysis = await analyzeLinkedinPost(content);
          
          // Store analyzed post
          existingPost = await storage.createLinkedinPost({
            url,
            content,
            author,
            topic: analysis.topic,
            sentiment: analysis.sentiment,
            tone: analysis.tone,
            hashtags: analysis.hashtags
          });

          // Log activity
          await storage.createActivity({
            type: "post_analyzed",
            description: `Analyzed LinkedIn post about ${analysis.topic}`,
            metadata: { postId: existingPost.id, url }
          });
        } catch (aiError: any) {
          // If AI analysis fails, still create the post with basic info
          console.log("AI analysis failed, creating post with basic info");
          existingPost = await storage.createLinkedinPost({
            url,
            content,
            author,
            topic: "General",
            sentiment: "neutral",
            tone: "professional",
            hashtags: []
          });

          await storage.createActivity({
            type: "post_analyzed",
            description: `Analyzed LinkedIn post (fallback mode)`,
            metadata: { postId: existingPost.id, url }
          });
        }
      }
      
      res.json(existingPost);
    } catch (error) {
      console.error("Error analyzing post:", error);
      res.status(500).json({ message: "Failed to analyze LinkedIn post: " + (error as Error).message });
    }
  });

  // Get existing comments for a post
  app.get("/api/posts/:postId/comments", async (req, res) => {
    try {
      const { postId } = req.params;
      
      const post = await storage.getLinkedinPost(postId);
      if (!post) {
        return res.status(404).json({ message: "Post not found" });
      }

      const existingComments = await storage.getGeneratedCommentsByPostId(postId);
      res.json(existingComments);
    } catch (error) {
      console.error("Error fetching comments:", error);
      res.status(500).json({ message: "Failed to fetch comments: " + (error as Error).message });
    }
  });

  // Generate comments for a post
  app.post("/api/posts/:postId/comments", async (req, res) => {
    try {
      const { postId } = req.params;
      
      const post = await storage.getLinkedinPost(postId);
      if (!post) {
        return res.status(404).json({ message: "Post not found" });
      }

      // Check if comments already generated
      let existingComments = await storage.getGeneratedCommentsByPostId(postId);
      
      if (existingComments.length === 0) {
        // Generate new comments
        const comments = await generateComments(post.content, {
          topic: post.topic,
          sentiment: post.sentiment,
          tone: post.tone
        });

        // Store generated comments
        const savedComments = [];
        for (const comment of comments) {
          const savedComment = await storage.createGeneratedComment({
            postId,
            content: comment.content,
            tone: comment.tone,
            engagementScore: comment.engagementScore
          });
          savedComments.push(savedComment);
        }

        existingComments = savedComments;

        // Log activity
        await storage.createActivity({
          type: "comments_generated",
          description: `Generated ${comments.length} comments for LinkedIn post`,
          metadata: { postId, commentCount: comments.length }
        });
      }
      
      res.json(existingComments);
    } catch (error) {
      console.error("Error generating comments:", error);
      res.status(500).json({ message: "Failed to generate comments: " + (error as Error).message });
    }
  });

  // Generate LinkedIn post
  app.post("/api/posts/generate", async (req, res) => {
    try {
      const postData = insertGeneratedPostSchema.parse(req.body);
      
      // Get trending hashtags if requested
      let trendingHashtags: string[] = [];
      if (postData.includeTrendingHashtags === "true") {
        const hashtags = await storage.getTrendingHashtags();
        trendingHashtags = hashtags.map(h => h.hashtag);
      }

      // Generate post with AI
      const generated = await generateLinkedinPost({
        niche: postData.niche,
        postType: postData.postType,
        tone: postData.tone,
        length: postData.length,
        topic: postData.topic,
        includeEmojis: postData.includeEmojis === "true",
        includeTrendingHashtags: postData.includeTrendingHashtags === "true",
        trendingHashtags
      });

      // Store generated post
      const savedPost = await storage.createGeneratedPost({
        ...postData,
        content: generated.content,
        hashtags: generated.hashtags
      });

      // Log activity
      await storage.createActivity({
        type: "post_generated",
        description: `Generated LinkedIn post for ${postData.niche} niche`,
        metadata: { postId: savedPost.id, niche: postData.niche }
      });
      
      res.json(savedPost);
    } catch (error) {
      console.error("Error generating post:", error);
      res.status(500).json({ message: "Failed to generate post: " + (error as Error).message });
    }
  });

  // Get trending hashtags
  app.get("/api/hashtags/trending", async (req, res) => {
    try {
      const hashtags = await storage.getTrendingHashtags();
      res.json(hashtags);
    } catch (error) {
      console.error("Error fetching hashtags:", error);
      res.status(500).json({ message: "Failed to fetch trending hashtags: " + (error as Error).message });
    }
  });

  // Update trending hashtags
  app.post("/api/hashtags/refresh", async (req, res) => {
    try {
      const newHashtags = await fetchTrendingHashtags();
      await storage.updateTrendingHashtags(newHashtags);

      // Log activity
      await storage.createActivity({
        type: "hashtags_updated",
        description: `Updated trending hashtags`,
        metadata: { hashtagCount: newHashtags.length }
      });
      
      const updatedHashtags = await storage.getTrendingHashtags();
      res.json(updatedHashtags);
    } catch (error) {
      console.error("Error updating hashtags:", error);
      res.status(500).json({ message: "Failed to update trending hashtags: " + (error as Error).message });
    }
  });

  // Get recent activities
  app.get("/api/activities", async (req, res) => {
    try {
      const limit = parseInt(req.query.limit as string) || 10;
      const activities = await storage.getRecentActivities(limit);
      res.json(activities);
    } catch (error) {
      console.error("Error fetching activities:", error);
      res.status(500).json({ message: "Failed to fetch activities: " + (error as Error).message });
    }
  });

  // Log copy activity
  app.post("/api/activities/copy", async (req, res) => {
    try {
      const { type, description, metadata } = req.body;
      
      const activity = await storage.createActivity({
        type: "content_copied",
        description: description || "Copied generated content to clipboard",
        metadata
      });
      
      res.json(activity);
    } catch (error) {
      console.error("Error logging copy activity:", error);
      res.status(500).json({ message: "Failed to log copy activity: " + (error as Error).message });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
