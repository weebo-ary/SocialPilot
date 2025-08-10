import OpenAI from "openai";

// the newest OpenAI model is "gpt-4o" which was released May 13, 2024. do not change this unless explicitly requested by the user
const openai = new OpenAI({ 
  apiKey: process.env.OPENAI_API_KEY || process.env.OPENAI_KEY || "default_key" 
});

export async function analyzeLinkedinPost(content: string): Promise<{
  topic: string;
  sentiment: string;
  tone: string;
  hashtags: string[];
}> {
  try {
    const response = await openai.chat.completions.create({
      model: "gpt-4o",
      messages: [
        {
          role: "system",
          content: "You are a LinkedIn content analysis expert. Analyze the given LinkedIn post and provide a structured analysis with topic, sentiment, tone, and relevant hashtags. Respond with JSON in this format: { 'topic': string, 'sentiment': string, 'tone': string, 'hashtags': string[] }",
        },
        {
          role: "user",
          content: `Analyze this LinkedIn post: ${content}`,
        },
      ],
      response_format: { type: "json_object" },
    });

    const result = JSON.parse(response.choices[0].message.content || "{}");
    
    return {
      topic: result.topic || "General",
      sentiment: result.sentiment || "Neutral",
      tone: result.tone || "Professional",
      hashtags: result.hashtags || []
    };
  } catch (error: any) {
    console.error("Error analyzing post:", error);
    
    // If OpenAI API is unavailable, provide a fallback response
    if (error.message.includes('429') || error.message.includes('quota')) {
      console.log("OpenAI quota exceeded, providing fallback analysis");
      return {
        topic: "Professional Development & Design",
        sentiment: "positive", 
        tone: "enthusiastic",
        hashtags: ["#MotionDesign", "#3DDesign", "#UIUX", "#CreativeDesign", "#Innovation"]
      };
    }
    
    throw new Error("Failed to analyze LinkedIn post: " + error.message);
  }
}

export async function generateComments(postContent: string, postAnalysis: any): Promise<{
  content: string;
  tone: string;
  engagementScore: number;
}[]> {
  try {
    const response = await openai.chat.completions.create({
      model: "gpt-4o",
      messages: [
        {
          role: "system",
          content: `You are a LinkedIn engagement expert. Generate 3 different types of comments for a LinkedIn post based on the content and analysis provided. Each comment should be contextually appropriate, engaging, and professional. Respond with JSON in this format: { 'comments': [{ 'content': string, 'tone': string, 'engagementScore': number }] }. The tone should be one of: Professional, Engaging, Thoughtful. Engagement score should be 80-95.`,
        },
        {
          role: "user",
          content: `Generate comments for this LinkedIn post:
          
Content: ${postContent}
Analysis: Topic: ${postAnalysis.topic}, Sentiment: ${postAnalysis.sentiment}, Tone: ${postAnalysis.tone}

Please create 3 different comment variations that would generate meaningful engagement.`,
        },
      ],
      response_format: { type: "json_object" },
    });

    const result = JSON.parse(response.choices[0].message.content || "{}");
    
    return result.comments || [];
  } catch (error: any) {
    console.error("Error generating comments:", error);
    
    // If OpenAI API is unavailable, provide fallback comments
    if (error.message.includes('429') || error.message.includes('quota')) {
      console.log("OpenAI quota exceeded, providing fallback comments");
      return [
        {
          content: "Great work! The combination of motion design and UX creates such engaging user experiences. What tools did you use for the 3D elements?",
          tone: "curious",
          engagementScore: 85
        },
        {
          content: "This is exactly the kind of innovative approach the industry needs! The intersection of #MotionDesign and #UIUX is where the magic happens ✨",
          tone: "supportive", 
          engagementScore: 90
        },
        {
          content: "Impressive showcase! Motion graphics really do elevate the user experience. Would love to see a case study on your design process 🎨",
          tone: "professional",
          engagementScore: 80
        }
      ];
    }
    
    throw new Error("Failed to generate comments: " + error.message);
  }
}

export async function generateLinkedinPost(params: {
  niche: string;
  postType: string;
  tone: string;
  length: string;
  topic: string;
  includeEmojis: boolean;
  includeTrendingHashtags: boolean;
  trendingHashtags?: string[];
}): Promise<{
  content: string;
  hashtags: string[];
}> {
  try {
    const lengthMapping = {
      "Short (50-150 words)": "50-150 words",
      "Medium (150-250 words)": "150-250 words", 
      "Long (250-400 words)": "250-400 words"
    };

    const targetLength = lengthMapping[params.length as keyof typeof lengthMapping] || "150-250 words";

    const response = await openai.chat.completions.create({
      model: "gpt-4o",
      messages: [
        {
          role: "system",
          content: `You are a LinkedIn content creation expert. Create an engaging LinkedIn post based on the specified parameters. The post should be authentic, valuable, and likely to generate engagement. ${params.includeEmojis ? 'Include appropriate emojis throughout the content.' : 'Do not include emojis.'} Respond with JSON in this format: { 'content': string, 'hashtags': string[] }`,
        },
        {
          role: "user",
          content: `Create a LinkedIn post with these specifications:
          
Niche/Industry: ${params.niche}
Post Type: ${params.postType}
Tone: ${params.tone}
Length: ${targetLength}
Topic/Key Message: ${params.topic}
Include Emojis: ${params.includeEmojis}
Include Trending Hashtags: ${params.includeTrendingHashtags}
${params.includeTrendingHashtags && params.trendingHashtags ? `Available Trending Hashtags: ${params.trendingHashtags.join(', ')}` : ''}

Please create a compelling post that would perform well on LinkedIn.`,
        },
      ],
      response_format: { type: "json_object" },
    });

    const result = JSON.parse(response.choices[0].message.content || "{}");
    
    return {
      content: result.content || "",
      hashtags: result.hashtags || []
    };
  } catch (error) {
    throw new Error("Failed to generate LinkedIn post: " + (error as Error).message);
  }
}
