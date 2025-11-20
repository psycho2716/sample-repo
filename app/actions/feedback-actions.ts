"use server";

import { createAdminClient } from "@/lib/supabase/admin";
import type { FeedbackSubmission } from "@/types";
import { sendFeedbackEmail } from "@/app/admin/actions";

export async function submitFeedback(data: FeedbackSubmission) {
    const supabaseAdmin = createAdminClient();

    try {
        const { data: feedback, error } = await supabaseAdmin
            .from("user_feedback")
            .insert({
                name: data.name,
                email: data.email,
                subject: data.subject,
                message: data.message,
                status: "new"
            })
            .select()
            .single();

        if (error) {
            console.error("Error submitting feedback:", error);
            throw new Error(`Failed to submit feedback: ${error.message}`);
        }

        // Send email notification
        await sendFeedbackEmail(feedback);

        return { success: true, data: feedback };
    } catch (error) {
        console.error("Submit feedback error:", error);
        return {
            success: false,
            error: error instanceof Error ? error.message : "Failed to submit feedback"
        };
    }
}
