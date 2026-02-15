import "./globals.css";
import Navbar from "@/components/Navbar";
import { ReactNode } from "react";

export const metadata = {
    title: "Voice AI platform",
    description: "Session management frontend",
};

export default function RootLayout({
        children,
    }: {
        children: ReactNode;
    }) {
    return (
        <html lang="en">
        <body>
        <Navbar/>
        {children}
        </body>
        </html>
    );
}