export interface DeleteRequest {
    id: number;
    status: 'pending' | 'approved' | 'rejected';
    requested_by: number;
    created_at: string;
}

export interface Brand {
    id: number;
    name: string;
    description?: string;
    created_by: number;
    deleteRequest?: DeleteRequest | null;
}

export type BrandCreateRequest = Omit<Brand, 'id' | 'created_by' | 'deleteRequest'>;

