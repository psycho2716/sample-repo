export interface FooterLink {
    href: string;
    label: string;
}

export const FOOTER_QUICK_LINKS: FooterLink[] = [
    {
        href: "/",
        label: "Home"
    },
    {
        href: "/about",
        label: "About"
    },
    {
        href: "/documentation",
        label: "Documentation"
    },
    {
        href: "/support",
        label: "Support"
    },
    {
        href: "/games/space-invaders",
        label: "Space Invaders"
    },
    {
        href: "/auth/admin-login",
        label: "Login as Admin"
    }
];
