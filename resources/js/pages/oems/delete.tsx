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
import { destroy } from '@/routes/oems';
import { useForm } from '@inertiajs/react';

import type { Oem } from '@/types/oem';
import { toast } from 'sonner';

interface DeleteOemDialogProps {
    isOpen: boolean;
    onClose: () => void;
    Oem: Oem;
}

export function DeleteOemDialog({ isOpen, onClose, Oem }: DeleteOemDialogProps) {
    const { delete: destroyRequest, processing, reset } = useForm({});

    const onSubmit = () => {
        destroyRequest(destroy.url(Oem.id), {
            onSuccess: () => {
                toast.success('Oem deleted successfully.');
                reset();
                onClose();
            },
            onError: (errors) => {
                const errorMessage = (errors && Object.values(errors).flat().join(', ')) || 'Failed to delete Oem';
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
                        This action cannot be undone. This will permanently delete the Oem <span className="font-bold">{Oem.name}</span>{' '}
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


