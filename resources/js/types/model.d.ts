export interface DeleteRequest {
    id: number;
    status: 'pending' | 'approved' | 'rejected';
    requested_by: number;
    created_at: string;
}

export interface ItemModel {
    id: number;
    name: string;
    description?: string;
    created_by: number;
    deleteRequest?: DeleteRequest | null;
}

export type ItemModelCreateRequest = Omit<ItemModel, 'id' | 'created_by' | 'deleteRequest'>;

