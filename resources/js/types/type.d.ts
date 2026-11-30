export interface DeleteRequest {
    id: number;
    status: 'pending' | 'approved' | 'rejected';
    requested_by: number;
    created_at: string;
}

export interface ItemType {
    id: number;
    name: string;
    description?: string;
    created_by: number;
    deleteRequest?: DeleteRequest | null;
}

export type ItemTypeCreateRequest = Omit<ItemType, 'id' | 'created_by' | 'deleteRequest'>;

