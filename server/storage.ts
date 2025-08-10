import { type User, type InsertUser, type LinkedinPost, type InsertLinkedinPost, type GeneratedComment, type GeneratedPost, type InsertGeneratedPost, type TrendingHashtag, type Activity } from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  
  createLinkedinPost(post: InsertLinkedinPost & { content: string; author?: string; topic?: string; sentiment?: string; tone?: string; hashtags?: string[] }): Promise<LinkedinPost>;
  getLinkedinPost(id: string): Promise<LinkedinPost | undefined>;
  getLinkedinPostByUrl(url: string): Promise<LinkedinPost | undefined>;
  
  createGeneratedComment(comment: { postId: string; content: string; tone: string; engagementScore: number }): Promise<GeneratedComment>;
  getGeneratedCommentsByPostId(postId: string): Promise<GeneratedComment[]>;
  
  createGeneratedPost(post: InsertGeneratedPost & { content: string; hashtags: string[] }): Promise<GeneratedPost>;
  getGeneratedPosts(): Promise<GeneratedPost[]>;
  
  getTrendingHashtags(): Promise<TrendingHashtag[]>;
  updateTrendingHashtags(hashtags: { hashtag: string; category: string; trendScore: number; changePercent: number }[]): Promise<void>;
  
  createActivity(activity: { type: string; description: string; metadata?: any }): Promise<Activity>;
  getRecentActivities(limit?: number): Promise<Activity[]>;
}

export class MemStorage implements IStorage {
  private users: Map<string, User>;
  private linkedinPosts: Map<string, LinkedinPost>;
  private generatedComments: Map<string, GeneratedComment>;
  private generatedPosts: Map<string, GeneratedPost>;
  private trendingHashtags: Map<string, TrendingHashtag>;
  private activities: Map<string, Activity>;

  constructor() {
    this.users = new Map();
    this.linkedinPosts = new Map();
    this.generatedComments = new Map();
    this.generatedPosts = new Map();
    this.trendingHashtags = new Map();
    this.activities = new Map();

    // Initialize with default user
    const defaultUser: User = {
      id: "default-user",
      username: "sarah.johnson",
      password: "password123",
      name: "Sarah Johnson",
      title: "Digital Marketing Strategist",
      profileImage: "https://pixabay.com/get/ge170de7b22212f9505111b5bc1c7ff74c2075fb2638af84ce68f50e9af4308f321596937c566c1270cf7176b4c04afccafdcf29b86ac9a97d3a5874a0aec13a2_1280.jpg"
    };
    this.users.set(defaultUser.id, defaultUser);

    // Initialize with some trending hashtags
    this.initializeTrendingHashtags();
  }

  private initializeTrendingHashtags() {
    const initialHashtags = [
      { hashtag: "#ArtificialIntelligence", category: "Technology", trendScore: 95, changePercent: 15 },
      { hashtag: "#MachineLearning", category: "Technology", trendScore: 88, changePercent: 8 },
      { hashtag: "#CloudComputing", category: "Technology", trendScore: 76, changePercent: -3 },
      { hashtag: "#Leadership", category: "Business", trendScore: 92, changePercent: 12 },
      { hashtag: "#Entrepreneurship", category: "Business", trendScore: 85, changePercent: 9 },
      { hashtag: "#Innovation", category: "Business", trendScore: 78, changePercent: 0 },
      { hashtag: "#DigitalMarketing", category: "Marketing", trendScore: 98, changePercent: 18 },
      { hashtag: "#ContentMarketing", category: "Marketing", trendScore: 82, changePercent: 6 },
      { hashtag: "#SocialMedia", category: "Marketing", trendScore: 74, changePercent: -2 },
    ];

    initialHashtags.forEach(hashtag => {
      const id = randomUUID();
      this.trendingHashtags.set(id, {
        id,
        ...hashtag,
        updatedAt: new Date()
      });
    });
  }

  async getUser(id: string): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(user => user.username === username);
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = randomUUID();
    const user: User = { ...insertUser, id, name: insertUser.username, title: null, profileImage: null };
    this.users.set(id, user);
    return user;
  }

  async createLinkedinPost(post: InsertLinkedinPost & { content: string; author?: string; topic?: string; sentiment?: string; tone?: string; hashtags?: string[] }): Promise<LinkedinPost> {
    const id = randomUUID();
    const linkedinPost: LinkedinPost = {
      id,
      url: post.url,
      content: post.content,
      author: post.author || null,
      topic: post.topic || null,
      sentiment: post.sentiment || null,
      tone: post.tone || null,
      hashtags: post.hashtags || [],
      analyzedAt: new Date()
    };
    this.linkedinPosts.set(id, linkedinPost);
    return linkedinPost;
  }

  async getLinkedinPost(id: string): Promise<LinkedinPost | undefined> {
    return this.linkedinPosts.get(id);
  }

  async getLinkedinPostByUrl(url: string): Promise<LinkedinPost | undefined> {
    return Array.from(this.linkedinPosts.values()).find(post => post.url === url);
  }

  async createGeneratedComment(comment: { postId: string; content: string; tone: string; engagementScore: number }): Promise<GeneratedComment> {
    const id = randomUUID();
    const generatedComment: GeneratedComment = {
      id,
      postId: comment.postId,
      content: comment.content,
      tone: comment.tone,
      engagementScore: comment.engagementScore,
      createdAt: new Date()
    };
    this.generatedComments.set(id, generatedComment);
    return generatedComment;
  }

  async getGeneratedCommentsByPostId(postId: string): Promise<GeneratedComment[]> {
    return Array.from(this.generatedComments.values()).filter(comment => comment.postId === postId);
  }

  async createGeneratedPost(post: InsertGeneratedPost & { content: string; hashtags: string[] }): Promise<GeneratedPost> {
    const id = randomUUID();
    const generatedPost: GeneratedPost = {
      id,
      niche: post.niche,
      postType: post.postType,
      tone: post.tone,
      length: post.length,
      topic: post.topic,
      content: post.content,
      hashtags: post.hashtags,
      includeEmojis: post.includeEmojis || "false",
      includeTrendingHashtags: post.includeTrendingHashtags || "false",
      createdAt: new Date()
    };
    this.generatedPosts.set(id, generatedPost);
    return generatedPost;
  }

  async getGeneratedPosts(): Promise<GeneratedPost[]> {
    return Array.from(this.generatedPosts.values()).sort((a, b) => 
      new Date(b.createdAt!).getTime() - new Date(a.createdAt!).getTime()
    );
  }

  async getTrendingHashtags(): Promise<TrendingHashtag[]> {
    return Array.from(this.trendingHashtags.values()).sort((a, b) => 
      b.trendScore! - a.trendScore!
    );
  }

  async updateTrendingHashtags(hashtags: { hashtag: string; category: string; trendScore: number; changePercent: number }[]): Promise<void> {
    this.trendingHashtags.clear();
    hashtags.forEach(hashtag => {
      const id = randomUUID();
      this.trendingHashtags.set(id, {
        id,
        ...hashtag,
        updatedAt: new Date()
      });
    });
  }

  async createActivity(activity: { type: string; description: string; metadata?: any }): Promise<Activity> {
    const id = randomUUID();
    const newActivity: Activity = {
      id,
      type: activity.type,
      description: activity.description,
      metadata: activity.metadata || null,
      createdAt: new Date()
    };
    this.activities.set(id, newActivity);
    return newActivity;
  }

  async getRecentActivities(limit: number = 10): Promise<Activity[]> {
    return Array.from(this.activities.values())
      .sort((a, b) => new Date(b.createdAt!).getTime() - new Date(a.createdAt!).getTime())
      .slice(0, limit);
  }
}

export const storage = new MemStorage();
