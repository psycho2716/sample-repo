import { z } from "zod";

export const loginFormSchema = z.object({
    email: z
        .string()
        .min(1, { message: "Email is required" })
        .email({ message: "Invalid email address" }),
    password: z.string().min(1, { message: "Password is required" })
});

export type LoginFormValues = z.infer<typeof loginFormSchema>;

export const feedbackFormSchema = z.object({
    name: z.string().min(1, { message: "Name is required" }),
    email: z
        .string()
        .min(1, { message: "Email is required" })
        .email({ message: "Invalid email address" }),
    subject: z.string().min(1, { message: "Subject is required" }),
    message: z
        .string()
        .min(10, { message: "Message must be at least 10 characters" })
        .max(1000, { message: "Message must not exceed 1000 characters" })
});

export type FeedbackFormValues = z.infer<typeof feedbackFormSchema>;

export const settingsFormSchema = z.object({
    app_name: z.string().min(1, { message: "App name is required" }),
    app_description: z.string().min(1, { message: "App description is required" }),
    developer_name: z.string().min(1, { message: "Developer name is required" }),
    portfolio_url: z.string().url({ message: "Invalid URL" }),
    social_facebook: z.string().url({ message: "Invalid Facebook URL" }),
    social_youtube: z.string().url({ message: "Invalid YouTube URL" }),
    social_linkedin: z.string().url({ message: "Invalid LinkedIn URL" }),
    admin_email: z.string().email({ message: "Invalid email address" })
});

export type SettingsFormValues = z.infer<typeof settingsFormSchema>;
