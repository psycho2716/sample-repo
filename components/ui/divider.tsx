import { cn } from "@/lib/utils";
import React from "react";

const Divider = ({ className }: { className?: string }) => {
    return (
        <div className={cn("flex items-center justify-center", className)}>
            <div className="w-full h-[1px] bg-gray-700"></div>
            <p className="text-sm text-muted-foreground px-2">OR</p>
            <div className="w-full h-[1px] bg-gray-700"></div>
        </div>
    );
};

export default Divider;
