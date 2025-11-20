export interface AdminUser {
    id: string;
    email: string;
    role: "admin";
    created_at: string;
}

export interface AppSettings {
    id: string;
    key: string;
    value: string;
    updated_at: string;
}

export type SettingKey =
    | "app_name"
    | "app_description"
    | "developer_name"
    | "portfolio_url"
    | "social_facebook"
    | "social_youtube"
    | "social_linkedin"
    | "admin_email";

export interface SettingsFormData {
    app_name: string;
    app_description: string;
    developer_name: string;
    portfolio_url: string;
    social_facebook: string;
    social_youtube: string;
    social_linkedin: string;
    admin_email: string;
}

export type FeedbackStatus = "new" | "reviewed" | "resolved";

export interface UserFeedback {
    id: string;
    name: string;
    email: string;
    subject: string;
    message: string;
    status: FeedbackStatus;
    created_at: string;
    updated_at: string;
}

export interface FeedbackSubmission {
    name: string;
    email: string;
    subject: string;
    message: string;
}

export interface Feature {
    id: string;
    title: string;
    description: string;
    icon_name: string;
    icon_color: string;
    href: string;
    is_available: boolean;
    coming_soon: boolean;
    display_order: number;
    generation_cost: number; // Generation points cost for this feature
    created_at: string;
    updated_at: string;
}
