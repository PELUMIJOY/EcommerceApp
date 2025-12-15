import { createSlice } from "@reduxjs/toolkit";
import { fetchAgentUnreadCount, fetchAllSupportConversations, fetchConversationMessages, fetchCustomerConversations, fetchUnreadCount, getOrCreateSupportConversation, rateConversation } from "../api";

const initialState = {
  // Customer view
  customerConversations: [],
  currentConversation: null,
  
  // Agent view
  allConversations: [],
  conversationStats: [],
  
  // Messages
  messages: {},
  
  // Counts
  unreadCount: 0,
  agentUnreadCount: 0,
  
  // UI state
  typingUsers: {},
  onlineAgents: [],
  loading: false,
  error: null
};

const chatSlice = createSlice({
  name: "chat",
  initialState,
  reducers: {
    setCurrentConversation: (state, action) => {
      state.currentConversation = action.payload;
    },
    addMessage: (state, action) => {
      const { conversationId, message } = action.payload;
      if (!state.messages[conversationId]) {
        state.messages[conversationId] = [];
      }
      state.messages[conversationId].push(message);
      
      // Update conversation's last message in both lists
      const updateConversation = (conv) => {
        if (conv._id === conversationId) {
          conv.lastMessage = message.content;
          conv.lastMessageAt = message.createdAt;
          conv.lastMessageFrom = message.senderType;
        }
      };
      
      state.customerConversations.forEach(updateConversation);
      state.allConversations.forEach(updateConversation);
    },
    updateTypingStatus: (state, action) => {
      const { conversationId, userId, isTyping, userRole } = action.payload;
      if (isTyping) {
        state.typingUsers[conversationId] = { userId, userRole };
      } else {
        delete state.typingUsers[conversationId];
      }
    },
    setOnlineAgents: (state, action) => {
      state.onlineAgents = action.payload;
    },
    addOnlineAgent: (state, action) => {
      if (!state.onlineAgents.includes(action.payload)) {
        state.onlineAgents.push(action.payload);
      }
    },
    removeOnlineAgent: (state, action) => {
      state.onlineAgents = state.onlineAgents.filter(id => id !== action.payload);
    },
    markConversationAsRead: (state, action) => {
      const conversationId = action.payload;
      
      // Update in customer conversations
      const customerConv = state.customerConversations.find(c => c._id === conversationId);
      if (customerConv) {
        customerConv.customerUnreadCount = 0;
      }
      
      // Update in all conversations (for agents)
      const allConv = state.allConversations.find(c => c._id === conversationId);
      if (allConv) {
        allConv.agentUnreadCount = 0;
      }
    },
    incrementUnreadCount: (state, action) => {
      state.unreadCount += 1;
    },
    decrementUnreadCount: (state, action) => {
      const count = action.payload || 1;
      state.unreadCount = Math.max(0, state.unreadCount - count);
    },
    updateConversationStatus: (state, action) => {
      const { conversationId, status } = action.payload;
      
      const updateStatus = (conv) => {
        if (conv._id === conversationId) {
          conv.status = status;
        }
      };
      
      state.customerConversations.forEach(updateStatus);
      state.allConversations.forEach(updateStatus);
      
      if (state.currentConversation?._id === conversationId) {
        state.currentConversation.status = status;
      }
    },
    agentAssignedToConversation: (state, action) => {
      const { conversationId, agentId, agentName } = action.payload;
      
      const updateAgent = (conv) => {
        if (conv._id === conversationId) {
          conv.assignedAgent = { _id: agentId, name: agentName };
          conv.status = 'in_progress';
        }
      };
      
      state.customerConversations.forEach(updateAgent);
      state.allConversations.forEach(updateAgent);
      
      if (state.currentConversation?._id === conversationId) {
        state.currentConversation.assignedAgent = { _id: agentId, name: agentName };
        state.currentConversation.status = 'in_progress';
      }
    },
    resetChat: (state) => {
      return initialState;
    }
  },
  extraReducers: (builder) => {
    builder
      // Get or create support conversation
      .addCase(getOrCreateSupportConversation.pending, (state) => {
        state.loading = true;
      })
      .addCase(getOrCreateSupportConversation.fulfilled, (state, action) => {
        state.loading = false;
        state.currentConversation = action.payload;
        
        // Add to customer conversations if not exists
        const exists = state.customerConversations.some(
          c => c._id === action.payload._id
        );
        if (!exists) {
          state.customerConversations.unshift(action.payload);
        }
      })
      .addCase(getOrCreateSupportConversation.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      
      // Fetch customer conversations
      .addCase(fetchCustomerConversations.fulfilled, (state, action) => {
        state.customerConversations = action.payload.conversations;
      })
      
      // Fetch all support conversations (for agents)
      .addCase(fetchAllSupportConversations.fulfilled, (state, action) => {
        state.allConversations = action.payload.conversations;
        state.conversationStats = action.payload.stats;
      })
      
      // Fetch messages
      .addCase(fetchConversationMessages.pending, (state) => {
        state.loading = true;
      })
      .addCase(fetchConversationMessages.fulfilled, (state, action) => {
        state.loading = false;
        const { conversationId, messages } = action.payload;
        state.messages[conversationId] = messages;
      })
      .addCase(fetchConversationMessages.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      
      // Fetch unread count
      .addCase(fetchUnreadCount.fulfilled, (state, action) => {
        state.unreadCount = action.payload;
      })
      
      // Fetch agent unread count
      .addCase(fetchAgentUnreadCount.fulfilled, (state, action) => {
        state.agentUnreadCount = action.payload.unreadCount;
      })
      
      // Rate conversation
      .addCase(rateConversation.fulfilled, (state, action) => {
        const ratedConv = action.payload;
        const index = state.customerConversations.findIndex(
          c => c._id === ratedConv._id
        );
        if (index !== -1) {
          state.customerConversations[index] = ratedConv;
        }
      });
  }
});

export const {
  setCurrentConversation,
  addMessage,
  updateTypingStatus,
  setOnlineAgents,
  addOnlineAgent,
  removeOnlineAgent,
  markConversationAsRead,
  incrementUnreadCount,
  decrementUnreadCount,
  updateConversationStatus,
  agentAssignedToConversation,
  resetChat
} = chatSlice.actions;

export default chatSlice.reducer;
