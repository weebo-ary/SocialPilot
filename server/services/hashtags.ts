export async function fetchTrendingHashtags(): Promise<{
  hashtag: string;
  category: string;
  trendScore: number;
  changePercent: number;
}[]> {
  try {
    // In a real implementation, this would fetch from social media APIs
    // For now, we'll generate realistic trending hashtags with variations
    
    const categories = {
      Technology: [
        { hashtag: "#ArtificialIntelligence", baseScore: 95 },
        { hashtag: "#MachineLearning", baseScore: 88 },
        { hashtag: "#CloudComputing", baseScore: 76 },
        { hashtag: "#Cybersecurity", baseScore: 83 },
        { hashtag: "#DataScience", baseScore: 79 },
        { hashtag: "#IoT", baseScore: 71 },
        { hashtag: "#Blockchain", baseScore: 68 },
      ],
      Business: [
        { hashtag: "#Leadership", baseScore: 92 },
        { hashtag: "#Entrepreneurship", baseScore: 85 },
        { hashtag: "#Innovation", baseScore: 78 },
        { hashtag: "#Productivity", baseScore: 74 },
        { hashtag: "#RemoteWork", baseScore: 81 },
        { hashtag: "#Sustainability", baseScore: 73 },
        { hashtag: "#Growth", baseScore: 77 },
      ],
      Marketing: [
        { hashtag: "#DigitalMarketing", baseScore: 98 },
        { hashtag: "#ContentMarketing", baseScore: 82 },
        { hashtag: "#SocialMedia", baseScore: 74 },
        { hashtag: "#SEO", baseScore: 69 },
        { hashtag: "#EmailMarketing", baseScore: 65 },
        { hashtag: "#InfluencerMarketing", baseScore: 71 },
        { hashtag: "#MarketingAutomation", baseScore: 67 },
      ]
    };

    const trendingHashtags: {
      hashtag: string;
      category: string;
      trendScore: number;
      changePercent: number;
    }[] = [];

    Object.entries(categories).forEach(([category, hashtags]) => {
      hashtags.forEach(({ hashtag, baseScore }) => {
        // Add some randomness to simulate real trending changes
        const variance = Math.floor(Math.random() * 20) - 10; // -10 to +10
        const changePercent = Math.floor(Math.random() * 30) - 15; // -15% to +15%
        
        trendingHashtags.push({
          hashtag,
          category,
          trendScore: Math.max(0, Math.min(100, baseScore + variance)),
          changePercent
        });
      });
    });

    // Sort by trend score descending
    return trendingHashtags.sort((a, b) => b.trendScore - a.trendScore);
    
  } catch (error) {
    throw new Error("Failed to fetch trending hashtags: " + (error as Error).message);
  }
}
