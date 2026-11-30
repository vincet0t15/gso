export interface DeleteRequest {
    id: number;
    status: 'pending' | 'approved' | 'rejected';
    requested_by: number;
    created_at: string;
}

export interface Classification {
    id: number;
    name: string;
    description?: string;
    created_by: number;
    deleteRequest?: DeleteRequest | null;
}

export type ClassificationCreateRequest = Omit<Classification, 'id' | 'created_by' | 'deleteRequest'>;
