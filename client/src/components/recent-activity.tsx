import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { History, MessageSquare, Edit, Hash, Copy } from "lucide-react";
import { getRecentActivities } from "@/lib/api";
import { formatDistanceToNow } from "date-fns";

export function RecentActivity() {
  const { data: activities, isLoading } = useQuery({
    queryKey: ["/api/activities"],
    refetchInterval: 30000, // Refresh every 30 seconds
  });

  const getActivityIcon = (type: string) => {
    switch (type) {
      case "comments_generated":
        return <MessageSquare className="h-4 w-4 text-blue-600" />;
      case "post_generated":
        return <Edit className="h-4 w-4 text-green-600" />;
      case "hashtags_updated":
        return <Hash className="h-4 w-4 text-purple-600" />;
      case "content_copied":
        return <Copy className="h-4 w-4 text-orange-600" />;
      default:
        return <History className="h-4 w-4 text-gray-600" />;
    }
  };

  const getActivityBgColor = (type: string) => {
    switch (type) {
      case "comments_generated":
        return "bg-blue-100";
      case "post_generated":
        return "bg-green-100";
      case "hashtags_updated":
        return "bg-purple-100";
      case "content_copied":
        return "bg-orange-100";
      default:
        return "bg-gray-100";
    }
  };

  if (isLoading) {
    return (
      <Card className="overflow-hidden">
        <CardHeader className="border-b border-gray-200">
          <div className="flex items-center space-x-3">
            <div className="w-8 h-8 bg-indigo-100 rounded-lg flex items-center justify-center">
              <History className="h-4 w-4 text-indigo-600" />
            </div>
            <h3 className="text-lg font-semibold text-gray-900">Recent Activity</h3>
          </div>
        </CardHeader>
        <CardContent className="p-6">
          <div className="text-center py-8">
            <div className="inline-flex items-center space-x-2 text-gray-600">
              <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-primary"></div>
              <span>Loading activities...</span>
            </div>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="overflow-hidden">
      <CardHeader className="border-b border-gray-200">
        <div className="flex items-center space-x-3">
          <div className="w-8 h-8 bg-indigo-100 rounded-lg flex items-center justify-center">
            <History className="h-4 w-4 text-indigo-600" />
          </div>
          <h3 className="text-lg font-semibold text-gray-900">Recent Activity</h3>
        </div>
      </CardHeader>
      
      <CardContent className="p-6">
        {!activities || !Array.isArray(activities) || activities.length === 0 ? (
          <div className="text-center py-8 text-gray-500">
            <History className="h-12 w-12 mx-auto mb-4 text-gray-400" />
            <p className="text-sm">No recent activity</p>
          </div>
        ) : (
          <div className="space-y-4">
            {(activities as any[]).map((activity: any) => (
              <div 
                key={activity.id}
                className="flex items-start space-x-3 p-4 hover:bg-gray-50 rounded-lg transition-colors"
              >
                <div className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 ${getActivityBgColor(activity.type)}`}>
                  {getActivityIcon(activity.type)}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between">
                    <p className="text-sm text-gray-900">
                      {activity.description}
                    </p>
                    <span className="text-xs text-gray-500 flex-shrink-0">
                      {formatDistanceToNow(new Date(activity.createdAt), { addSuffix: true })}
                    </span>
                  </div>
                  {activity.metadata && (
                    <p className="text-xs text-gray-600 mt-1">
                      {activity.type === "comments_generated" && `${activity.metadata.commentCount} comments • Engagement focused`}
                      {activity.type === "post_generated" && `${activity.metadata.niche} • Professional tone`}
                      {activity.type === "hashtags_updated" && `${activity.metadata.hashtagCount} trending tags discovered`}
                      {activity.type === "content_copied" && "Ready for posting"}
                    </p>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
