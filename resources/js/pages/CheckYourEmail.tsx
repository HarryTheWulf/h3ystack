import { AccountLayout } from '@/components/account-layout';

export default function CheckYourEmail() {
    return (
        <AccountLayout>
            <section aria-labelledby="check-email" className="max-w-md">
                <h1 id="check-email" className="text-4xl font-bold tracking-tight">
                    Check your email
                </h1>
                <p className="mt-4 text-muted-foreground">
                    Open the sign-in link we sent you. You can use it once within five minutes.
                </p>
                <a href="/sign-in" className="mt-6 inline-block font-medium underline underline-offset-4">
                    Back to sign in
                </a>
            </section>
        </AccountLayout>
    );
}
