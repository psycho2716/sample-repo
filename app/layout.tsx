import type { Metadata } from "next";
import "./globals.css";
import { getAppName, getAppDescription } from "@/lib/utils";
import { Toaster } from "sonner";
import { AuthProvider } from "@/providers/auth-context";
import { ConditionalFooter } from "@/components/ConditionalFooter";

export const metadata: Metadata = {
    title: getAppName(),
    description: `${getAppName()}: ${getAppDescription()}`
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
    return (
        <html lang="en" suppressHydrationWarning>
            <body
                className="bg-gray-100 font-sans flex flex-col min-h-screen"
                suppressHydrationWarning
            >
                <AuthProvider>
                    <main className="flex-1">{children}</main>
                    <ConditionalFooter />
                    <Toaster richColors position="top-right" />
                </AuthProvider>
            </body>
        </html>
    );
}
