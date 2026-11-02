import { toast as sonnerToast } from 'sonner';

const TOAST_HOLD_MS = 5200;
const TOAST_HOLD_DESTRUCTIVE_MS = 9000;

export type ToastArgs = {
  title?: string;
  description?: string;
  isDestructive?: boolean;
};

// Hook-free dispatcher: safe to call from form event handlers, promise callbacks
// and any other non-component scope. Renders through the Sonner toaster in App.tsx.
export const useToast = (props: ToastArgs) => {
  const destructive = props.isDestructive === true;
  sonnerToast(
    String(props.title ?? ''),
    {
      description: String(props.description ?? ''),
      duration: destructive ? TOAST_HOLD_DESTRUCTIVE_MS : TOAST_HOLD_MS,
      style: destructive
        ? { background: 'hsl(var(--destructive))', color: 'hsl(var(--destructive-foreground))' }
        : undefined,
    },
  );
};

export const toast = useToast;
