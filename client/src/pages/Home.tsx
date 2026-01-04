import { useState } from "react";
import { useSites } from "@/hooks/use-sites";
import { SiteTable } from "@/components/SiteTable";
import { UploadDialog } from "@/components/UploadDialog";
import { SidebarChat } from "@/components/SidebarChat";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Search, Download, MessageSquareText, LayoutGrid, AlertCircle, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";

export default function Home() {
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("all");
  const [isChatOpen, setIsChatOpen] = useState(false);

  const { data: sites, isLoading, isError } = useSites(search, category);

  // Extract unique categories for filter
  const categories = Array.from(new Set(sites?.map(s => s.category).filter(Boolean) || []));

  const handleExport = () => {
    if (!sites) return;
    const csvContent = "data:text/csv;charset=utf-8," 
      + ["Name,URL,Category,Description"].join(",") + "\n"
      + sites.map(s => `"${s.name}","${s.url}","${s.category}","${s.description}"`).join("\n");
    
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", "enriched_sites.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="min-h-screen bg-gray-50/50 flex flex-col">
      {/* Header */}
      <header className="sticky top-0 z-30 w-full border-b bg-background/80 backdrop-blur-xl supports-[backdrop-filter]:bg-background/60">
        <div className="container mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="bg-primary/10 p-2 rounded-lg">
              <LayoutGrid className="w-5 h-5 text-primary" />
            </div>
            <h1 className="font-display font-bold text-xl tracking-tight">SiteIntel</h1>
          </div>
          
          <div className="flex items-center gap-2">
             <Button 
              variant="ghost" 
              size="sm" 
              className={cn(
                "hidden sm:flex gap-2 text-muted-foreground hover:text-primary transition-colors",
                isChatOpen && "bg-primary/5 text-primary"
              )}
              onClick={() => setIsChatOpen(true)}
            >
              <MessageSquareText className="w-4 h-4" />
              AI Assistant
            </Button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 container mx-auto px-4 py-8 relative">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8">
          <div>
            <h2 className="text-3xl font-display font-bold text-gray-900 mb-2">Directory Dashboard</h2>
            <p className="text-muted-foreground">Manage and analyze your site collection with AI intelligence.</p>
          </div>
          
          <div className="flex gap-3">
            <Button variant="outline" onClick={handleExport} disabled={!sites?.length}>
              <Download className="w-4 h-4 mr-2" />
              Export
            </Button>
            <UploadDialog />
          </div>
        </div>

        {/* Filters */}
        <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100 mb-6 flex flex-col sm:flex-row gap-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input 
              placeholder="Search sites..." 
              className="pl-9 bg-gray-50 border-gray-200"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <Select value={category} onValueChange={setCategory}>
            <SelectTrigger className="w-full sm:w-[200px] bg-gray-50 border-gray-200">
              <SelectValue placeholder="All Categories" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Categories</SelectItem>
              {categories.map(c => (
                <SelectItem key={c} value={c as string}>{c}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {/* Content Area */}
        {isLoading ? (
          <div className="flex flex-col items-center justify-center py-20">
            <Loader2 className="w-10 h-10 text-primary animate-spin mb-4" />
            <p className="text-muted-foreground">Loading your intelligence data...</p>
          </div>
        ) : isError ? (
          <div className="flex flex-col items-center justify-center py-20 text-destructive">
            <AlertCircle className="w-10 h-10 mb-4" />
            <p className="font-medium">Failed to load sites.</p>
            <Button variant="link" onClick={() => window.location.reload()}>Try Again</Button>
          </div>
        ) : (
          <SiteTable data={sites || []} />
        )}
      </main>

      {/* Sidebar Chat */}
      <SidebarChat isOpen={isChatOpen} onClose={() => setIsChatOpen(false)} />

      {/* Floating Chat Button (Mobile) */}
      {!isChatOpen && (
        <Button
          className="fixed bottom-6 right-6 h-14 w-14 rounded-full shadow-xl z-40 bg-primary hover:bg-primary/90 md:hidden"
          onClick={() => setIsChatOpen(true)}
        >
          <MessageSquareText className="w-6 h-6" />
        </Button>
      )}
    </div>
  );
}
