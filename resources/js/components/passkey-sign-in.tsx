// toggle:passkeys:file
import { usePasskeyVerify } from '@laravel/passkeys/react';
import { useRef, useState } from 'react';
import { Button } from '@/components/ui/button';

export function PasskeySignIn() {
    const manualAttempt = useRef(false);
    const [failed, setFailed] = useState(false);
    const passkey = usePasskeyVerify({
        autofill: true,
        onSuccess: result => {
            if (result.redirect) window.location.assign(result.redirect);
        },
        onError: () => {
            if (manualAttempt.current) setFailed(true);
        },
    });

    if (!passkey.isSupported) return null;

    return (
        <div className="mt-4 space-y-2">
            <Button
                type="button"
                variant="outline"
                disabled={passkey.isLoading}
                onClick={() => {
                    setFailed(false);
                    manualAttempt.current = true;
                    void passkey.verify().finally(() => {
                        manualAttempt.current = false;
                    });
                }}
            >
                Sign in with a passkey
            </Button>
            {failed && <p role="alert">Could not sign in with that passkey. Try again or use an email link.</p>}
        </div>
    );
}
