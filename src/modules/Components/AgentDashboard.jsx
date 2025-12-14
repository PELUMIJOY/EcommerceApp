// modules/Components/Chat/AgentDashboard.jsx
import React, { useState, useEffect } from "react";
import { useSelector, useDispatch } from "react-redux";
import { fetchAllSupportConversations, setCurrentConversation } from "../../../app/chatSlice";
import SupportChat from "./SupportChat";

const AgentDashboard = ({ currentUser }) => {
  const [selectedConversation, setSelectedConversation] = useState(null);
  const [filters, setFilters] = useState({
    status: '',
    priority: '',
    category: '',
    search: ''
  });

  const dispatch = useDispatch();
  const conversations = useSelector(state => state.chat.allConversations);
  const stats = useSelector(state => state.chat.conversationStats);
  const loading = useSelector(state => state.chat.loading);

  useEffect(() => {
    loadConversations();
  }, [filters]);

  const loadConversations = () => {
    const params = {};
    if (filters.status) params.status = filters.status;
    if (filters.priority) params.priority = filters.priority;
    if (filters.category) params.category = filters.category;
    if (filters.search) params.search = filters.search;
    
    dispatch(fetchAllSupportConversations(params));
  };

  const handleSelectConversation = (conversation) => {
    setSelectedConversation(conversation);
    dispatch(setCurrentConversation(conversation));
  };

  const formatTimestamp = (timestamp) => {
    const date = new Date(timestamp);
    const now = new Date();
    const diffInHours = (now - date) / (1000 * 60 * 60);

    if (diffInHours < 1) {
      return "Just now";
    } else if (diffInHours < 24) {
      return `${Math.floor(diffInHours)}h ago`;
    } else {
      return date.toLocaleDateString();
    }
  };

  const getPriorityColor = (priority) => {
    const colors = {
      low: "text-gray-600 bg-gray-100",
      medium: "text-blue-600 bg-blue-100",
      high: "text-orange-600 bg-orange-100",
      urgent: "text-red-600 bg-red-100"
    };
    return colors[priority] || colors.medium;
  };

  const getStatusColor = (status) => {
    const colors = {
      open: "text-blue-600 bg-blue-100",
      in_progress: "text-yellow-600 bg-yellow-100",
      waiting_customer: "text-purple-600 bg-purple-100",
      resolved: "text-green-600 bg-green-100",
      closed: "text-gray-600 bg-gray-100"
    };
    return colors[status] || colors.open;
  };

  if (selectedConversation) {
    return (
      <div className="h-screen bg-gray-50">
        <div className="max-w-4xl mx-auto h-full py-4">
          <div className="bg-white rounded-lg shadow-lg h-full">
            <SupportChat
              conversation={selectedConversation}
              onClose={() => setSelectedConversation(null)}
              currentUser={currentUser}
            />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 py-6">
        {/* Header */}
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-gray-900">Support Dashboard</h1>
          <p className="text-gray-600">Manage customer support conversations</p>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
          {stats.map((stat) => (
            <div key={stat._id} className="bg-white rounded-lg shadow p-4">
              <div className={`text-sm font-medium ${getStatusColor(stat._id)}`}>
                {stat._id.replace('_', ' ').toUpperCase()}
              </div>
              <div className="text-2xl font-bold text-gray-900 mt-2">
                {stat.count}
              </div>
            </div>
          ))}
        </div>

        {/* Filters */}
        <div className="bg-white rounded-lg shadow p-4 mb-6">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <input
              type="text"
              placeholder="Search customer..."
              value={filters.search}
              onChange={(e) => setFilters({...filters, search: e.target.value})}
              className="px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500"
            />
            <select
              value={filters.status}
              onChange={(e) => setFilters({...filters, status: e.target.value})}
              className="px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500"
            >
              <option value="">All Status</option>
              <option value="open">Open</option>
              <option value="in_progress">In Progress</option>
              <option value="waiting_customer">Waiting Customer</option>
              <option value="resolved">Resolved</option>
              <option value="closed">Closed</option>
            </select>
            <select
              value={filters.priority}
              onChange={(e) => setFilters({...filters, priority: e.target.value})}
              className="px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500"
            >
              <option value="">All Priorities</option>
              <option value="low">Low</option>
              <option value="medium">Medium</option>
              <option value="high">High</option>
              <option value="urgent">Urgent</option>
            </select>
            <select
              value={filters.category}
              onChange={(e) => setFilters({...filters, category: e.target.value})}
              className="px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500"
            >
              <option value="">All Categories</option>
              <option value="order_inquiry">Order Inquiry</option>
              <option value="product_question">Product Question</option>
              <option value="payment_issue">Payment Issue</option>
              <option value="delivery">Delivery</option>
              <option value="return_refund">Return/Refund</option>
              <option value="account">Account</option>
              <option value="other">Other</option>
            </select>
          </div>
        </div>

        {/* Conversations List */}
        <div className="bg-white rounded-lg shadow">
          <div className="divide-y">
            {loading && (
              <div className="p-8 text-center">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-500 mx-auto" />
                <p className="mt-4 text-gray-600">Loading conversations...</p>
              </div>
            )}

            {!loading && conversations.length === 0 && (
              <div className="p-8 text-center text-gray-500">
                <svg className="w-16 h-16 mx-auto mb-4 text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                </svg>
                <p className="font-medium">No conversations found</p>
                <p className="text-sm mt-1">Try adjusting your filters</p>
              </div>
            )}

            {conversations.map((conversation) => {
              const hasUnread = conversation.agentUnreadCount > 0;

              return (
                <div
                  key={conversation._id}
                  onClick={() => handleSelectConversation(conversation)}
                  className={`p-4 hover:bg-gray-50 cursor-pointer transition-colors ${
                    hasUnread ? "bg-orange-50" : ""
                  }`}
                >
                  <div className="flex items-start justify-between">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center space-x-2 mb-2">
                        <h3 className={`font-semibold text-gray-900 ${
                          hasUnread ? "font-bold" : ""
                        }`}>
                          {conversation.customerName}
                        </h3>
                        {hasUnread && (
                          <span className="bg-orange-500 text-white text-xs px-2 py-0.5 rounded-full">
                            {conversation.agentUnreadCount} new
                          </span>
                        )}
                      </div>

                      <div className="flex flex-wrap gap-2 mb-2">
                        <span className={`text-xs px-2 py-1 rounded-full font-medium ${getStatusColor(conversation.status)}`}>
                          {conversation.status.replace('_', ' ')}
                        </span>
                        <span className={`text-xs px-2 py-1 rounded-full font-medium ${getPriorityColor(conversation.priority)}`}>
                          {conversation.priority}
                        </span>
                        <span className="text-xs px-2 py-1 rounded-full bg-gray-100 text-gray-700">
                          {conversation.category.replace('_', ' ')}
                        </span>
                      </div>

                      {conversation.relatedProduct && (
                        <p className="text-xs text-gray-600 mb-1">
                          Product: {conversation.relatedProduct.name}
                        </p>
                      )}

                      <p className="text-sm text-gray-600 truncate">
                        {conversation.lastMessage || "No messages yet"}
                      </p>
                    </div>

                    <div className="ml-4 text-right flex-shrink-0">
                      <p className="text-xs text-gray-500">
                        {formatTimestamp(conversation.lastMessageAt)}
                      </p>
                      {conversation.assignedAgent && (
                        <p className="text-xs text-gray-600 mt-1">
                          {conversation.assignedAgent.name}
                        </p>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};

export default AgentDashboard;