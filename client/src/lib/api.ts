import { apiRequest } from "./queryClient";

export async function analyzeLinkedinPost(url: string) {
  const response = await apiRequest("POST", "/api/posts/analyze", { url });
  return response.json();
}

export async function generateComments(postId: string) {
  const response = await apiRequest("POST", `/api/posts/${postId}/comments`);
  return response.json();
}

export async function getGeneratedComments(postId: string) {
  const response = await apiRequest("GET", `/api/posts/${postId}/comments`);
  return response.json();
}

export async function generatePost(postData: any) {
  const response = await apiRequest("POST", "/api/posts/generate", postData);
  return response.json();
}

export async function getTrendingHashtags() {
  const response = await apiRequest("GET", "/api/hashtags/trending");
  return response.json();
}

export async function refreshTrendingHashtags() {
  const response = await apiRequest("POST", "/api/hashtags/refresh");
  return response.json();
}

export async function getRecentActivities(limit?: number) {
  const url = `/api/activities${limit ? `?limit=${limit}` : ''}`;
  const response = await apiRequest("GET", url);
  return response.json();
}

export async function logCopyActivity(description: string, metadata?: any) {
  const response = await apiRequest("POST", "/api/activities/copy", {
    description,
    metadata
  });
  return response.json();
}
