import { type NextRequest, NextResponse } from "next/server";
import { updateSession } from "@/lib/supabase/middleware";

export async function middleware(request: NextRequest) {
    const { supabaseResponse, user } = await updateSession(request);
    const pathname = request.nextUrl.pathname;

    // Protected admin routes
    const isAdminRoute = pathname.startsWith("/admin");
    const isAdminLoginRoute = pathname === "/auth/admin-login";

    // If accessing admin routes
    if (isAdminRoute) {
        // Check if user is authenticated
        if (!user) {
            const url = request.nextUrl.clone();
            url.pathname = "/auth/admin-login";
            url.searchParams.set("error", "Please login to access admin area");
            return NextResponse.redirect(url);
        }

        // Check if user has admin role
        const userRole = user.user_metadata?.role;
        if (userRole !== "admin") {
            const url = request.nextUrl.clone();
            url.pathname = "/auth/admin-login";
            url.searchParams.set("error", "Unauthorized: Admin access only");
            return NextResponse.redirect(url);
        }
    }

    // If admin user tries to access login page, redirect to dashboard
    if (isAdminLoginRoute && user && user.user_metadata?.role === "admin") {
        const url = request.nextUrl.clone();
        url.pathname = "/admin/dashboard";
        return NextResponse.redirect(url);
    }

    return supabaseResponse;
}

export const config = {
    matcher: [
        /*
         * Match all request paths except for the ones starting with:
         * - _next/static (static files)
         * - _next/image (image optimization files)
         * - favicon.ico (favicon file)
         * - public (public files)
         */
        "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)"
    ]
};
