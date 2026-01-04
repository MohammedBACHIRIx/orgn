import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "@shared/routes";
import { useToast } from "@/hooks/use-toast";

export function useChatHistory() {
  return useQuery({
    queryKey: [api.chat.history.path],
    queryFn: async () => {
      const res = await fetch(api.chat.history.path, { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch chat history");
      return api.chat.history.responses[200].parse(await res.json());
    },
  });
}

export function useSendMessage() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async (message: string) => {
      const res = await fetch(api.chat.send.path, {
        method: api.chat.send.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message }),
        credentials: "include",
      });
      
      if (!res.ok) throw new Error("Failed to send message");
      return api.chat.send.responses[200].parse(await res.json());
    },
    // Optimistic update could be added here for immediate UI feedback
    onMutate: async (newMessage) => {
      await queryClient.cancelQueries({ queryKey: [api.chat.history.path] });
      const previousMessages = queryClient.getQueryData([api.chat.history.path]);
      
      // Optimistically add user message
      queryClient.setQueryData([api.chat.history.path], (old: any[]) => [
        ...(old || []),
        { role: 'user', content: newMessage, createdAt: new Date().toISOString() }
      ]);
      
      return { previousMessages };
    },
    onError: (err, newMessage, context) => {
      if (context?.previousMessages) {
        queryClient.setQueryData([api.chat.history.path], context.previousMessages);
      }
      toast({
        title: "Message Failed",
        description: "Could not send your message to the AI.",
        variant: "destructive",
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.chat.history.path] });
    },
  });
}
