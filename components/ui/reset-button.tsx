import { RotateCwIcon } from "lucide-react";
import React from "react";
import { Button } from "./button";

const ResetButton = ({
    handleAction,
    disabled,
    title = "Start Over"
}: {
    handleAction?: () => void;
    disabled?: boolean;
    title: string;
}) => {
    return (
        <Button
            variant="ghost"
            onClick={() => handleAction?.()}
            className="group text-sm font-medium text-muted-foreground hover:text-cyan-400 hover:cursor-pointer flex items-center gap-2 transition-colors duration-200 hover:bg-transparent"
            disabled={disabled}
        >
            <RotateCwIcon className="w-4 h-4 duration-200 ease-in-out group-hover:animate-spin group-hover:text-cyan-400" />
            <span>{title}</span>
        </Button>
    );
};

export default ResetButton;
