import { ArrowLeftIcon } from "lucide-react";
import { useRouter } from "next/navigation";
import React from "react";
import { Button } from "./button";

const BackButton = ({ title = "Return Home" }: { title?: string }) => {
    const router = useRouter();
    return (
        <Button
            variant="ghost"
            onClick={() => router.back()}
            className="group inline-flex items-center text-sm font-medium text-muted-foreground hover:bg-transparent hover:cursor-pointer hover:text-cyan-400 transition-colors duration-200 gap-2"
        >
            <ArrowLeftIcon className="w-4 h-4 group-hover:animate-pulse group-hover:scale-150 duration-500 ease-in-out" />
            {title}
        </Button>
    );
};

export default BackButton;
