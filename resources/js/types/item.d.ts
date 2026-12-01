export interface BundleComponent {
    id: number;
    name: string;
    pivot?: { quantity: number };
}

export interface ItemImage {
    id: number;
    item_id: number;
    path: string;
    sort_order: number;
}

export interface ItemAttachment {
    id: number;
    item_id: number;
    path: string;
    original_name: string;
    mime_type?: string | null;
    size?: number | null;
}

export interface Item {
    id: number;
    name: string;
    brand_id?: number | null;
    model_id?: number | null;
    category_id?: number | null;
    classification_id?: number | null;
    unit_id?: number | null;
    description?: string | null;
    image?: string | null;
    is_bundle: boolean;
    is_active: boolean;
    deleted_at?: string | null;
    created_by: number;
    brand?: { id: number; name: string } | null;
    model?: { id: number; name: string } | null;
    category?: { id: number; name: string } | null;
    classification?: { id: number; name: string } | null;
    unit?: { id: number; name: string; abbreviation?: string } | null;
    bundle_components?: BundleComponent[];
    images?: ItemImage[];
    attachments?: ItemAttachment[];
    deleteRequest?: { id: number; status: string } | null;
}

export type ItemCreateRequest = Omit<
    Item,
    'id' | 'created_by' | 'brand' | 'model' | 'category' | 'classification' | 'unit' | 'bundle_components' | 'deleteRequest'
> & {
    bundle_components?: { component_item_id: number; quantity: number }[];
};
