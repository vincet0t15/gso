export interface PropertyItemSummary {
    id: number;
    name: string;
    description?: string | null;
    classification_id?: number | null;
    classification?: { id: number; name: string } | null;
    category?: { id: number; name: string } | null;
    unit?: { id: number; name: string; abbreviation?: string } | null;
    brand?: { id: number; name: string } | null;
    model?: { id: number; name: string } | null;
}

export interface Property {
    id: number;
    property_number: string;
    serial_number?: string | null;
    item_id: number;
    classification_id?: number | null;
    description?: string | null;
    acquisition_date?: string | null;
    acquisition_cost?: string | number | null;
    acquisition_mode: string;
    fund_source?: string | null;
    po_number?: string | null;
    dr_number?: string | null;
    invoice_number?: string | null;
    supplier?: string | null;
    useful_life?: number | null;
    status: string;
    remarks?: string | null;
    status_label?: string;
    document_type?: 'PAR' | 'ICS';
    item?: PropertyItemSummary | null;
    classification?: { id: number; name: string } | null;
    created_at?: string | null;
    updated_at?: string | null;
}

export type PropertyFormRequest = Omit<
    Property,
    'id' | 'item' | 'classification' | 'status_label' | 'document_type' | 'created_at' | 'updated_at'
>;

export interface PropertyOption {
    value: string;
    label: string;
}
