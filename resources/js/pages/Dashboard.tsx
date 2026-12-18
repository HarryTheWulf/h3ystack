import { AccountLayout } from '@/components/account-layout';
import type { DashboardProps } from '@/generated/types';

export default function Dashboard({ email }: DashboardProps) {
    return (
        <AccountLayout signedIn>
            <section aria-labelledby="dashboard">
                <h1 id="dashboard" className="text-4xl font-bold tracking-tight">
                    Dashboard
                </h1>
                <p className="mt-4 break-words text-muted-foreground">
                    You’re signed in as <strong className="text-foreground">{email}</strong>.
                </p>
                <a href="/account" className="mt-6 inline-block font-medium underline underline-offset-4">
                    Manage your account
                </a>
            </section>
        </AccountLayout>
    );
}
