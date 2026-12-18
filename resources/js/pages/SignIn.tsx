import { Form } from '@inertiajs/react';
import { AccountLayout } from '@/components/account-layout';
import { Button } from '@/components/ui/button';
import type { SignInProps } from '@/generated/types';
// toggle:passkeys:start
import { PasskeySignIn } from '@/components/passkey-sign-in';
// toggle:passkeys:end

export default function SignIn({ expired }: SignInProps) {
    const emailInputProps = { autoComplete: 'email' };
    // toggle:passkeys:start
    emailInputProps.autoComplete = 'email webauthn';
    // toggle:passkeys:end

    return (
        <AccountLayout>
            <section aria-labelledby="sign-in" className="max-w-md">
                <h1 id="sign-in" className="text-4xl font-bold tracking-tight">
                    Sign in
                </h1>
                <p className="mt-4 text-muted-foreground">
                    Enter your email address and we’ll send you a link to sign in or create an account. No password
                    needed.
                </p>
                {expired && (
                    <p className="mt-4 rounded-md border border-border bg-card p-3 font-medium">
                        This link has expired or has already been used. Request a new link below.
                    </p>
                )}
                <Form action="/sign-in" method="post" className="mt-6 space-y-4">
                    {({ errors, processing }) => (
                        <>
                            <div>
                                <label htmlFor="email" className="block text-sm font-medium">
                                    Email address
                                </label>
                                <input
                                    id="email"
                                    name="email"
                                    type="email"
                                    {...emailInputProps}
                                    maxLength={254}
                                    required
                                    aria-invalid={Boolean(errors.email)}
                                    aria-describedby={errors.email ? 'email-error' : undefined}
                                    className="mt-2 w-full rounded-md border border-input bg-background px-3 py-2"
                                />
                                {errors.email && (
                                    <p id="email-error" role="alert" className="mt-2 text-sm font-medium">
                                        {errors.email}
                                    </p>
                                )}
                            </div>
                            <Button type="submit" disabled={processing}>
                                {processing ? 'Sending…' : 'Email me a sign-in link'}
                            </Button>
                        </>
                    )}
                </Form>
                {/* toggle:passkeys:start */}
                <PasskeySignIn />
                {/* toggle:passkeys:end */}
            </section>
        </AccountLayout>
    );
}
