import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { CustomComboBox } from '@/components/CustomComboBox';
import { Head, Link, useForm } from '@inertiajs/react';
import { toast } from 'sonner';
import type { PropertyIssuance, PropertyIssuanceFormRequest } from '@/types/issuance';
import { index, update } from '@/routes/issuances';
import { dashboard } from '@/routes';

interface Props {
    issuance: PropertyIssuance;
    offices: { id: number; name: string; code?: string | null }[];
}

export default function EditIssuance({ issuance, offices }: Props) {
    const { data, setData, put, processing, errors } = useForm<PropertyIssuanceFormRequest>({
        office_id: issuance.office_id ?? null,
        document_type: issuance.document_type,
        document_number: issuance.document_number,
        issued_at: issuance.issued_at ? String(issuance.issued_at).slice(0, 10) : '',
        accountable_officer: issuance.accountable_officer,
        fund_cluster: issuance.fund_cluster ?? '',
        entity_name: issuance.entity_name ?? '',
        pmd_representative: issuance.pmd_representative ?? '',
        pmd_position: issuance.pmd_position ?? '',
        remarks: issuance.remarks ?? '',
    } as PropertyIssuanceFormRequest);

    const submit = (e: React.FormEvent) => {
        e.preventDefault();
        put(`/issuances/${issuance.id}`, {
            onSuccess: () => toast.success('Issuance updated successfully.'),
            onError: (errs) => {
                const msg = Object.values(errs).flat().join(', ');
                toast.error(msg || 'Please check the form.');
            },
        });
    };

    return (
        <>
            <Head title={`Edit ${issuance.document_number}`} />
            <div className="flex h-full w-full flex-1 flex-col gap-4 rounded-xl p-4">
                <div>
                    <h1 className="text-2xl font-bold">Edit Issuance</h1>
                    <p className="text-sm text-muted-foreground">{issuance.document_number} · {issuance.items?.length ?? 0} propert{(issuance.items?.length ?? 0) === 1 ? 'y' : 'ies'}</p>
                </div>
                <form onSubmit={submit} className="grid gap-4 md:grid-cols-2">
                    <div className="grid gap-2">
                        <Label htmlFor="document_type">Document Type</Label>
                        <CustomComboBox
                            items={[{ value: 'PAR', label: 'PAR (PPE)' }, { value: 'ICS', label: 'ICS (Semi-Expendable)' }]}
                            placeholder="Select type"
                            value={data.document_type}
                            onSelect={(v) => setData('document_type', (v as 'PAR' | 'ICS') ?? 'PAR')}
                        />
                        {errors.document_type && <span className="text-orange-600">{errors.document_type}</span>}
                    </div>
                    <div className="grid gap-2">
                        <Label htmlFor="document_number">Document Number</Label>
                        <Input id="document_number" value={data.document_number ?? ''} onChange={(e) => setData('document_number', e.target.value)} />
                        {errors.document_number && <span className="text-orange-600">{errors.document_number}</span>}
                    </div>
                    <div className="grid gap-2">
                        <Label htmlFor="issued_at">Date Issued</Label>
                        <Input id="issued_at" type="date" value={data.issued_at ? String(data.issued_at).slice(0, 10) : ''} onChange={(e) => setData('issued_at', e.target.value)} />
                        {errors.issued_at && <span className="text-orange-600">{errors.issued_at}</span>}
                    </div>
                    <div className="grid gap-2">
                        <Label>Office</Label>
                        <CustomComboBox
                            items={offices.map((o) => ({ value: String(o.id), label: o.name }))}
                            placeholder="Select office"
                            value={data.office_id ? String(data.office_id) : null}
                            onSelect={(v) => setData('office_id', v ? Number(v) : null)}
                            showClear
                        />
                        {errors.office_id && <span className="text-orange-600">{errors.office_id}</span>}
                    </div>
                    <div className="grid gap-2">
                        <Label htmlFor="accountable_officer">Accountable Officer</Label>
                        <Input id="accountable_officer" value={data.accountable_officer ?? ''} onChange={(e) => setData('accountable_officer', e.target.value)} />
                        {errors.accountable_officer && <span className="text-orange-600">{errors.accountable_officer}</span>}
                    </div>
                    <div className="grid gap-2">
                        <Label htmlFor="entity_name">Entity Name</Label>
                        <Input id="entity_name" value={data.entity_name ?? ''} onChange={(e) => setData('entity_name', e.target.value)} />
                    </div>
                    <div className="grid gap-2">
                        <Label htmlFor="fund_cluster">Fund Cluster</Label>
                        <Input id="fund_cluster" value={data.fund_cluster ?? ''} onChange={(e) => setData('fund_cluster', e.target.value)} />
                    </div>
                    <div className="grid gap-2">
                        <Label htmlFor="pmd_representative">PMD Authorized Representative</Label>
                        <Input id="pmd_representative" value={data.pmd_representative ?? ''} onChange={(e) => setData('pmd_representative', e.target.value)} />
                    </div>
                    <div className="grid gap-2">
                        <Label htmlFor="pmd_position">Position/Office (PMD)</Label>
                        <Input id="pmd_position" value={data.pmd_position ?? ''} onChange={(e) => setData('pmd_position', e.target.value)} />
                    </div>
                    <div className="grid gap-2 md:col-span-2">
                        <Label htmlFor="remarks">Remarks</Label>
                        <Textarea id="remarks" value={data.remarks ?? ''} onChange={(e) => setData('remarks', e.target.value)} />
                    </div>
                    <div className="flex gap-2 md:col-span-2">
                        <Button type="submit" disabled={processing}>Update</Button>
                        <Link href={index()} className="inline-flex items-center rounded-md border px-4 py-2 text-sm">Cancel</Link>
                    </div>
                </form>
            </div>
        </>
    );
}

EditIssuance.layout = {
    breadcrumbs: [
        { title: 'Dashboard', href: dashboard() },
        { title: 'Issuances', href: index() },
        { title: 'Edit', href: index() },
    ],
};
