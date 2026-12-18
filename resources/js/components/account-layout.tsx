import type { ReactNode } from 'react';
import { Layers3 } from 'lucide-react';

export function AccountLayout({ children, signedIn = false }: { children: ReactNode; signedIn?: boolean }) {
    return (
        <>
            <a
                href="#main"
                className="sr-only focus:not-sr-only focus:absolute focus:z-10 focus:m-4 focus:rounded-md focus:bg-card focus:p-3"
            >
                Skip to content
            </a>
            <header className="border-b border-border bg-card">
                <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-4 px-6 py-4">
                    <a href="/" className="flex items-center gap-3 text-sm font-semibold">
                        <span className="grid size-9 place-items-center rounded-md bg-primary text-primary-foreground">
                            <Layers3 className="size-5" aria-hidden="true" />
                        </span>
                        Home
                    </a>
                    {signedIn && (
                        <nav aria-label="Account navigation" className="flex gap-4 text-sm font-medium">
                            <a href="/dashboard" className="underline underline-offset-4">
                                Dashboard
                            </a>
                            <a href="/account" className="underline underline-offset-4">
                                Account
                            </a>
                        </nav>
                    )}
                </div>
            </header>
            <main id="main" tabIndex={-1} className="mx-auto max-w-5xl px-6 py-12 sm:py-20">
                {children}
            </main>
        </>
    );
}
