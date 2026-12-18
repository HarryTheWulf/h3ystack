import { Form } from '@inertiajs/react';
import { AccountLayout } from '@/components/account-layout';
import { Button } from '@/components/ui/button';
import type { AccountProps } from '@/generated/types';
// toggle:passkeys:start
import { AccountPasskeys } from '@/components/account-passkeys';
// toggle:passkeys:end

export default function Account(props: AccountProps) {
    const { email } = props;
    return (
        <AccountLayout signedIn>
            <h1 className="text-4xl font-bold tracking-tight">Account</h1>
            <dl className="mt-4">
                <dt className="text-sm font-medium text-muted-foreground">Email address</dt>
                <dd className="mt-1 break-words">{email}</dd>
            </dl>
            {/* toggle:passkeys:start */}
            <AccountPasskeys passkeys={props.passkeys} />
            {/* toggle:passkeys:end */}
            <section
                aria-labelledby="sessions"
                className="mt-8 max-w-lg space-y-4 rounded-lg border border-border bg-card p-5 text-card-foreground"
            >
                <h2 id="sessions" className="text-xl font-semibold">
                    Sessions
                </h2>
                <p className="text-sm text-muted-foreground">
                    Sign out of this browser, or end all sessions for your account.
                </p>
                <div className="flex flex-wrap gap-3">
                    <Form action="/sign-out" method="post">
                        {({ processing }) => (
                            <Button type="submit" disabled={processing}>
                                Sign out
                            </Button>
                        )}
                    </Form>
                    <Form action="/sign-out-everywhere" method="post">
                        {({ processing }) => (
                            <Button type="submit" variant="outline" disabled={processing}>
                                Sign out everywhere
                            </Button>
                        )}
                    </Form>
                </div>
            </section>
        </AccountLayout>
    );
}
