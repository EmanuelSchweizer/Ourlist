import { useSession } from "next-auth/react";
import { useId, useState } from "react";
import { Button } from "@/components/ui/Button";
import { DeleteAccountModal } from "./DeleteAccountModal";

export const DangerArea = () => {
    const { data: session } = useSession();
    const [isConfirming, setIsConfirming] = useState(false);
    const titleId = useId();
    const email = session?.user?.email;

    // Admin accounts, the shared demo admin among them, can't be deleted.
    if (!email || session.user.isAdmin) return null;

    return (
        <section aria-labelledby={titleId} className="flex flex-col gap-2 rounded-[18px] border border-danger/40 p-3">
            <h3 id={titleId} className="text-sm font-bold text-danger">Danger area</h3>
            <p className="text-sm text-muted">Deleting your account can&apos;t be undone.</p>
            <Button intent="danger" className="w-full justify-center" onPress={() => setIsConfirming(true)}>
                Delete account
            </Button>
            <DeleteAccountModal email={email} isOpen={isConfirming} setIsOpen={setIsConfirming} />
        </section>
    );
};
