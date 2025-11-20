"use server";

import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { revalidatePath } from "next/cache";
import type { AppSettings, UserFeedback, FeedbackStatus, SettingsFormData, Feature } from "@/types";
import { Resend } from "resend";

const resend = process.env.RESEND_API_KEY ? new Resend(process.env.RESEND_API_KEY) : null;

// Get all app settings
export async function getAppSettings() {
    const supabaseAdmin = createAdminClient();

    try {
        const { data, error } = await supabaseAdmin.from("app_settings").select("*").order("key");

        if (error) {
            console.error("Error fetching settings:", error);
            throw new Error(`Failed to fetch settings: ${error.message}`);
        }

        // Convert array to object for easier access
        const settings: Record<string, string> = {};
        data?.forEach((setting: AppSettings) => {
            try {
                // Try to parse as JSON first, fall back to string if it fails
                settings[setting.key] = JSON.parse(setting.value);
            } catch {
                // If JSON parsing fails, use the value as-is (for strings like emails, URLs, etc.)
                settings[setting.key] = setting.value;
            }
        });

        return { data: settings, success: true };
    } catch (error) {
        console.error("Action error:", error);
        return {
            data: null,
            success: false,
            error: error instanceof Error ? error.message : "Unknown error"
        };
    }
}

// Update app settings
export async function updateAppSettings(formData: SettingsFormData) {
    const supabase = await createClient();
    const supabaseAdmin = createAdminClient();

    try {
        // Verify admin role
        const {
            data: { user }
        } = await supabase.auth.getUser();
        if (!user || user.user_metadata?.role !== "admin") {
            throw new Error("Unauthorized: Admin access required");
        }

        // Update each setting
        const updates = Object.entries(formData).map(([key, value]) => ({
            key,
            value: JSON.stringify(value)
        }));

        for (const update of updates) {
            const { error } = await supabaseAdmin
                .from("app_settings")
                .upsert({ key: update.key, value: update.value }, { onConflict: "key" });

            if (error) {
                throw new Error(`Failed to update ${update.key}: ${error.message}`);
            }
        }

        revalidatePath("/admin/settings");
        revalidatePath("/");

        return { success: true };
    } catch (error) {
        console.error("Update settings error:", error);
        return {
            success: false,
            error: error instanceof Error ? error.message : "Failed to update settings"
        };
    }
}

// Get all user feedback
export async function getUserFeedback() {
    const supabase = await createClient();
    const supabaseAdmin = createAdminClient();

    try {
        // Verify admin role
        const {
            data: { user }
        } = await supabase.auth.getUser();
        if (!user || user.user_metadata?.role !== "admin") {
            throw new Error("Unauthorized: Admin access required");
        }

        const { data, error } = await supabaseAdmin
            .from("user_feedback")
            .select("*")
            .order("created_at", { ascending: false });

        if (error) {
            console.error("Error fetching feedback:", error);
            throw new Error(`Failed to fetch feedback: ${error.message}`);
        }

        return { data: data as UserFeedback[], success: true };
    } catch (error) {
        console.error("Action error:", error);
        return {
            data: null,
            success: false,
            error: error instanceof Error ? error.message : "Unknown error"
        };
    }
}

// Update feedback status
export async function updateFeedbackStatus(id: string, status: FeedbackStatus) {
    const supabase = await createClient();
    const supabaseAdmin = createAdminClient();

    try {
        // Verify admin role
        const {
            data: { user }
        } = await supabase.auth.getUser();
        if (!user || user.user_metadata?.role !== "admin") {
            throw new Error("Unauthorized: Admin access required");
        }

        const { error } = await supabaseAdmin.from("user_feedback").update({ status }).eq("id", id);

        if (error) {
            console.error("Error updating feedback status:", error);
            throw new Error(`Failed to update status: ${error.message}`);
        }

        revalidatePath("/admin/feedback");

        return { success: true };
    } catch (error) {
        console.error("Action error:", error);
        return {
            success: false,
            error: error instanceof Error ? error.message : "Failed to update status"
        };
    }
}

// Send feedback email notification
export async function sendFeedbackEmail(feedback: UserFeedback) {
    try {
        // Check if Resend is configured
        if (!resend) {
            console.warn("Resend API key not configured, skipping email notification");
            return { success: true, data: null };
        }

        const settings = await getAppSettings();
        const adminEmail =
            settings.data?.admin_email || process.env.ADMIN_EMAIL || "admin@example.com";

        const { data, error } = await resend.emails.send({
            from: "AssessAI Pro <noreply@assessai.pro>",
            to: adminEmail,
            subject: `New Feedback: ${feedback.subject}`,
            html: `
                <h2>New Feedback Received</h2>
                <p><strong>From:</strong> ${feedback.name} (${feedback.email})</p>
                <p><strong>Subject:</strong> ${feedback.subject}</p>
                <p><strong>Message:</strong></p>
                <p>${feedback.message.replace(/\n/g, "<br>")}</p>
                <p><strong>Submitted:</strong> ${new Date(feedback.created_at).toLocaleString()}</p>
            `
        });

        if (error) {
            console.error("Email send error:", error);
            return { success: false, error: error.message };
        }

        return { success: true, data };
    } catch (error) {
        console.error("Email action error:", error);
        return {
            success: false,
            error: error instanceof Error ? error.message : "Failed to send email"
        };
    }
}

// Get all admin users
export async function getAdminUsers() {
    const supabase = await createClient();
    const supabaseAdmin = createAdminClient();

    try {
        // Verify admin role
        const {
            data: { user }
        } = await supabase.auth.getUser();
        if (!user) {
            throw new Error("Unauthorized: Please login");
        }

        // Check if user is admin using the admin_users table
        const { data: adminCheck } = await supabaseAdmin
            .from("admin_users")
            .select("user_id")
            .eq("user_id", user.id)
            .single();

        if (!adminCheck) {
            throw new Error("Unauthorized: Admin access required");
        }

        const { data, error } = await supabaseAdmin
            .from("admin_users")
            .select("*")
            .order("created_at", { ascending: false });

        if (error) {
            console.error("Error fetching admin users:", error);
            throw new Error(`Failed to fetch admin users: ${error.message}`);
        }

        return { data, success: true };
    } catch (error) {
        console.error("Action error:", error);
        return {
            data: null,
            success: false,
            error: error instanceof Error ? error.message : "Unknown error"
        };
    }
}

// Create a new admin user
export async function createAdminUser(email: string, password: string) {
    const supabase = await createClient();
    const supabaseAdmin = createAdminClient();

    try {
        // Verify current user is admin
        const {
            data: { user }
        } = await supabase.auth.getUser();
        if (!user) {
            throw new Error("Unauthorized: Please login");
        }

        // Check if current user is admin
        const { data: adminCheck } = await supabaseAdmin
            .from("admin_users")
            .select("user_id")
            .eq("user_id", user.id)
            .single();

        if (!adminCheck) {
            throw new Error("Unauthorized: Admin access required");
        }

        // Create user in Supabase Auth
        const { data: newUser, error: createError } = await supabaseAdmin.auth.admin.createUser({
            email,
            password,
            email_confirm: true,
            user_metadata: {
                role: "admin"
            }
        });

        if (createError) {
            throw new Error(`Failed to create user: ${createError.message}`);
        }

        // Add user to admin_users table
        const { error: insertError } = await supabaseAdmin.from("admin_users").insert({
            user_id: newUser.user.id,
            email: email
        });

        if (insertError) {
            // If adding to admin_users fails, delete the auth user
            await supabaseAdmin.auth.admin.deleteUser(newUser.user.id);
            throw new Error(`Failed to add admin privileges: ${insertError.message}`);
        }

        revalidatePath("/admin/users");

        return { success: true, data: newUser.user };
    } catch (error) {
        console.error("Create admin error:", error);
        return {
            success: false,
            error: error instanceof Error ? error.message : "Failed to create admin user"
        };
    }
}

// Delete an admin user
export async function deleteAdminUser(userId: string) {
    const supabase = await createClient();
    const supabaseAdmin = createAdminClient();

    try {
        // Verify current user is admin
        const {
            data: { user }
        } = await supabase.auth.getUser();
        if (!user) {
            throw new Error("Unauthorized: Please login");
        }

        // Check if current user is admin
        const { data: adminCheck } = await supabaseAdmin
            .from("admin_users")
            .select("user_id")
            .eq("user_id", user.id)
            .single();

        if (!adminCheck) {
            throw new Error("Unauthorized: Admin access required");
        }

        // Prevent self-deletion
        if (userId === user.id) {
            throw new Error("Cannot remove yourself as admin");
        }

        // Prevent deletion of primary admin
        const { data: userToDelete } = await supabaseAdmin
            .from("admin_users")
            .select("email")
            .eq("user_id", userId)
            .single();

        if (userToDelete?.email === "admin@ai-assess.app") {
            throw new Error("Cannot remove the primary admin account");
        }

        // Remove from admin_users table
        const { error: deleteError } = await supabaseAdmin
            .from("admin_users")
            .delete()
            .eq("user_id", userId);

        if (deleteError) {
            throw new Error(`Failed to remove admin privileges: ${deleteError.message}`);
        }

        // Optionally delete the user from Supabase Auth
        // Uncomment if you want to completely remove the user
        // await supabaseAdmin.auth.admin.deleteUser(userId);

        revalidatePath("/admin/users");

        return { success: true };
    } catch (error) {
        console.error("Delete admin error:", error);
        return {
            success: false,
            error: error instanceof Error ? error.message : "Failed to delete admin user"
        };
    }
}

// Get all features (public)
export async function getFeatures() {
    const supabaseAdmin = createAdminClient();

    try {
        const { data, error } = await supabaseAdmin
            .from("features")
            .select("*")
            .order("display_order", { ascending: true });

        if (error) {
            console.error("Error fetching features:", error);
            throw new Error(`Failed to fetch features: ${error.message}`);
        }

        return { data: data as Feature[], success: true };
    } catch (error) {
        console.error("Action error:", error);
        return {
            data: null,
            success: false,
            error: error instanceof Error ? error.message : "Unknown error"
        };
    }
}

// Get all features (admin only)
export async function getAdminFeatures() {
    const supabase = await createClient();
    const supabaseAdmin = createAdminClient();

    try {
        // Verify admin role
        const {
            data: { user }
        } = await supabase.auth.getUser();
        if (!user) {
            throw new Error("Unauthorized: Please login");
        }

        // Check if user is admin
        const { data: adminCheck } = await supabaseAdmin
            .from("admin_users")
            .select("user_id")
            .eq("user_id", user.id)
            .single();

        if (!adminCheck) {
            throw new Error("Unauthorized: Admin access required");
        }

        const { data, error } = await supabaseAdmin
            .from("features")
            .select("*")
            .order("display_order", { ascending: true });

        if (error) {
            console.error("Error fetching features:", error);
            throw new Error(`Failed to fetch features: ${error.message}`);
        }

        return { data: data as Feature[], success: true };
    } catch (error) {
        console.error("Action error:", error);
        return {
            data: null,
            success: false,
            error: error instanceof Error ? error.message : "Unknown error"
        };
    }
}

// Create a new feature
export async function createFeature(
    featureData: Omit<Feature, "id" | "created_at" | "updated_at">
) {
    const supabase = await createClient();
    const supabaseAdmin = createAdminClient();

    try {
        // Verify admin role
        const {
            data: { user }
        } = await supabase.auth.getUser();
        if (!user) {
            throw new Error("Unauthorized: Please login");
        }

        // Check if user is admin
        const { data: adminCheck } = await supabaseAdmin
            .from("admin_users")
            .select("user_id")
            .eq("user_id", user.id)
            .single();

        if (!adminCheck) {
            throw new Error("Unauthorized: Admin access required");
        }

        const { data, error } = await supabaseAdmin
            .from("features")
            .insert(featureData)
            .select()
            .single();

        if (error) {
            console.error("Error creating feature:", error);
            throw new Error(`Failed to create feature: ${error.message}`);
        }

        revalidatePath("/admin/features");
        revalidatePath("/");

        return { data: data as Feature, success: true };
    } catch (error) {
        console.error("Action error:", error);
        return {
            data: null,
            success: false,
            error: error instanceof Error ? error.message : "Failed to create feature"
        };
    }
}

// Update a feature
export async function updateFeature(
    id: string,
    featureData: Partial<Omit<Feature, "id" | "created_at" | "updated_at">>
) {
    const supabase = await createClient();
    const supabaseAdmin = createAdminClient();

    try {
        // Verify admin role
        const {
            data: { user }
        } = await supabase.auth.getUser();
        if (!user) {
            throw new Error("Unauthorized: Please login");
        }

        // Check if user is admin
        const { data: adminCheck } = await supabaseAdmin
            .from("admin_users")
            .select("user_id")
            .eq("user_id", user.id)
            .single();

        if (!adminCheck) {
            throw new Error("Unauthorized: Admin access required");
        }

        const { data, error } = await supabaseAdmin
            .from("features")
            .update(featureData)
            .eq("id", id)
            .select()
            .single();

        if (error) {
            console.error("Error updating feature:", error);
            throw new Error(`Failed to update feature: ${error.message}`);
        }

        revalidatePath("/admin/features");
        revalidatePath("/");

        return { data: data as Feature, success: true };
    } catch (error) {
        console.error("Action error:", error);
        return {
            data: null,
            success: false,
            error: error instanceof Error ? error.message : "Failed to update feature"
        };
    }
}

// Delete a feature
export async function deleteFeature(id: string) {
    const supabase = await createClient();
    const supabaseAdmin = createAdminClient();

    try {
        // Verify admin role
        const {
            data: { user }
        } = await supabase.auth.getUser();
        if (!user) {
            throw new Error("Unauthorized: Please login");
        }

        // Check if user is admin
        const { data: adminCheck } = await supabaseAdmin
            .from("admin_users")
            .select("user_id")
            .eq("user_id", user.id)
            .single();

        if (!adminCheck) {
            throw new Error("Unauthorized: Admin access required");
        }

        const { error } = await supabaseAdmin.from("features").delete().eq("id", id);

        if (error) {
            console.error("Error deleting feature:", error);
            throw new Error(`Failed to delete feature: ${error.message}`);
        }

        revalidatePath("/admin/features");
        revalidatePath("/");

        return { success: true };
    } catch (error) {
        console.error("Action error:", error);
        return {
            success: false,
            error: error instanceof Error ? error.message : "Failed to delete feature"
        };
    }
}

// Reorder features
export async function reorderFeatures(featureOrders: { id: string; display_order: number }[]) {
    const supabase = await createClient();
    const supabaseAdmin = createAdminClient();

    try {
        // Verify admin role
        const {
            data: { user }
        } = await supabase.auth.getUser();
        if (!user) {
            throw new Error("Unauthorized: Please login");
        }

        // Check if user is admin
        const { data: adminCheck } = await supabaseAdmin
            .from("admin_users")
            .select("user_id")
            .eq("user_id", user.id)
            .single();

        if (!adminCheck) {
            throw new Error("Unauthorized: Admin access required");
        }

        // Update each feature's display order
        for (const { id, display_order } of featureOrders) {
            const { error } = await supabaseAdmin
                .from("features")
                .update({ display_order })
                .eq("id", id);

            if (error) {
                throw new Error(`Failed to update feature order: ${error.message}`);
            }
        }

        revalidatePath("/admin/features");
        revalidatePath("/");

        return { success: true };
    } catch (error) {
        console.error("Action error:", error);
        return {
            success: false,
            error: error instanceof Error ? error.message : "Failed to reorder features"
        };
    }
}
