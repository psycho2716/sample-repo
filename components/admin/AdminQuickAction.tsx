import React from "react";
import Link from "next/link";

interface AdminQuickActionProps {
    title: string;
    description: string;
    href: string;
    icon: React.ReactNode;
    color: "cyan" | "green" | "yellow";
}

export function AdminQuickAction({ title, description, href, icon, color }: AdminQuickActionProps) {
    const colorClasses = {
        cyan: {
            bg: "bg-cyan-500/10",
            hoverBg: "hover:bg-cyan-500/20",
            border: "border-cyan-500/30",
            hoverBorder: "hover:border-cyan-500/70",
            iconColor: "text-cyan-400",
            iconGlow: "hover:drop-shadow-[0_0_8px_rgba(34,211,238,0.6)]",
            shadow: "shadow-card hover:shadow-[0_0_20px_rgba(34,211,238,0.2)]",
            transform: "hover:scale-105 hover:-translate-y-2",
            textGlow: "group-hover:text-shadow-[0_0_8px_rgba(34,211,238,0.3)]"
        },
        green: {
            bg: "bg-green-500/10",
            hoverBg: "hover:bg-green-500/20",
            border: "border-green-500/30",
            hoverBorder: "hover:border-green-500/70",
            iconColor: "text-green-400",
            iconGlow: "hover:drop-shadow-[0_0_8px_rgba(34,197,94,0.6)]",
            shadow: "shadow-card hover:shadow-[0_0_20px_rgba(34,197,94,0.2)]",
            transform: "hover:scale-105 hover:-translate-y-2",
            textGlow: "group-hover:text-shadow-[0_0_8px_rgba(34,197,94,0.3)]"
        },
        yellow: {
            bg: "bg-yellow-500/10",
            hoverBg: "hover:bg-yellow-500/20",
            border: "border-yellow-500/30",
            hoverBorder: "hover:border-yellow-500/70",
            iconColor: "text-yellow-400",
            iconGlow: "hover:drop-shadow-[0_0_8px_rgba(250,204,21,0.6)]",
            shadow: "shadow-card hover:shadow-[0_0_20px_rgba(250,204,21,0.2)]",
            transform: "hover:scale-105 hover:-translate-y-2",
            textGlow: "group-hover:text-shadow-[0_0_8px_rgba(250,204,21,0.3)]"
        }
    };

    const classes = colorClasses[color];

    return (
        <Link
            href={href}
            className={`
                bg-gradient-card backdrop-blur-sm rounded-xl 
                border border-border ${classes.hoverBorder}
                p-6 ${classes.shadow}
                transition-all duration-300 ease-out
                cursor-pointer group relative overflow-hidden
                ${classes.transform}
                hover:backdrop-blur-md
            `}
        >
            <div className="flex items-center space-x-4 relative z-10">
                <div
                    className={`
                    p-3 ${classes.bg} ${classes.hoverBg}
                    rounded-full border ${classes.border}
                    transition-all duration-300 ease-out
                    group-hover:rotate-12 group-hover:scale-110
                    group-hover:shadow-lg
                `}
                >
                    <div
                        className={`${classes.iconColor} transition-all duration-300 ${classes.iconGlow}`}
                    >
                        {icon}
                    </div>
                </div>
                <div className="transition-all duration-300 group-hover:translate-x-1">
                    <h3
                        className={`text-lg font-semibold text-foreground transition-all duration-300 ${classes.textGlow}`}
                    >
                        {title}
                    </h3>
                    <p className="text-sm text-muted-foreground group-hover:text-foreground/80 transition-colors duration-300">
                        {description}
                    </p>
                </div>
            </div>

            {/* Animated background gradient */}
            <div
                className={`
                absolute inset-0 rounded-xl opacity-0 group-hover:opacity-100
                transition-opacity duration-500 ease-out pointer-events-none
                ${color === "cyan" ? "bg-gradient-to-br from-neon-cyan/5 to-transparent" : ""}
                ${color === "green" ? "bg-gradient-to-br from-neon-green/5 to-transparent" : ""}
                ${color === "yellow" ? "bg-gradient-to-br from-yellow-500/5 to-transparent" : ""}
            `}
            />

            {/* Subtle shine effect */}
            <div
                className="
                absolute inset-0 rounded-xl opacity-0 group-hover:opacity-20 pointer-events-none
                bg-gradient-to-r from-transparent via-white/10 to-transparent
                transform -skew-x-12 -translate-x-full group-hover:translate-x-full
                transition-transform duration-1000 ease-out
            "
            />
        </Link>
    );
}
