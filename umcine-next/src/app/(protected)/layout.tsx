"use client";

import { useEffect, useSyncExternalStore } from "react";
import { useRouter } from "next/navigation";
import { useAuthStore } from "../../stores/auth-store";

const subscribe = () => () => {};

export default function ProtectedLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    const router = useRouter();
    const accessToken = useAuthStore((state) => state.accessToken);
    const isClient = useSyncExternalStore(
        subscribe,
        () => true,
        () => false,
    );

    useEffect(() => {
        if (isClient && !accessToken) {
            router.replace("/login");
        }
    }, [isClient, accessToken, router]);

    if (!isClient || !accessToken) return null;

    return <>{children}</>;
}