import React from "react";
import Link from "next/link";
import { SOCIAL_LINKS, PORTFOLIO_URL, FOOTER_QUICK_LINKS } from "@/constants";
import { SocialIcon } from "./SocialIcon";
import { getAppName } from "@/lib/utils";

export const Footer: React.FC = () => {
    return (
        <footer className="bg-card border-t border-border mt-auto">
            <div className="max-w-7xl mx-auto py-8 px-4 sm:px-6 lg:px-8">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                    {/* Brand Section */}
                    <div className="space-y-4">
                        <h3 className="text-lg font-semibold text-gradient">{getAppName()}</h3>
                        <p className="text-sm text-muted-foreground max-w-xs">
                            Empowering educators with AI-driven tools for crafting comprehensive
                            assessment  materials.
                        </p>
                    </div>

                    {/* Quick Links */}
                    <div className="space-y-4">
                        <h4 className="text-sm font-semibold text-foreground uppercase tracking-wide">
                            Quick Links
                        </h4>
                        <ul className="space-y-2">
                            {FOOTER_QUICK_LINKS.map((link) => (
                                <li key={link.href}>
                                    <Link
                                        href={link.href}
                                        className="text-sm text-muted-foreground hover:text-neon-green transition-colors duration-200"
                                    >
                                        {link.label}
                                    </Link>
                                </li>
                            ))}
                        </ul>
                    </div>

                    {/* Social Links */}
                    <div className="space-y-4">
                        <h4 className="text-sm font-semibold text-foreground uppercase tracking-wide">
                            Connect With Me
                        </h4>
                        <div className="flex space-x-4">
                            {SOCIAL_LINKS.map((social) => (
                                <a
                                    key={social.name}
                                    href={social.url}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="text-muted-foreground hover:text-neon-green transition-colors duration-200"
                                    aria-label={social.ariaLabel}
                                >
                                    <SocialIcon iconType={social.icon} />
                                </a>
                            ))}
                        </div>
                    </div>
                </div>

                {/* Bottom Section */}
                <div className="mt-8 pt-8 border-t border-border">
                    <div className="flex flex-col md:flex-row justify-between items-center space-y-4 md:space-y-0">
                        <div className="text-sm text-muted-foreground">
                            © {new Date().getFullYear()} {getAppName()}. All rights reserved.
                        </div>
                        <div className="flex items-center space-x-1 text-sm text-muted-foreground">
                            <span>Made with</span>
                            <span className="text-red-500">💖</span>
                            <span>by</span>
                            <a
                                href={PORTFOLIO_URL}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="font-medium text-neon-green hover:text-neon-cyan transition-colors duration-200"
                            >
                                Eric John Manzo
                            </a>
                        </div>
                    </div>
                </div>
            </div>
        </footer>
    );
};
