// toggle:passkeys:file
import { router } from '@inertiajs/react';
import { usePasskeyRegister } from '@laravel/passkeys/react';
import { useRef, useState } from 'react';
import { Button } from '@/components/ui/button';
import type { AccountProps } from '@/generated/types';

export function AccountPasskeys({ passkeys }: Pick<AccountProps, 'passkeys'>) {
    const [name, setName] = useState('');
    const [failure, setFailure] = useState('');
    const [notice, setNotice] = useState('');
    const [updating, setUpdating] = useState(false);
    const addButton = useRef<HTMLButtonElement>(null);
    const registration = usePasskeyRegister({
        onSuccess: () => {
            setName('');
            setUpdating(true);
            router.reload({
                only: ['passkeys'],
                onSuccess: () => setNotice('Passkey added.'),
                onFinish: () => setUpdating(false),
            });
        },
        onError: () => setFailure('Could not add the passkey. Try again.'),
    });
    const busy = registration.isLoading || updating;

    function defaultName() {
        let number = passkeys.length + 1;
        while (passkeys.some(passkey => passkey.name === `Passkey ${number}`)) number++;
        return `Passkey ${number}`;
    }

    function remove(id: string) {
        setFailure('');
        setNotice('');
        setUpdating(true);
        router.delete(`/user/passkeys/${id}`, {
            preserveScroll: true,
            onSuccess: () => setNotice('Passkey removed.'),
            onError: () => setFailure('Could not remove the passkey. Try again.'),
            onFinish: () => {
                setUpdating(false);
                addButton.current?.focus();
            },
        });
    }

    return (
        <section
            aria-labelledby="passkeys"
            className="mt-8 max-w-lg space-y-4 rounded-lg border border-border bg-card p-5 text-card-foreground"
        >
            <h2 id="passkeys" className="text-xl font-semibold">
                Passkeys
            </h2>
            <p className="text-sm text-muted-foreground">
                Sign in using your fingerprint, face or screen lock instead of an email link.
            </p>
            {passkeys.length ? (
                <ul aria-label="Your passkeys" className="divide-y divide-border border-y border-border">
                    {passkeys.map(({ id, name: label }) => (
                        <li key={id} className="flex items-center justify-between gap-4 py-2">
                            <span className="min-w-0 break-words">{label}</span>
                            <Button
                                type="button"
                                variant="outline"
                                aria-label={`Remove ${label}`}
                                disabled={busy}
                                onClick={() => remove(id)}
                            >
                                Remove
                            </Button>
                        </li>
                    ))}
                </ul>
            ) : (
                <p className="text-sm">No passkeys yet.</p>
            )}
            {registration.isSupported ? (
                <form
                    className="space-y-3"
                    onSubmit={event => {
                        event.preventDefault();
                        setFailure('');
                        setNotice('');
                        void registration.register(name.trim() || defaultName());
                    }}
                >
                    <div>
                        <label htmlFor="passkey-name" className="block text-sm font-medium">
                            Passkey name (optional)
                        </label>
                        <input
                            id="passkey-name"
                            name="passkey-name"
                            value={name}
                            onChange={event => setName(event.target.value)}
                            maxLength={60}
                            className="mt-2 w-full rounded-md border border-input bg-background px-3 py-2"
                        />
                    </div>
                    <Button ref={addButton} type="submit" disabled={busy} focusableWhenDisabled>
                        Add a passkey
                    </Button>
                </form>
            ) : (
                <p className="text-sm text-muted-foreground">This browser cannot add passkeys.</p>
            )}
            {failure && <p role="alert">{failure}</p>}
            {notice && <p role="status">{notice}</p>}
        </section>
    );
}
