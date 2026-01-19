
import React from 'react';
import { useLocation, Link } from 'react-router-dom';
import { Home as HomeIcon, Target, BarChart3 } from 'lucide-react';

const BottomNav: React.FC = () => {
  const location = useLocation();
  const activeClass = "text-red-500 font-bold";
  const inactiveClass = "text-zinc-600";

  const tabs = [
    { path: '/', label: 'Home', icon: HomeIcon },
    { path: '/goals', label: 'Goals', icon: Target },
    { path: '/report', label: 'Report', icon: BarChart3 },
  ];

  return (
    <nav className="fixed bottom-0 left-0 right-0 bg-zinc-950 border-t border-zinc-800 h-20 flex items-center justify-around px-4 pb-2 z-50">
      {tabs.map((tab) => {
        const Icon = tab.icon;
        const isActive = location.pathname === tab.path;
        return (
          <Link 
            key={tab.path} 
            to={tab.path} 
            className="flex flex-col items-center justify-center space-y-1 w-full"
          >
            <Icon 
              size={24} 
              className={isActive ? activeClass : inactiveClass} 
              strokeWidth={isActive ? 2.5 : 2}
            />
            <span className={`text-[10px] uppercase tracking-wider ${isActive ? activeClass : inactiveClass}`}>
              {tab.label}
            </span>
          </Link>
        );
      })}
    </nav>
  );
};

export default BottomNav;
