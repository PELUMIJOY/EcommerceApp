// modules/Components/Chat/SupportChatButton.jsx
import React, { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { getOrCreateSupportConversation } from "../../../app/chatSlice";
import SupportChat from "./SupportChat";

const SupportChatButton = ({ currentUser, productId = null, orderId = null, category = "other" }) => {
  const [showChat, setShowChat] = useState(false);
  const [loading, setLoading] = useState(false);
  const dispatch = useDispatch();
  
  const conversation = useSelector(state => state.chat.currentConversation);
  const unreadCount = useSelector(state => state.chat.unreadCount);

  const handleOpenSupport = async () => {
    if (!currentUser) {
      alert("Please login to contact support");
      return;
    }

    setLoading(true);
    try {
      await dispatch(
        getOrCreateSupportConversation({
          category,
          relatedProductId: productId,
          relatedOrderId: orderId
        })
      ).unwrap();

      setShowChat(true);
    } catch (error) {
      console.error("Failed to open support chat:", error);
      alert("Failed to open support chat. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  // If chat is already open
  if (showChat && conversation) {
    return (
      <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
        <div className="bg-white rounded-lg shadow-xl w-full max-w-2xl h-[600px]">
          <SupportChat
            conversation={conversation}
            onClose={() => setShowChat(false)}
            currentUser={currentUser}
          />
        </div>
      </div>
    );
  }

  return (
    <button
      onClick={handleOpenSupport}
      disabled={loading}
      className="fixed bottom-6 right-6 bg-orange-500 text-white p-4 rounded-full shadow-lg hover:bg-orange-600 transition-all hover:scale-110 disabled:opacity-50 disabled:cursor-not-allowed z-40"
      title="Contact Support"
    >
      {loading ? (
        <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-white" />
      ) : (
        <>
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
          </svg>
          {unreadCount > 0 && (
            <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center font-bold">
              {unreadCount}
            </span>
          )}
        </>
      )}
    </button>
  );
};

export default SupportChatButton;