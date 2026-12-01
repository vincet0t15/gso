import { Head } from '@inertiajs/react';
import type { PropertyIssuance } from '@/types/issuance';

interface Props {
    issuance: PropertyIssuance;
}

export default function PrintIssuance({ issuance }: Props) {
    const p = issuance.items?.[0]?.property;
    const total = (issuance.items ?? []).reduce((sum, it) => {
        const prop = it.property;
        const amt = prop?.acquisition_cost != null ? Number(prop.acquisition_cost) * (it.quantity ?? 1) : 0;
        return sum + amt;
    }, 0);

    const handlePrint = () => window.print();

    return (
        <>
            <Head title={`Print ${issuance.document_number}`} />
            <div className="min-h-screen bg-white p-4 text-black print:p-0">
                <div className="mx-auto max-w-[800px] print:max-w-none">
                    <div className="flex justify-end gap-2 mb-4 print:hidden">
                        <button onClick={handlePrint} className="rounded border px-3 py-1 text-sm">Print</button>
                    </div>

                    <div className="border border-black">
                        {/* Header */}
                        <div className="grid grid-cols-3 border-b border-black">
                            <div className="col-span-2 p-2 text-xs">
                                <div className="font-bold">Entity Name: <span className="font-normal">{issuance.entity_name || '—'}</span></div>
                                <div className="font-bold">Fund Cluster: <span className="font-normal">{issuance.fund_cluster || '—'}</span></div>
                            </div>
                            <div className="p-2 text-xs">
                                <div className="font-bold">Date: <span className="font-normal">{issuance.issued_at ? String(issuance.issued_at).slice(0, 10) : ''}</span></div>
                                <div className="font-bold">{issuance.document_type} No.: <span className="font-normal">{issuance.document_number}</span></div>
                            </div>
                        </div>

                        <div className="p-2 text-center font-bold text-sm border-b border-black">
                            PROPERTY ACKNOWLEDGMENT RECEIPT
                        </div>

                        {/* Signature block */}
                        <div className="grid grid-cols-2 border-b border-black text-xs">
                            <div className="border-r border-black p-2">
                                <div className="font-bold">Issued by:</div>
                                <div className="mt-6 border-b border-black" />
                                <div className="mt-1">Signature Over Printed Name</div>
                                <div className="mt-2">Position/Office: {issuance.pmd_position || 'Property/Supply Custodian'}</div>
                                <div>Date: {issuance.issued_at ? String(issuance.issued_at).slice(0, 10) : ''}</div>
                            </div>
                            <div className="p-2">
                                <div className="font-bold">Received by: (Accountable Personnel)</div>
                                <div className="mt-6 border-b border-black" />
                                <div className="mt-1">{issuance.accountable_officer}</div>
                                <div className="mt-2">Position/Office: {issuance.office?.name ?? '—'}</div>
                                <div>Date: {issuance.issued_at ? String(issuance.issued_at).slice(0, 10) : ''}</div>
                            </div>
                        </div>

                        {/* Table */}
                        <table className="w-full border-collapse text-xs">
                            <thead>
                                <tr>
                                    <th className="border border-black p-1 w-12">Qty</th>
                                    <th className="border border-black p-1 w-16">Unit</th>
                                    <th className="border border-black p-1">Description</th>
                                    <th className="border border-black p-1 w-28">Property Number</th>
                                    <th className="border border-black p-1 w-24">Date Acquired</th>
                                    <th className="border border-black p-1 w-24">Amount</th>
                                </tr>
                            </thead>
                            <tbody>
                                {(issuance.items ?? []).map((it, idx) => {
                                    const prop = it.property;
                                    const amt = prop?.acquisition_cost != null ? Number(prop.acquisition_cost) * (it.quantity ?? 1) : 0;
                                    return (
                                        <tr key={it.id ?? idx}>
                                            <td className="border border-black p-1 text-center">{it.quantity ?? 1}</td>
                                            <td className="border border-black p-1 text-center">{prop?.item?.unit?.abbreviation ?? prop?.item?.unit?.name ?? prop?.unit?.abbreviation ?? prop?.unit?.name ?? 'Unit'}</td>
                                            <td className="border border-black p-1">
                                                {prop?.item?.name ?? '—'}
                                                {prop?.description ? <div className="text-[10px]">{prop.description}</div> : null}
                                            </td>
                                            <td className="border border-black p-1 text-center">{prop?.property_number ?? '—'}</td>
                                            <td className="border border-black p-1 text-center">{prop?.acquisition_date ? String(prop.acquisition_date).slice(0, 10) : '—'}</td>
                                            <td className="border border-black p-1 text-right">{amt.toLocaleString(undefined, { minimumFractionDigits: 2 })}</td>
                                        </tr>
                                    );
                                })}
                                <tr>
                                    <td colSpan={5} className="border border-black p-1 text-right font-bold">Total</td>
                                    <td className="border border-black p-1 text-right font-bold">
                                        {(issuance.items ?? []).reduce((sum, it) => {
                                            const prop = it.property;
                                            const amt = prop?.acquisition_cost != null ? Number(prop.acquisition_cost) * (it.quantity ?? 1) : 0;
                                            return sum + amt;
                                        }, 0).toLocaleString(undefined, { minimumFractionDigits: 2 })}
                                    </td>
                                </tr>
                            </tbody>
                        </table>

                        {/* Footer */}
                        <div className="grid grid-cols-2 border-t border-black text-xs">
                            <div className="p-2">
                                <div className="font-bold">FOR NEW PROPERTY ACCOUNTABILITY</div>
                                <div className="mt-4">Amount: {total.toLocaleString(undefined, { minimumFractionDigits: 2 })}</div>
                            </div>
                            <div className="p-2">
                                <div className="font-bold">PMD Authorized Representative:</div>
                                <div className="mt-6 border-b border-black" />
                                <div>{issuance.pmd_representative || '________________________'}</div>
                                <div>{issuance.pmd_position || ''}</div>
                                <div>Date: {issuance.issued_at ? String(issuance.issued_at).slice(0, 10) : ''}</div>
                            </div>
                        </div>

                        {issuance.remarks && (
                            <div className="border-t border-black p-2 text-xs">
                                <span className="font-bold">Remarks:</span> {issuance.remarks}
                            </div>
                        )}
                    </div>

                    {/* Instructions */}
                </div>
            </div>
            <style>{`
                @media print {
                    body { margin: 0; }
                    .print\\:hidden { display: none !important; }
                }
            `}</style>
        </>
    );
}
