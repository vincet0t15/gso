import { Head } from '@inertiajs/react';
import { dashboard } from '@/routes';
import { index } from '@/routes/properties';
import type { PropertyOption } from '@/types/property';
import { PropertyForm } from './property-form';

interface Props {
    suggestedNumber: string;
    classifications: { id: number; name: string }[];
    statuses: PropertyOption[];
    acquisitionModes: PropertyOption[];
}

export default function CreateProperty({ suggestedNumber, classifications, statuses, acquisitionModes }: Props) {
    return (
        <>
            <Head title="Register Property" />
            <div className="flex h-full w-full flex-1 flex-col gap-4 rounded-xl p-4">
                <div>
                    <h1 className="text-2xl font-bold">Register Property</h1>
                    <p className="text-sm text-muted-foreground">Register a received item as accountable LGU property with a property number.</p>
                </div>
                <PropertyForm
                    suggestedNumber={suggestedNumber}
                    classifications={classifications}
                    statuses={statuses}
                    acquisitionModes={acquisitionModes}
                />
            </div>
        </>
    );
}

CreateProperty.layout = {
    breadcrumbs: [
        { title: 'Dashboard', href: dashboard() },
        { title: 'Properties', href: index() },
        { title: 'Register', href: index() },
    ],
};
