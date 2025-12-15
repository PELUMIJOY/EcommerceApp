"use client";
import { useSelector } from "react-redux";
import Recommended from "../recommended/recommended";
import Recommendedforu from "../recommended/recommendedforu";
import Middle from "./middle";
import Rightside from "./rightside";

export default function Header() {
   const currentUser = useSelector(state => state.auth.user);
  const unreadCount = useSelector(state => state.chat.unreadCount);

  return (
    <div className="w-full">
      <div className="flex w-full pt-2 md:space-x-3">
        {/* Middle */}
        <div className="flex-1">
          <Middle />
        </div>

        {/* Right side */}
        <div className="w-80 hidden lg:block">
          <Rightside />
        </div>
      </div>

      <Recommended />
      <Recommendedforu />
       {currentUser && currentUser.role !== 'admin' && (
        <button className="relative">
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M18.364 5.636l-3.536 3.536m0 5.656l3.536 3.536M9.172 9.172L5.636 5.636m3.536 9.192l-3.536 3.536M21 12a9 9 0 11-18 0 9 9 0 0118 0zm-5 0a4 4 0 11-8 0 4 4 0 018 0z" />
          </svg>
          {unreadCount > 0 && (
            <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">
              {unreadCount}
            </span>
          )}
        </button>
      )}
      
      {/* For Admins/Support Agents */}
      {currentUser && currentUser.role === 'admin' && (
        <Link to="/support-dashboard" className="relative">
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
          </svg>
          <span className="text-xs">Support</span>
        </Link>
      )}
    </div>
  );
}
