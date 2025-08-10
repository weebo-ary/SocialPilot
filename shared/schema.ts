import { sql } from "drizzle-orm";
import { pgTable, text, varchar, timestamp, jsonb, integer } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
  name: text("name").notNull(),
  title: text("title"),
  profileImage: text("profile_image"),
});

export const linkedinPosts = pgTable("linkedin_posts", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  url: text("url").notNull(),
  content: text("content").notNull(),
  author: text("author"),
  topic: text("topic"),
  sentiment: text("sentiment"),
  tone: text("tone"),
  hashtags: text("hashtags").array(),
  analyzedAt: timestamp("analyzed_at").defaultNow(),
});

export const generatedComments = pgTable("generated_comments", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  postId: varchar("post_id").references(() => linkedinPosts.id),
  content: text("content").notNull(),
  tone: text("tone").notNull(),
  engagementScore: integer("engagement_score"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const generatedPosts = pgTable("generated_posts", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  niche: text("niche").notNull(),
  postType: text("post_type").notNull(),
  tone: text("tone").notNull(),
  length: text("length").notNull(),
  topic: text("topic").notNull(),
  content: text("content").notNull(),
  hashtags: text("hashtags").array(),
  includeEmojis: text("include_emojis").notNull().default("true"),
  includeTrendingHashtags: text("include_trending_hashtags").notNull().default("true"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const trendingHashtags = pgTable("trending_hashtags", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  hashtag: text("hashtag").notNull(),
  category: text("category").notNull(),
  trendScore: integer("trend_score"),
  changePercent: integer("change_percent"),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const activities = pgTable("activities", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  type: text("type").notNull(), // 'comment_generated', 'post_created', 'hashtags_updated', 'content_copied'
  description: text("description").notNull(),
  metadata: jsonb("metadata"),
  createdAt: timestamp("created_at").defaultNow(),
});

// Insert schemas
export const insertLinkedinPostSchema = createInsertSchema(linkedinPosts).pick({
  url: true,
});

export const insertGeneratedPostSchema = createInsertSchema(generatedPosts).pick({
  niche: true,
  postType: true,
  tone: true,
  length: true,
  topic: true,
}).extend({
  includeEmojis: z.union([z.boolean(), z.string()]).transform(val => typeof val === 'boolean' ? val.toString() : val),
  includeTrendingHashtags: z.union([z.boolean(), z.string()]).transform(val => typeof val === 'boolean' ? val.toString() : val),
});

export const insertGeneratedCommentSchema = createInsertSchema(generatedComments).pick({
  postId: true,
});

// Types
export type User = typeof users.$inferSelect;
export type InsertUser = z.infer<typeof insertUserSchema>;
export type LinkedinPost = typeof linkedinPosts.$inferSelect;
export type InsertLinkedinPost = z.infer<typeof insertLinkedinPostSchema>;
export type GeneratedComment = typeof generatedComments.$inferSelect;
export type InsertGeneratedComment = z.infer<typeof insertGeneratedCommentSchema>;
export type GeneratedPost = typeof generatedPosts.$inferSelect;
export type InsertGeneratedPost = z.infer<typeof insertGeneratedPostSchema>;
export type TrendingHashtag = typeof trendingHashtags.$inferSelect;
export type Activity = typeof activities.$inferSelect;

export const insertUserSchema = createInsertSchema(users).pick({
  username: true,
  password: true,
});
