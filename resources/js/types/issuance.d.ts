export interface PropertyIssuanceItem {
    id: number;
    issuance_id: number;
    property_id: number;
    quantity: number;
    remarks?: string | null;
    property?: {
        id: number;
        property_number: string;
        description?: string | null;
        item?: { id: number; name: string; unit?: { id: number; name: string; abbreviation?: string } | null } | null;
        classification?: { id: number; name: string } | null;
        unit?: { id: number; name: string; abbreviation?: string } | null;
        acquisition_date?: string | null;
        acquisition_cost?: string | number | null;
    } | null;
}

export interface PropertyIssuance {
    id: number;
    office_id?: number | null;
    document_type: 'PAR' | 'ICS';
    document_number: string;
    issued_at: string;
    accountable_officer: string;
    fund_cluster?: string | null;
    entity_name?: string | null;
    pmd_representative?: string | null;
    pmd_position?: string | null;
    remarks?: string | null;
    issued_by?: number | null;
    created_by?: number | null;
    cancelled_at?: string | null;
    cancellation_reason?: string | null;
    items?: PropertyIssuanceItem[];
    office?: { id: number; name: string; code?: string | null } | null;
    issuedBy?: { id: number; name: string } | null;
    created_at?: string | null;
    updated_at?: string | null;
}

export type PropertyIssuanceFormRequest = Omit<
    PropertyIssuance,
    'id' | 'items' | 'office' | 'issuedBy' | 'created_at' | 'updated_at' | 'cancelled_at' | 'cancellation_reason'
> & {
    property_ids?: number[];
};
