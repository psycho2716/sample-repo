"use client";

import { useState, useEffect } from "react";
import { getFeatures } from "@/app/admin/actions";
import type { Feature } from "@/types";

export function useFeatures() {
    const [features, setFeatures] = useState<Feature[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        loadFeatures();
    }, []);

    const loadFeatures = async () => {
        try {
            setLoading(true);
            setError(null);
            const result = await getFeatures();
            if (result.success && result.data) {
                setFeatures(result.data);
            } else {
                setError(result.error || "Failed to load features");
            }
        } catch (err) {
            setError(err instanceof Error ? err.message : "Unknown error");
        } finally {
            setLoading(false);
        }
    };

    return { features, loading, error, refetch: loadFeatures };
}
