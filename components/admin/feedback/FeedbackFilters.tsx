import React from "react";
import { AdminCard } from "../AdminCard";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger
} from "@/components/ui/dropdown-menu";
import { ChevronDown, Search, Filter } from "lucide-react";

interface FeedbackFiltersProps {
    searchTerm: string;
    onSearchChange: (value: string) => void;
    filter: string;
    onFilterChange: (value: string) => void;
}

const getFilterLabel = (filter: string) => {
    const labels: Record<string, string> = {
        all: "All Status",
        new: "New",
        reviewed: "Reviewed",
        resolved: "Resolved"
    };
    return labels[filter] || "All Status";
};

const getFilterIcon = (filter: string) => {
    const icons: Record<string, React.ReactNode> = {
        all: <div className="w-2 h-2 rounded-full bg-gradient-to-r from-cyan-400 to-green-400" />,
        new: <div className="w-2 h-2 rounded-full bg-cyan-400" />,
        reviewed: <div className="w-2 h-2 rounded-full bg-yellow-400" />,
        resolved: <div className="w-2 h-2 rounded-full bg-green-400" />
    };
    return icons[filter] || icons.all;
};

export function FeedbackFilters({
    searchTerm,
    onSearchChange,
    filter,
    onFilterChange
}: FeedbackFiltersProps) {
    return (
        <AdminCard className="p-6">
            <div className="flex flex-col sm:flex-row gap-4">
                {/* Search Input */}
                <div className="flex-1 relative">
                    <label htmlFor="search" className="sr-only">
                        Search
                    </label>
                    <div className="relative">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                        <input
                            id="search"
                            type="text"
                            placeholder="Search feedback..."
                            value={searchTerm}
                            onChange={(e) => onSearchChange(e.target.value)}
                            className="
                                block w-full pl-10 pr-4 py-2.5
                                bg-card/50 border border-border rounded-lg
                                text-foreground placeholder:text-muted-foreground
                                focus:outline-none focus:ring-2 focus:ring-cyan-500/50 focus:border-cyan-500
                                hover:bg-card/70 hover:border-cyan-500/30
                                transition-all duration-200
                                sm:text-sm
                            "
                        />
                    </div>
                </div>

                {/* Status Filter Dropdown */}
                <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                        <button
                            className="
                                inline-flex items-center gap-2 px-4 py-2.5
                                bg-card/50 border border-border rounded-lg
                                text-foreground font-medium
                                hover:bg-card/70 hover:border-cyan-500/30
                                focus:outline-none focus:ring-2 focus:ring-cyan-500/50
                                transition-all duration-200
                                group
                                sm:text-sm whitespace-nowrap
                            "
                        >
                            <Filter className="w-4 h-4 text-cyan-400" />
                            <span className="flex items-center gap-2">
                                {getFilterIcon(filter)}
                                {getFilterLabel(filter)}
                            </span>
                            <ChevronDown className="w-4 h-4 text-muted-foreground group-hover:text-cyan-400 transition-colors" />
                        </button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent
                        align="end"
                        className="
                            w-48 p-1
                            bg-card/95 backdrop-blur-md border border-border
                            rounded-lg shadow-lg shadow-black/20
                        "
                    >
                        <DropdownMenuItem
                            onClick={() => onFilterChange("all")}
                            className={`
                                flex items-center gap-3 px-3 py-2.5 rounded-md
                                cursor-pointer transition-all duration-200
                                ${
                                    filter === "all"
                                        ? "bg-cyan-500/10 text-cyan-400 border-l-2 border-cyan-400"
                                        : "text-foreground hover:bg-card/70 hover:text-cyan-400"
                                }
                            `}
                        >
                            <div className="w-2 h-2 rounded-full bg-gradient-to-r from-cyan-400 to-green-400" />
                            <span className="font-medium">All Status</span>
                            {filter === "all" && (
                                <div className="ml-auto w-1.5 h-1.5 rounded-full bg-cyan-400 animate-pulse" />
                            )}
                        </DropdownMenuItem>
                        <DropdownMenuItem
                            onClick={() => onFilterChange("new")}
                            className={`
                                flex items-center gap-3 px-3 py-2.5 rounded-md
                                cursor-pointer transition-all duration-200
                                ${
                                    filter === "new"
                                        ? "bg-cyan-500/10 text-cyan-400 border-l-2 border-cyan-400"
                                        : "text-foreground hover:bg-card/70 hover:text-cyan-400"
                                }
                            `}
                        >
                            <div className="w-2 h-2 rounded-full bg-cyan-400" />
                            <span className="font-medium">New</span>
                            {filter === "new" && (
                                <div className="ml-auto w-1.5 h-1.5 rounded-full bg-cyan-400 animate-pulse" />
                            )}
                        </DropdownMenuItem>
                        <DropdownMenuItem
                            onClick={() => onFilterChange("reviewed")}
                            className={`
                                flex items-center gap-3 px-3 py-2.5 rounded-md
                                cursor-pointer transition-all duration-200
                                ${
                                    filter === "reviewed"
                                        ? "bg-yellow-500/10 text-yellow-400 border-l-2 border-yellow-400"
                                        : "text-foreground hover:bg-card/70 hover:text-yellow-400"
                                }
                            `}
                        >
                            <div className="w-2 h-2 rounded-full bg-yellow-400" />
                            <span className="font-medium">Reviewed</span>
                            {filter === "reviewed" && (
                                <div className="ml-auto w-1.5 h-1.5 rounded-full bg-yellow-400 animate-pulse" />
                            )}
                        </DropdownMenuItem>
                        <DropdownMenuItem
                            onClick={() => onFilterChange("resolved")}
                            className={`
                                flex items-center gap-3 px-3 py-2.5 rounded-md
                                cursor-pointer transition-all duration-200
                                ${
                                    filter === "resolved"
                                        ? "bg-green-500/10 text-green-400 border-l-2 border-green-400"
                                        : "text-foreground hover:bg-card/70 hover:text-green-400"
                                }
                            `}
                        >
                            <div className="w-2 h-2 rounded-full bg-green-400" />
                            <span className="font-medium">Resolved</span>
                            {filter === "resolved" && (
                                <div className="ml-auto w-1.5 h-1.5 rounded-full bg-green-400 animate-pulse" />
                            )}
                        </DropdownMenuItem>
                    </DropdownMenuContent>
                </DropdownMenu>
            </div>
        </AdminCard>
    );
}
