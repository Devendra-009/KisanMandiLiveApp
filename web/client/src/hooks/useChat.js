import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  getConversations,
  getConversation,
  sendMessage,
  searchChatUsers,
  markConversationAsRead,
} from "@/services/chat/chat.service";

export function useConversations() {
  return useQuery({
    queryKey: ["chat", "conversations"],
    queryFn: getConversations,
    refetchInterval: 10_000,
    staleTime: 2_000,
    refetchOnWindowFocus: true,
  });
}

export function useSearchChatUsers(query) {
  return useQuery({
    queryKey: ["chat", "users", query.trim()],
    queryFn: () => searchChatUsers(query),
    enabled: Boolean(query?.trim()),
    staleTime: 10_000,
  });
}

export function useConversation(userId) {
  return useQuery({
    queryKey: ["chat", "conversation", userId],
    queryFn: () => getConversation(userId),
    enabled: Boolean(userId),
    staleTime: 0,
    refetchInterval: 10_000,
    refetchOnWindowFocus: false,
  });
}

export function useSendMessage() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: sendMessage,
    onSuccess: (response, variables) => {
      queryClient.setQueryData(
        ["chat", "conversation", variables.receiver],
        (oldData) => {
          const message = response?.data;
          if (!message) return oldData;
          const messages = oldData?.data || [];
          if (messages.some((item) => String(item._id) === String(message._id))) {
            return oldData;
          }
          return { ...(oldData || { success: true }), data: [...messages, message] };
        }
      );
      queryClient.invalidateQueries({ queryKey: ["chat", "conversations"] });
    },
  });
}

export function useMarkConversationRead() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: markConversationAsRead,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["chat", "conversations"] });
      queryClient.invalidateQueries({ queryKey: ["chat", "unread-count"] });
    },
  });
}
