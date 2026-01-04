import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api, buildUrl } from "@shared/routes";
import { useToast } from "@/hooks/use-toast";

export function useSites(search?: string, category?: string) {
  return useQuery({
    queryKey: [api.sites.list.path, search, category],
    queryFn: async () => {
      const url = new URL(api.sites.list.path, window.location.origin);
      if (search) url.searchParams.set("search", search);
      if (category && category !== "all") url.searchParams.set("category", category);
      
      const res = await fetch(url.toString(), { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch sites");
      return api.sites.list.responses[200].parse(await res.json());
    },
    // Poll every 5 seconds if we see pending items, otherwise less frequent
    refetchInterval: (query) => {
      const hasPending = query.state.data?.some(s => s.status === 'processing' || s.status === 'pending');
      return hasPending ? 5000 : false;
    }
  });
}

export function useSite(id: number) {
  return useQuery({
    queryKey: [api.sites.get.path, id],
    queryFn: async () => {
      const url = buildUrl(api.sites.get.path, { id });
      const res = await fetch(url, { credentials: "include" });
      if (res.status === 404) return null;
      if (!res.ok) throw new Error("Failed to fetch site");
      return api.sites.get.responses[200].parse(await res.json());
    },
  });
}

export function useDeleteSite() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async (id: number) => {
      const url = buildUrl(api.sites.delete.path, { id });
      const res = await fetch(url, { 
        method: api.sites.delete.method,
        credentials: "include" 
      });
      if (!res.ok) throw new Error("Failed to delete site");
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.sites.list.path] });
      toast({
        title: "Site Deleted",
        description: "The site has been removed from your directory.",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to delete the site. Please try again.",
        variant: "destructive",
      });
    }
  });
}

export function useUploadCsv() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async (file: File) => {
      const formData = new FormData();
      formData.append("file", file);

      const res = await fetch("/api/upload", {
        method: "POST",
        body: formData,
        credentials: "include"
      });
      
      if (!res.ok) {
        const errorText = await res.text();
        throw new Error(errorText || "Upload failed");
      }
      return res.json(); // Assuming generic success response
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.sites.list.path] });
      toast({
        title: "Upload Successful",
        description: "Your CSV is being processed. Enrichment has started.",
      });
    },
    onError: (err) => {
      toast({
        title: "Upload Failed",
        description: err.message,
        variant: "destructive",
      });
    }
  });
}
