import React from "react";

interface AdminStatsCardProps {
    title: string;
    value: number | string;
    icon: React.ReactNode;
    color: "cyan" | "yellow" | "green";
}

export function AdminStatsCard({ title, value, icon, color }: AdminStatsCardProps) {
    const colorClasses = {
        cyan: {
            border: "border-cyan-500/30",
            hoverBorder: "hover:border-cyan-500/70",
            text: "text-cyan-400",
            textGlow: "hover:text-shadow-[0_0_10px_rgba(34,211,238,0.5)]",
            bg: "bg-cyan-500/10",
            hoverBg: "hover:bg-cyan-500/20",
            iconBorder: "border-cyan-500/30",
            hoverIconBorder: "hover:border-cyan-500/70",
            iconColor: "text-cyan-400",
            iconGlow: "hover:drop-shadow-[0_0_8px_rgba(34,211,238,0.6)]",
            shadow: "shadow-card hover:shadow-[0_0_20px_rgba(34,211,238,0.2)]",
            transform: "hover:scale-105 hover:-translate-y-1"
        },
        yellow: {
            border: "border-yellow-500/30",
            hoverBorder: "hover:border-yellow-500/70",
            text: "text-yellow-400",
            textGlow: "hover:text-shadow-[0_0_10px_rgba(250,204,21,0.5)]",
            bg: "bg-yellow-500/10",
            hoverBg: "hover:bg-yellow-500/20",
            iconBorder: "border-yellow-500/30",
            hoverIconBorder: "hover:border-yellow-500/70",
            iconColor: "text-yellow-400",
            iconGlow: "hover:drop-shadow-[0_0_8px_rgba(250,204,21,0.6)]",
            shadow: "shadow-card hover:shadow-[0_0_20px_rgba(250,204,21,0.2)]",
            transform: "hover:scale-105 hover:-translate-y-1"
        },
        green: {
            border: "border-green-500/30",
            hoverBorder: "hover:border-green-500/70",
            text: "text-green-400",
            textGlow: "hover:text-shadow-[0_0_10px_rgba(34,197,94,0.5)]",
            bg: "bg-green-500/10",
            hoverBg: "hover:bg-green-500/20",
            iconBorder: "border-green-500/30",
            hoverIconBorder: "hover:border-green-500/70",
            iconColor: "text-green-400",
            iconGlow: "hover:drop-shadow-[0_0_8px_rgba(34,197,94,0.6)]",
            shadow: "shadow-card hover:shadow-[0_0_20px_rgba(34,197,94,0.2)]",
            transform: "hover:scale-105 hover:-translate-y-1"
        }
    };

    const classes = colorClasses[color];

    return (
        <div
            className={`
                bg-gradient-card backdrop-blur-sm rounded-xl 
                border ${classes.border} ${classes.hoverBorder}
                p-6 ${classes.shadow}
                transition-all duration-300 ease-out
                cursor-pointer group
                ${classes.transform}
                hover:backdrop-blur-md
            `}
        >
            <div className="flex items-center justify-between">
                <div className="transition-all duration-300 group-hover:translate-x-1">
                    <p className="text-sm font-medium text-muted-foreground group-hover:text-foreground transition-colors duration-300">
                        {title}
                    </p>
                    <p
                        className={`text-3xl font-bold ${classes.text} transition-all duration-300 ${classes.textGlow}`}
                    >
                        {value}
                    </p>
                </div>
                <div
                    className={`
                    p-3 ${classes.bg} ${classes.hoverBg}
                    rounded-full border ${classes.iconBorder} ${classes.hoverIconBorder}
                    transition-all duration-300 ease-out
                    group-hover:rotate-12 group-hover:scale-110
                `}
                >
                    <div
                        className={`${classes.iconColor} transition-all duration-300 ${classes.iconGlow}`}
                    >
                        {icon}
                    </div>
                </div>
            </div>

            {/* Subtle animated background gradient */}
            <div
                className={`
                absolute inset-0 rounded-xl opacity-0 group-hover:opacity-100
                transition-opacity duration-500 ease-out pointer-events-none
                ${color === "cyan" ? "bg-gradient-to-br from-neon-cyan/5 to-transparent" : ""}
                ${color === "yellow" ? "bg-gradient-to-br from-yellow-500/5 to-transparent" : ""}
                ${color === "green" ? "bg-gradient-to-br from-neon-green/5 to-transparent" : ""}
            `}
            />
        </div>
    );
}
