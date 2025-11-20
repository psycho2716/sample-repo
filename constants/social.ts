export interface SocialLink {
    name: string;
    url: string;
    icon: string;
    ariaLabel: string;
}

export const SOCIAL_LINKS: SocialLink[] = [
    {
        name: "Facebook",
        url: "https://www.facebook.com/ejm.manzo",
        icon: "facebook",
        ariaLabel: "Facebook"
    },
    {
        name: "YouTube",
        url: "https://www.youtube.com/channel/UC3p6TK3_M2YmehHdQ1KYcpA",
        icon: "youtube",
        ariaLabel: "YouTube"
    },
    {
        name: "LinkedIn",
        url: "https://www.linkedin.com/in/ejmanzo",
        icon: "linkedin",
        ariaLabel: "LinkedIn"
    }
];

export const PORTFOLIO_URL = "https://ej.softwaresolutions.asia";
