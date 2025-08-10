import { Sidebar } from "@/components/sidebar";
import { CommentGenerator } from "@/components/comment-generator";
import { PostCreator } from "@/components/post-creator";
import { TrendingHashtags } from "@/components/trending-hashtags";
import { RecentActivity } from "@/components/recent-activity";
import { Bell } from "lucide-react";

export default function Dashboard() {
  return (
    <div className="flex h-screen bg-gray-50">
      <Sidebar />
      
      {/* Main Content */}
      <div className="flex-1 overflow-y-auto">
        {/* Header */}
        <div className="bg-white border-b border-gray-200 px-6 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-2xl font-bold text-gray-900">Dashboard</h2>
              <p className="text-sm text-gray-600 mt-1">Automate your LinkedIn presence with AI-powered tools</p>
            </div>
            <div className="flex items-center space-x-4">
              <button className="relative p-2 text-gray-400 hover:text-gray-500 focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 rounded-lg">
                <Bell className="h-5 w-5" />
                <span className="absolute top-0 right-0 block h-2 w-2 rounded-full bg-red-400 ring-2 ring-white"></span>
              </button>
              <div className="flex items-center space-x-3">
                <div className="text-right">
                  <p className="text-sm font-medium text-gray-900">Sarah Johnson</p>
                  <p className="text-xs text-gray-500">Pro Plan</p>
                </div>
                <img 
                  src="https://pixabay.com/get/ge170de7b22212f9505111b5bc1c7ff74c2075fb2638af84ce68f50e9af4308f321596937c566c1270cf7176b4c04afccafdcf29b86ac9a97d3a5874a0aec13a2_1280.jpg" 
                  alt="Profile picture" 
                  className="w-10 h-10 rounded-full ring-2 ring-white object-cover" 
                />
              </div>
            </div>
          </div>
        </div>

        <div className="p-6 space-y-6">
          <CommentGenerator />
          <PostCreator />
          <TrendingHashtags />
          <RecentActivity />
        </div>
      </div>
    </div>
  );
}
