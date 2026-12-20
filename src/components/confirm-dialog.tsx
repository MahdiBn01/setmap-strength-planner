import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";

interface ConfirmDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  text: string;
  confirmLabel: string;
  cancelLabel: string;
  onConfirm: () => void;
}

export function ConfirmDialog(props: ConfirmDialogProps) {
  return (
    <AlertDialog open={props.open} onOpenChange={props.onOpenChange}>
      <AlertDialogContent className="max-w-[21rem] rounded-2xl border-border bg-card">
        <AlertDialogHeader className="text-right sm:text-right">
          <AlertDialogTitle>{props.title}</AlertDialogTitle>
          <AlertDialogDescription className="leading-6">{props.text}</AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter className="flex-col gap-2 sm:flex-col sm:space-x-0">
          <AlertDialogAction
            onClick={props.onConfirm}
            className="h-12 rounded-2xl bg-destructive text-base text-destructive-foreground hover:bg-destructive/90"
          >
            {props.confirmLabel}
          </AlertDialogAction>
          <AlertDialogCancel className="mt-0 h-12 rounded-2xl border-border bg-transparent text-base">
            {props.cancelLabel}
          </AlertDialogCancel>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
