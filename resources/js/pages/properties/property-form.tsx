import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { CustomComboBox } from '@/components/CustomComboBox';
import { Link, useForm } from '@inertiajs/react';
import { toast } from 'sonner';
import { useState } from 'react';
import type { Property, PropertyFormRequest, PropertyItemSummary, PropertyOption } from '@/types/property';
import { index } from '@/routes/properties';
import { ItemPickerDialog } from './item-picker-dialog';

type FormData = Omit<PropertyFormRequest, 'office_id' | 'accountable_officer'>;

interface Props {
    property?: Property;
    suggestedNumber?: string;
    classifications: { id: number; name: string }[];
    statuses: PropertyOption[];
    acquisitionModes: PropertyOption[];
}

const toOptions = (arr: { id: number; name: string; code?: string | null }[]) =>
    arr.map((x) => ({ value: String(x.id), label: x.code ? `${x.name} (${x.code})` : x.name }));

export function PropertyForm({ property, suggestedNumber, classifications, statuses, acquisitionModes }: Props) {
    const isEdit = !!property;

    const { data, setData, post, put, processing, errors, transform } = useForm<FormData>({
        item_id: property?.item_id ?? null,
        property_number: property?.property_number ?? suggestedNumber ?? '',
        serial_number: property?.serial_number ?? '',
        classification_id: property?.classification_id ?? null,
        description: property?.description ?? '',
        acquisition_date: property?.acquisition_date ? String(property.acquisition_date).slice(0, 10) : '',
        acquisition_cost: property?.acquisition_cost ?? '',
        acquisition_mode: property?.acquisition_mode ?? 'purchase',
        fund_source: property?.fund_source ?? '',
        po_number: property?.po_number ?? '',
        dr_number: property?.dr_number ?? '',
        invoice_number: property?.invoice_number ?? '',
        supplier: property?.supplier ?? '',
        useful_life: property?.useful_life ?? null,
        status: property?.status ?? 'serviceable',
        remarks: property?.remarks ?? '',
    } as PropertyFormRequest);

    const [selectedItem, setSelectedItem] = useState<PropertyItemSummary | null>(property?.item ?? null);
    const [openItemDialog, setOpenItemDialog] = useState(false);
    const [classificationValue, setClassificationValue] = useState<string | null>(property?.classification_id ? String(property.classification_id) : null);
    const [statusValue, setStatusValue] = useState<string | null>(property?.status ?? 'serviceable');
    const [modeValue, setModeValue] = useState<string | null>(property?.acquisition_mode ?? 'purchase');

    const selectItem = (item: PropertyItemSummary) => {
        setSelectedItem(item);
        setData('item_id', item.id);
        if (item.classification_id) {
            setData('classification_id', item.classification_id);
            setClassificationValue(String(item.classification_id));
        }
        if (!data.description && item.description) {
            setData('description', item.description);
        }
    };

    const submit = (e: React.FormEvent) => {
        e.preventDefault();

        transform((payload) => ({
            ...payload,
            property_number: payload.property_number || null,
            serial_number: payload.serial_number || null,
            description: payload.description || null,
            acquisition_date: payload.acquisition_date || null,
            acquisition_cost: payload.acquisition_cost === '' ? null : payload.acquisition_cost,
            fund_source: payload.fund_source || null,
            po_number: payload.po_number || null,
            dr_number: payload.dr_number || null,
            invoice_number: payload.invoice_number || null,
            supplier: payload.supplier || null,
            useful_life: payload.useful_life === null || payload.useful_life === ('' as unknown) ? null : payload.useful_life,
            remarks: payload.remarks || null,
        }));

        const options = {
            onSuccess: () => toast.success(isEdit ? 'Property updated successfully.' : 'Property registered successfully.'),
            onError: (errs: Record<string, string>) => {
                const msg = Object.values(errs).flat().join(', ');
                toast.error(msg || 'Please check the form.');
            },
        };

        if (isEdit && property) {
            put(`/properties/${property.id}`, options);
        } else {
            post('/properties', options);
        }
    };

    return (
        <form onSubmit={submit} className="grid gap-4 md:grid-cols-2">
            {/* Catalog item */}
            <div className="grid gap-2 md:col-span-2">
                <Label>Catalog Item</Label>
                <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
                    <Button type="button" variant="outline" onClick={() => setOpenItemDialog(true)}>
                        {selectedItem ? 'Change Item' : 'Select Item'}
                    </Button>
                    {selectedItem ? (
                        <div className="rounded-md border px-3 py-2 text-sm">
                            <div className="font-medium">{selectedItem.name}</div>
                            <div className="text-xs text-muted-foreground">
                                {[selectedItem.classification?.name, selectedItem.category?.name, selectedItem.unit?.abbreviation ?? selectedItem.unit?.name]
                                    .filter(Boolean)
                                    .join(' · ')}
                            </div>
                        </div>
                    ) : (
                        <span className="text-sm text-muted-foreground">No item selected. Choose from the item catalog.</span>
                    )}
                </div>
                {errors.item_id && <span className="text-orange-600">{errors.item_id}</span>}
            </div>

            <div className="grid gap-2">
                <Label htmlFor="property_number">Property Number</Label>
                <Input
                    id="property_number"
                    placeholder="Auto-generated if left blank"
                    value={data.property_number ?? ''}
                    onChange={(e) => setData('property_number', e.target.value)}
                />
                {errors.property_number && <span className="text-orange-600">{errors.property_number}</span>}
            </div>

            <div className="grid gap-2">
                <Label htmlFor="serial_number">Serial Number</Label>
                <Input
                    id="serial_number"
                    placeholder="e.g. SN-2026-000123"
                    value={data.serial_number ?? ''}
                    onChange={(e) => setData('serial_number', e.target.value)}
                />
                {errors.serial_number && <span className="text-orange-600">{errors.serial_number}</span>}
            </div>

            <div className="grid gap-2">
                <Label>Classification</Label>
                <CustomComboBox
                    items={toOptions(classifications)}
                    placeholder="Select classification"
                    value={classificationValue}
                    onSelect={(v) => {
                        setClassificationValue(v);
                        setData('classification_id', v ? Number(v) : null);
                    }}
                    showClear
                />
                {errors.classification_id && <span className="text-orange-600">{errors.classification_id}</span>}
            </div>

            <div className="grid gap-2">
                <Label>Status</Label>
                <CustomComboBox
                    items={statuses}
                    placeholder="Select status"
                    value={statusValue}
                    onSelect={(v) => {
                        setStatusValue(v);
                        setData('status', v ?? 'serviceable');
                    }}
                />
                {errors.status && <span className="text-orange-600">{errors.status}</span>}
            </div>

            <div className="grid gap-2 md:col-span-2">
                <Label htmlFor="description">Description</Label>
                <Textarea
                    id="description"
                    placeholder="Property description/specs"
                    value={data.description ?? ''}
                    onChange={(e) => setData('description', e.target.value)}
                />
                {errors.description && <span className="text-orange-600">{errors.description}</span>}
            </div>

            <div className="grid gap-2 md:col-span-2 mt-2">
                <p className="text-sm font-semibold text-muted-foreground">Acquisition</p>
            </div>

            <div className="grid gap-2">
                <Label htmlFor="acquisition_date">Date Acquired</Label>
                <Input
                    id="acquisition_date"
                    type="date"
                    value={data.acquisition_date ?? ''}
                    onChange={(e) => setData('acquisition_date', e.target.value)}
                />
                {errors.acquisition_date && <span className="text-orange-600">{errors.acquisition_date}</span>}
            </div>

            <div className="grid gap-2">
                <Label htmlFor="acquisition_cost">Acquisition Cost</Label>
                <Input
                    id="acquisition_cost"
                    type="number"
                    step="0.01"
                    min="0"
                    placeholder="0.00"
                    value={data.acquisition_cost ?? ''}
                    onChange={(e) => setData('acquisition_cost', e.target.value)}
                />
                {errors.acquisition_cost && <span className="text-orange-600">{errors.acquisition_cost}</span>}
            </div>

            <div className="grid gap-2">
                <Label>Acquisition Mode</Label>
                <CustomComboBox
                    items={acquisitionModes}
                    placeholder="Select mode"
                    value={modeValue}
                    onSelect={(v) => {
                        setModeValue(v);
                        setData('acquisition_mode', v ?? 'purchase');
                    }}
                />
                {errors.acquisition_mode && <span className="text-orange-600">{errors.acquisition_mode}</span>}
            </div>

            <div className="grid gap-2">
                <Label htmlFor="fund_source">Fund Source</Label>
                <Input
                    id="fund_source"
                    placeholder="e.g. General Fund - MOOE"
                    value={data.fund_source ?? ''}
                    onChange={(e) => setData('fund_source', e.target.value)}
                />
                {errors.fund_source && <span className="text-orange-600">{errors.fund_source}</span>}
            </div>

            <div className="grid gap-2">
                <Label htmlFor="po_number">PO Number</Label>
                <Input id="po_number" placeholder="Purchase Order No." value={data.po_number ?? ''} onChange={(e) => setData('po_number', e.target.value)} />
                {errors.po_number && <span className="text-orange-600">{errors.po_number}</span>}
            </div>

            <div className="grid gap-2">
                <Label htmlFor="dr_number">DR Number</Label>
                <Input id="dr_number" placeholder="Delivery Receipt No." value={data.dr_number ?? ''} onChange={(e) => setData('dr_number', e.target.value)} />
                {errors.dr_number && <span className="text-orange-600">{errors.dr_number}</span>}
            </div>

            <div className="grid gap-2">
                <Label htmlFor="invoice_number">Invoice Number</Label>
                <Input id="invoice_number" placeholder="Invoice No." value={data.invoice_number ?? ''} onChange={(e) => setData('invoice_number', e.target.value)} />
                {errors.invoice_number && <span className="text-orange-600">{errors.invoice_number}</span>}
            </div>

            <div className="grid gap-2">
                <Label htmlFor="supplier">Supplier</Label>
                <Input id="supplier" placeholder="Supplier / Dealer" value={data.supplier ?? ''} onChange={(e) => setData('supplier', e.target.value)} />
                {errors.supplier && <span className="text-orange-600">{errors.supplier}</span>}
            </div>

            <div className="grid gap-2">
                <Label htmlFor="useful_life">Useful Life (years)</Label>
                <Input
                    id="useful_life"
                    type="number"
                    min="1"
                    max="100"
                    placeholder="e.g. 5"
                    value={data.useful_life ?? ''}
                    onChange={(e) => setData('useful_life', e.target.value ? Number(e.target.value) : null)}
                />
                {errors.useful_life && <span className="text-orange-600">{errors.useful_life}</span>}
            </div>

            <div className="grid gap-2 md:col-span-2">
                <Label htmlFor="remarks">Remarks</Label>
                <Textarea id="remarks" placeholder="Optional remarks" value={data.remarks ?? ''} onChange={(e) => setData('remarks', e.target.value)} />
                {errors.remarks && <span className="text-orange-600">{errors.remarks}</span>}
            </div>

            <div className="flex gap-2 md:col-span-2">
                <Button type="submit" disabled={processing}>
                    {processing ? 'Saving...' : isEdit ? 'Update Property' : 'Register Property'}
                </Button>
                <Link href={index()} className="inline-flex items-center rounded-md border px-4 py-2 text-sm">
                    Cancel
                </Link>
            </div>

            <ItemPickerDialog open={openItemDialog} onOpenChange={setOpenItemDialog} onSelect={selectItem} />
        </form>
    );
}
