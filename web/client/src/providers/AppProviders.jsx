import { BrowserRouter } from "react-router-dom";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "react-hot-toast";

import queryClient from "@/lib/queryClient";
import AuthProvider from "@/context/AuthContext";

export default function AppProviders({ children }) {
    return (
        <QueryClientProvider client={queryClient}>
            <BrowserRouter>
                <AuthProvider>

                    {children}

                    <Toaster
                        position="top-right"
                        reverseOrder={false}
                    />

                </AuthProvider>
            </BrowserRouter>
        </QueryClientProvider>
    );
}