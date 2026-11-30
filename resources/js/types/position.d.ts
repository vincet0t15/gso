export interface DeleteRequest {
    id: number;
    status: 'pending' | 'approved' | 'rejected';
    requested_by: number;
    created_at: string;
}

export interface Position {
    id: number;
    name: string;
    description?: string;
    created_by: number;
    deleteRequest?: DeleteRequest | null;
}

export type PositionCreateRequest = Omit<Position, 'id' | 'created_by' | 'deleteRequest'>;

