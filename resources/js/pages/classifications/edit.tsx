import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogClose,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { Field } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import type { Classification, ClassificationCreateRequest } from '@/types/classification';
import { update } from '@/routes/classifications';
import { useForm } from '@inertiajs/react';
import type { ChangeEventHandler, FormEventHandler } from 'react';
import { toast } from 'sonner';

interface EditClassificationDialogProps {
    isOpen: boolean;
    onClose: () => void;
    Classification: Classification;
}
export function EditClassificationDialog({ isOpen, onClose, Classification }: EditClassificationDialogProps) {
    const { data, setData, put, reset, errors, processing } = useForm<ClassificationCreateRequest>({
        name: Classification.name,
        description: Classification.description,
    });

    const onChangeInput: ChangeEventHandler<HTMLInputElement> = (e) => {
        setData({ ...data, [e.target.name]: e.target.value });
    };

    const onSubmit: FormEventHandler = (e) => {
        e.preventDefault();
        put(update.url(Classification.id), {
            onSuccess: () => {
                toast.success('Classification updated successfully.');
                onClose();
                reset();
            },
        });
    };
    return (
        <Dialog open={isOpen} onOpenChange={onClose}>
            <DialogContent className="sm:max-w-sm rounded-md">
                <form onSubmit={onSubmit}>
                    <DialogHeader className="mb-4">
                        <DialogTitle>Edit Classification</DialogTitle>
                        <DialogDescription className="text-xs">
                            Update the Classification details by providing the required information. This will update the system records.
                        </DialogDescription>
                    </DialogHeader>
                    <div>
                        <Field>
                            <Label htmlFor="name-1">Name</Label>
                            <Input name="name" placeholder="e.g. Classification of the Municipal Mayor" onChange={onChangeInput} value={data.name} />
                            <span className="text-orange-600">{errors.name}</span>
                        </Field>
                        <Field>
                            <Label htmlFor="description-1">Description</Label>
                            <Textarea name="description" placeholder="Enter description (optional)" onChange={(e) => setData('description', e.target.value)} value={data.description} />
                            <span className="text-orange-600">{errors.description}</span>
                        </Field>
                    </div>
                    <DialogFooter>
                        <DialogClose asChild>
                            <Button variant="outline">Cancel</Button>
                        </DialogClose>
                        <Button type="submit">Update Classification</Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
}

