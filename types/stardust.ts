export interface StardustBalance {
    id: string;
    ip_address: string;
    balance: number;
    total_earned: number;
    total_spent: number;
    last_transaction_at: string | null;
    created_at: string;
    updated_at: string;
}

export interface StardustTransaction {
    id: string;
    ip_address: string;
    transaction_type: "earned" | "spent" | "reset";
    amount: number;
    source: string | null;
    reference_id: string | null;
    balance_after: number;
    metadata: Record<string, unknown> | null;
    created_at: string;
}

export interface StardustBalanceResponse {
    success: boolean;
    balance?: number;
    totalEarned?: number;
    totalSpent?: number;
    recentTransactions?: StardustTransaction[];
    error?: string;
}

export interface AwardStardustRequest {
    amount: number;
    source: string;
    referenceId?: string;
}

export interface AwardStardustResponse {
    success: boolean;
    newBalance?: number;
    error?: string;
}

