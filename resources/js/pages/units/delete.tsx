import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { destroy } from '@/routes/units';
import { useForm } from '@inertiajs/react';

import type { Unit } from '@/types/unit';
import { toast } from 'sonner';

interface DeleteUnitDialogProps {
    isOpen: boolean;
    onClose: () => void;
    Unit: Unit;
}

export function DeleteUnitDialog({ isOpen, onClose, Unit }: DeleteUnitDialogProps) {
    const { delete: destroyRequest, processing, reset } = useForm({});

    const onSubmit = () => {
        destroyRequest(destroy.url(Unit.id), {
            onSuccess: () => {
                toast.success('Unit deleted successfully.');
                reset();
                onClose();
            },
            onError: (errors) => {
                const errorMessage = (errors && Object.values(errors).flat().join(', ')) || 'Failed to delete Unit';
                toast.error(errorMessage);
            },
        });
    };

    const handleOpenChange = (open: boolean) => {
        onClose();
        if (!open) reset();
    };

    return (
        <AlertDialog open={isOpen} onOpenChange={handleOpenChange}>
            <AlertDialogContent className="rounded-md">
                <AlertDialogHeader>
                    <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
                    <AlertDialogDescription>
                        This action cannot be undone. This will permanently delete the Unit <span className="font-bold">{Unit.name}</span>{' '}
                        from our servers.
                    </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                    <AlertDialogCancel disabled={processing}>Cancel</AlertDialogCancel>
                    <AlertDialogAction onClick={onSubmit} disabled={processing}>
                        {processing ? 'Deleting...' : 'Delete'}
                    </AlertDialogAction>
                </AlertDialogFooter>
            </AlertDialogContent>
        </AlertDialog>
    );
}

