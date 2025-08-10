import { Link, useLocation } from "wouter";
import { Gauge, MessageSquare, Edit, Hash, TrendingUp } from "lucide-react";
import { cn } from "@/lib/utils";

export function Sidebar() {
  const [location] = useLocation();

  const navigation = [
    { name: "Dashboard", href: "/", icon: Gauge, current: location === "/" },
    { name: "Smart Comments", href: "#comments", icon: MessageSquare },
    { name: "Post Creator", href: "#creator", icon: Edit },
    { name: "Trending Tags", href: "#hashtags", icon: Hash },
    { name: "Analytics", href: "#analytics", icon: TrendingUp },
  ];

  const handleSectionNavigation = (href: string) => {
    if (href.startsWith("#")) {
      const element = document.getElementById(href.substring(1));
      if (element) {
        element.scrollIntoView({ behavior: "smooth" });
      }
    }
  };

  return (
    <div className="w-64 bg-white shadow-lg border-r border-gray-200 flex-shrink-0">
      <div className="p-6">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 bg-linkedin rounded-lg flex items-center justify-center">
            <svg className="w-5 h-5 text-white" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M16.338 16.338H13.67V12.16c0-.995-.017-2.277-1.387-2.277-1.39 0-1.601 1.086-1.601 2.207v4.248H8.014v-8.59h2.559v1.174h.037c.356-.675 1.227-1.387 2.526-1.387 2.703 0 3.203 1.778 3.203 4.092v4.711zM5.005 6.575a1.548 1.548 0 11-.003-3.096 1.548 1.548 0 01.003 3.096zm-1.337 9.763H6.34v-8.59H3.667v8.59zM17.668 1H2.328C1.595 1 1 1.581 1 2.298v15.403C1 18.418 1.595 19 2.328 19h15.34c.734 0 1.332-.582 1.332-1.299V2.298C19 1.581 18.402 1 17.668 1z" clipRule="evenodd" />
            </svg>
          </div>
          <h1 className="text-xl font-bold text-gray-900">LinkedIn Pro</h1>
        </div>
      </div>
      
      <nav className="px-4 pb-6">
        <div className="space-y-2">
          {navigation.map((item) => {
            const Icon = item.icon;
            
            if (item.href.startsWith("#")) {
              return (
                <button
                  key={item.name}
                  onClick={() => handleSectionNavigation(item.href)}
                  className={cn(
                    "flex items-center space-x-3 px-4 py-3 text-sm font-medium rounded-lg w-full text-left transition-colors",
                    item.current
                      ? "text-primary bg-blue-50"
                      : "text-gray-700 hover:bg-gray-50"
                  )}
                >
                  <Icon className="h-4 w-4" />
                  <span>{item.name}</span>
                </button>
              );
            }

            return (
              <Link key={item.name} href={item.href}>
                <div
                  className={cn(
                    "flex items-center space-x-3 px-4 py-3 text-sm font-medium rounded-lg transition-colors cursor-pointer",
                    item.current
                      ? "text-primary bg-blue-50"
                      : "text-gray-700 hover:bg-gray-50"
                  )}
                >
                  <Icon className="h-4 w-4" />
                  <span>{item.name}</span>
                </div>
              </Link>
            );
          })}
        </div>
        
        <div className="mt-8 pt-8 border-t border-gray-200">
          <div className="px-4">
            <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Quick Stats</h3>
            <div className="mt-3 space-y-3">
              <div className="flex justify-between text-sm">
                <span className="text-gray-600">Posts Today</span>
                <span className="font-medium text-gray-900">12</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-600">Comments Generated</span>
                <span className="font-medium text-gray-900">47</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-600">Engagement Rate</span>
                <span className="font-medium text-green-600">8.4%</span>
              </div>
            </div>
          </div>
        </div>
      </nav>
    </div>
  );
}
