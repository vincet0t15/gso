export interface DeleteRequest {
    id: number;
    status: 'pending' | 'approved' | 'rejected';
    requested_by: number;
    created_at: string;
}

export interface Unit {
    id: number;
    name: string;
    abbreviation?: string;
    description?: string;
    created_by: number;
    deleteRequest?: DeleteRequest | null;
}

export type UnitCreateRequest = Omit<Unit, 'id' | 'created_by' | 'deleteRequest'>;
