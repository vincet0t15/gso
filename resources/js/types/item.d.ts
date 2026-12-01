export interface BundleComponent {
    id: number;
    name: string;
    pivot?: { quantity: number };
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
    created_by: number;
    brand?: { id: number; name: string } | null;
    model?: { id: number; name: string } | null;
    category?: { id: number; name: string } | null;
    classification?: { id: number; name: string } | null;
    unit?: { id: number; name: string; abbreviation?: string } | null;
    bundle_components?: BundleComponent[];
    deleteRequest?: { id: number; status: string } | null;
}

export type ItemCreateRequest = Omit<
    Item,
    'id' | 'created_by' | 'brand' | 'model' | 'category' | 'classification' | 'unit' | 'bundle_components' | 'deleteRequest'
> & {
    bundle_components?: { component_item_id: number; quantity: number }[];
};
