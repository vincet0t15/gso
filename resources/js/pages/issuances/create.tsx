import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { CustomComboBox } from '@/components/CustomComboBox';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import { Head, Link, useForm } from '@inertiajs/react';
import { FileText, Package, Search, User, Building2, Calendar, DollarSign, Trash2 } from 'lucide-react';
import { useState, useEffect } from 'react';
import { toast } from 'sonner';
import type { PropertyIssuance, PropertyIssuanceFormRequest } from '@/types/issuance';
import { index, store } from '@/routes/issuances';
import { dashboard } from '@/routes';

interface PropertyOption {
    id: number;
    property_number: string;
    name: string;
    classification?: string;
    unit?: string;
    acquisition_cost?: string | number | null;
    acquisition_date?: string | null;
}

interface Paginated<T> {
    data: T[];
    current_page: number;
    last_page: number;
}

interface Props {
    offices: { id: number; name: string; code?: string | null }[];
    suggestedNumber: string;
}

export default function CreateIssuance({ offices, suggestedNumber }: Props) {
    const [openPicker, setOpenPicker] = useState(false);
    const [selected, setSelected] = useState<PropertyOption[]>([]);

    const { data, setData, post, processing, errors } = useForm<PropertyIssuanceFormRequest>({
        property_ids: [],
        office_id: null,
        document_type: 'PAR',
        document_number: suggestedNumber,
        issued_at: new Date().toISOString().slice(0, 10),
        accountable_officer: '',
        fund_cluster: '',
        entity_name: '',
        pmd_representative: '',
        pmd_position: '',
        remarks: '',
    } as PropertyIssuanceFormRequest);

    // sync selected -> form
    useEffect(() => {
        setData('property_ids', selected.map((p) => p.id));
        if (selected.length > 0) {
            const types = new Set(selected.map((p) => (p.classification?.toLowerCase().includes('semi') ? 'ICS' : 'PAR')));
            if (types.size === 1) {
                setData('document_type', [...types][0] as 'PAR' | 'ICS');
            }
        }
    }, [selected]);

    const mixed = selected.length > 0 && new Set(selected.map((p) => (p.classification?.toLowerCase().includes('semi') ? 'ICS' : 'PAR'))).size > 1;

    const removeSelected = (id: number) => setSelected((prev) => prev.filter((p) => p.id !== id));

    const submit = (e: React.FormEvent) => {
        e.preventDefault();
        if (mixed) {
            toast.error('Cannot mix PPE and semi-expendable properties. Use separate issuances.');
            return;
        }
        post('/issuances', {
            onSuccess: () => toast.success('Properties issued successfully.'),
            onError: (errs) => {
                const msg = Object.values(errs).flat().join(', ');
                toast.error(msg || 'Please check the form.');
            },
        });
    };

    const isICS = data.document_type === 'ICS';

    return (
        <>
            <Head title="Issue Property (PAR/ICS)" />
            <div className="flex h-full w-full flex-1 flex-col gap-6 rounded-xl p-4">
                <div className="flex flex-col gap-1">
                    <h1 className="text-2xl font-bold">Issue Property (PAR/ICS)</h1>
                    <p className="text-sm text-muted-foreground">Issue one or more registered properties under a single document number.</p>
                </div>

                <form onSubmit={submit} className="grid gap-6">
                    {/* Property selection */}
                    <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2 text-base">
                                <Package className="h-4 w-4" /> Registered Properties
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-3">
                            <div className="flex items-center gap-2">
                                <Button type="button" variant="outline" onClick={() => setOpenPicker(true)}>
                                    Add Properties
                                </Button>
                                <span className="text-sm text-muted-foreground">{selected.length} selected</span>
                            </div>

                            {selected.length > 0 && (
                                <div className="space-y-2">
                                    {selected.map((p) => (
                                        <div key={p.id} className="flex items-center justify-between gap-2 rounded-lg border bg-muted/30 px-3 py-2 text-sm">
                                            <div>
                                                <div className="font-medium">{p.property_number}</div>
                                                <div className="text-xs text-muted-foreground">{[p.name, p.classification, p.unit].filter(Boolean).join(' · ')}</div>
                                            </div>
                                            <Button type="button" variant="ghost" size="icon" className="h-8 w-8 text-red-600" onClick={() => removeSelected(p.id)}>
                                                <Trash2 className="h-4 w-4" />
                                            </Button>
                                        </div>
                                    ))}
                                </div>
                            )}

                            {mixed && (
                                <div className="rounded-md border border-orange-300 bg-orange-50 p-2 text-sm text-orange-700">
                                    Cannot mix PPE and semi-expendable properties in one document. Remove some or use separate issuances.
                                </div>
                            )}
                            {errors.property_ids && <span className="text-orange-600 text-sm">{errors.property_ids}</span>}
                        </CardContent>
                    </Card>

                    {/* Issuance details */}
                    <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2 text-base">
                                <FileText className="h-4 w-4" /> Issuance Details
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="grid gap-4 md:grid-cols-2">
                            <div className="grid gap-2 md:col-span-2">
                                <Label>Document Type</Label>
                                <div className="flex gap-2">
                                    <Button
                                        type="button"
                                        variant={data.document_type === 'PAR' ? 'default' : 'outline'}
                                        onClick={() => setData('document_type', 'PAR')}
                                        className="flex-1"
                                        disabled={mixed}
                                    >
                                        PAR (PPE)
                                    </Button>
                                    <Button
                                        type="button"
                                        variant={data.document_type === 'ICS' ? 'default' : 'outline'}
                                        onClick={() => setData('document_type', 'ICS')}
                                        className="flex-1"
                                        disabled={mixed}
                                    >
                                        ICS (Semi-Expendable)
                                    </Button>
                                </div>
                                {errors.document_type && <span className="text-orange-600 text-sm">{errors.document_type}</span>}
                            </div>

                            <div className="grid gap-2">
                                <Label htmlFor="document_number">Document Number</Label>
                                <Input
                                    id="document_number"
                                    placeholder="Auto-generated if blank"
                                    value={data.document_number ?? ''}
                                    onChange={(e) => setData('document_number', e.target.value)}
                                />
                                <span className="text-xs text-muted-foreground">Leave blank to auto-generate ({isICS ? 'ICS' : 'PAR'}-YYYY-0001).</span>
                                {errors.document_number && <span className="text-orange-600 text-sm">{errors.document_number}</span>}
                            </div>

                            <div className="grid gap-2">
                                <Label htmlFor="issued_at" className="flex items-center gap-1">
                                    <Calendar className="h-3.5 w-3.5" /> Date Issued
                                </Label>
                                <Input
                                    id="issued_at"
                                    type="date"
                                    value={data.issued_at ? String(data.issued_at).slice(0, 10) : ''}
                                    onChange={(e) => setData('issued_at', e.target.value)}
                                />
                                {errors.issued_at && <span className="text-orange-600 text-sm">{errors.issued_at}</span>}
                            </div>

                            <div className="grid gap-2">
                                <Label className="flex items-center gap-1">
                                    <Building2 className="h-3.5 w-3.5" /> Office
                                </Label>
                                <CustomComboBox
                                    items={offices.map((o) => ({ value: String(o.id), label: o.name }))}
                                    placeholder="Select office"
                                    value={data.office_id ? String(data.office_id) : null}
                                    onSelect={(v) => setData('office_id', v ? Number(v) : null)}
                                    showClear
                                />
                                {errors.office_id && <span className="text-orange-600 text-sm">{errors.office_id}</span>}
                            </div>

                            <div className="grid gap-2">
                                <Label htmlFor="accountable_officer" className="flex items-center gap-1">
                                    <User className="h-3.5 w-3.5" /> Accountable Officer
                                </Label>
                                <Input
                                    id="accountable_officer"
                                    placeholder="e.g. Juan D. Dela Cruz"
                                    value={data.accountable_officer ?? ''}
                                    onChange={(e) => setData('accountable_officer', e.target.value)}
                                />
                                {errors.accountable_officer && <span className="text-orange-600 text-sm">{errors.accountable_officer}</span>}
                            </div>
                        </CardContent>
                    </Card>

                    {/* PAR form details */}
                    <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2 text-base">
                                <DollarSign className="h-4 w-4" /> PAR Form Details <span className="text-xs font-normal text-muted-foreground">(optional)</span>
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="grid gap-4 md:grid-cols-2">
                            <div className="grid gap-2">
                                <Label htmlFor="entity_name">Entity Name</Label>
                                <Input id="entity_name" placeholder="e.g. Municipality of ___" value={data.entity_name ?? ''} onChange={(e) => setData('entity_name', e.target.value)} />
                            </div>
                            <div className="grid gap-2">
                                <Label htmlFor="fund_cluster">Fund Cluster</Label>
                                <Input id="fund_cluster" placeholder="e.g. 01" value={data.fund_cluster ?? ''} onChange={(e) => setData('fund_cluster', e.target.value)} />
                            </div>
                            <div className="grid gap-2">
                                <Label htmlFor="pmd_representative">PMD Authorized Representative</Label>
                                <Input id="pmd_representative" placeholder="Name" value={data.pmd_representative ?? ''} onChange={(e) => setData('pmd_representative', e.target.value)} />
                            </div>
                            <div className="grid gap-2">
                                <Label htmlFor="pmd_position">Position/Office (PMD)</Label>
                                <Input id="pmd_position" placeholder="e.g. Property Officer" value={data.pmd_position ?? ''} onChange={(e) => setData('pmd_position', e.target.value)} />
                            </div>
                        </CardContent>
                    </Card>

                    {/* Remarks */}
                    <Card>
                        <CardHeader>
                            <CardTitle className="text-base">Remarks</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <Textarea id="remarks" placeholder="Optional remarks" value={data.remarks ?? ''} onChange={(e) => setData('remarks', e.target.value)} />
                        </CardContent>
                    </Card>

                    <div className="flex gap-2">
                        <Button type="submit" disabled={processing || selected.length === 0 || mixed}>
                            {processing ? 'Issuing...' : `Issue ${selected.length} Property${selected.length === 1 ? '' : 'ies'}`}
                        </Button>
                        <Link href={index()} className="inline-flex items-center rounded-md border px-4 py-2 text-sm">Cancel</Link>
                    </div>
                </form>

                <PropertyPickerDialog open={openPicker} onOpenChange={setOpenPicker} selectedIds={selected.map((p) => p.id)} onAdd={(items) => setSelected((prev) => {
                    const existing = new Set(prev.map((p) => p.id));
                    const toAdd = items.filter((i) => !existing.has(i.id));
                    return [...prev, ...toAdd];
                })} />
            </div>
        </>
    );
}

function PropertyPickerDialog({ open, onOpenChange, selectedIds, onAdd }: { open: boolean; onOpenChange: (v: boolean) => void; selectedIds: number[]; onAdd: (items: PropertyOption[]) => void }) {
    const [search, setSearch] = useState('');
    const [debounced, setDebounced] = useState('');
    const [page, setPage] = useState(1);
    const [loading, setLoading] = useState(false);
    const [result, setResult] = useState<Paginated<PropertyOption> | null>(null);
    const [checked, setChecked] = useState<Record<number, PropertyOption>>({});

    useEffect(() => {
        const t = setTimeout(() => setDebounced(search), 300);
        return () => clearTimeout(t);
    }, [search]);

    useEffect(() => setPage(1), [debounced, open]);

    useEffect(() => {
        if (!open) return;
        const controller = new AbortController();
        setLoading(true);
        const params = new URLSearchParams();
        params.set('page', String(page));
        if (debounced) params.set('search', debounced);
        fetch(`/issuances/property-options?${params.toString()}`, {
            headers: { Accept: 'application/json', 'X-Requested-With': 'XMLHttpRequest' },
            signal: controller.signal,
        })
            .then((r) => r.json())
            .then((d) => setResult(d))
            .catch((e) => { if (e.name !== 'AbortError') console.error(e); })
            .finally(() => setLoading(false));
        return () => controller.abort();
    }, [open, debounced, page]);

    const toggle = (p: PropertyOption, v: boolean) => {
        setChecked((prev) => {
            const next = { ...prev };
            if (v) next[p.id] = p;
            else delete next[p.id];
            return next;
        });
    };

    const handleAdd = () => {
        onAdd(Object.values(checked).filter((p) => !selectedIds.includes(p.id)));
        setChecked({});
        setSearch('');
        setDebounced('');
        setPage(1);
        onOpenChange(false);
    };

    return (
        <Dialog open={open} onOpenChange={(v) => { if (!v) { setChecked({}); setSearch(''); setDebounced(''); setPage(1); } onOpenChange(v); }}>
            <DialogContent className="sm:max-w-2xl">
                <DialogHeader>
                    <DialogTitle>Select Registered Properties</DialogTitle>
                    <DialogDescription>Only properties without an active issuance are shown. You can select multiple.</DialogDescription>
                </DialogHeader>
                <div className="relative">
                    <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                    <Input placeholder="Search property no. / item..." value={search} onChange={(e) => setSearch(e.target.value)} className="pl-9" />
                </div>
                <div className="max-h-80 space-y-1 overflow-y-auto rounded-md border p-2">
                    {loading && <p className="p-2 text-sm text-muted-foreground">Loading...</p>}
                    {!loading && (result?.data?.length ?? 0) === 0 && (
                        <p className="p-2 text-sm text-muted-foreground">No available properties.</p>
                    )}
                    {!loading && result?.data?.map((p) => {
                        const alreadySelected = selectedIds.includes(p.id);
                        return (
                            <label key={p.id} className={`flex items-center gap-2 rounded px-2 py-2 ${alreadySelected ? 'opacity-50' : 'hover:bg-muted cursor-pointer'}`}>
                                <Checkbox
                                    checked={alreadySelected || !!checked[p.id]}
                                    disabled={alreadySelected}
                                    onCheckedChange={(c) => toggle(p, !!c)}
                                />
                                <div className="flex flex-col">
                                    <span className="text-sm font-medium">{p.property_number}</span>
                                    <span className="text-xs text-muted-foreground">{[p.name, p.classification, p.unit].filter(Boolean).join(' · ')}</span>
                                </div>
                            </label>
                        );
                    })}
                </div>
                <div className="flex items-center justify-between text-sm">
                    <span className="text-muted-foreground">Page {result?.current_page ?? 1} of {result?.last_page ?? 1} · {Object.keys(checked).length} checked</span>
                    <div className="flex gap-2">
                        <Button type="button" variant="outline" size="sm" disabled={(result?.current_page ?? 1) <= 1} onClick={() => setPage((p) => p - 1)}>Prev</Button>
                        <Button type="button" variant="outline" size="sm" disabled={(result?.current_page ?? 1) >= (result?.last_page ?? 1)} onClick={() => setPage((p) => p + 1)}>Next</Button>
                    </div>
                </div>
                <DialogFooter>
                    <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
                    <Button type="button" onClick={handleAdd} disabled={Object.keys(checked).length === 0}>Add Selected</Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}

CreateIssuance.layout = {
    breadcrumbs: [
        { title: 'Dashboard', href: dashboard() },
        { title: 'Issuances', href: index() },
        { title: 'Issue', href: index() },
    ],
};
