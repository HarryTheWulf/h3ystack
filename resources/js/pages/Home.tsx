import { ArrowDown, ArrowUpRight, Braces, Layers3, Terminal } from 'lucide-react';
import { Button } from '@/components/ui/button';
import type { HomeProps } from '@/generated/types';

const pieces = [
    { title: 'Backend', detail: 'Laravel Rust and PostgreSQL handle requests, queues and storage.', icon: Terminal },
    { title: 'Frontend', detail: 'Inertia and React share pages styled with Tailwind and Base UI.', icon: Layers3 },
    {
        title: 'Tooling',
        detail: 'Generated types, formatting and tests give changes a fast feedback loop.',
        icon: Braces,
    },
];

export default function Home({ name }: HomeProps) {
    return (
        <>
            <a
                href="#main"
                className="sr-only focus:not-sr-only focus:absolute focus:z-10 focus:m-4 focus:rounded-md focus:bg-card focus:p-3"
            >
                Skip to content
            </a>
            <header className="border-b border-border bg-card">
                <div className="mx-auto flex max-w-5xl items-center gap-3 px-6 py-4">
                    <span className="grid size-9 place-items-center rounded-md bg-primary text-primary-foreground">
                        <Layers3 className="size-5" aria-hidden="true" />
                    </span>
                    <span className="text-sm font-semibold">{name}</span>
                    <a href="/sign-in" className="ml-auto text-sm font-medium underline underline-offset-4">
                        Sign in
                    </a>
                </div>
            </header>
            <main id="main" tabIndex={-1} className="mx-auto max-w-5xl px-6 py-12 sm:py-20">
                <section aria-labelledby="welcome" className="max-w-2xl">
                    <p className="mb-5 inline-block rounded-full bg-accent px-3 py-1 text-sm font-medium text-accent-foreground">
                        Laravel Rust starter
                    </p>
                    <h1 id="welcome" className="text-4xl font-bold tracking-tight sm:text-6xl">
                        Welcome to {name}
                    </h1>
                    <p className="mt-5 max-w-xl text-lg leading-relaxed text-muted-foreground">
                        A working foundation for building web apps with Laravel Rust, Inertia and React.
                    </p>
                    <div className="mt-7 flex flex-wrap gap-3">
                        <Button render={<a href="https://laravel.com/rust/docs" />} nativeButton={false}>
                            Laravel Rust docs
                            <ArrowUpRight className="size-4" aria-hidden="true" />
                        </Button>
                        <Button render={<a href="#stack" />} nativeButton={false} variant="outline">
                            Explore the stack
                            <ArrowDown className="size-4" aria-hidden="true" />
                        </Button>
                    </div>
                </section>
                <section aria-labelledby="stack" className="mt-12 border-t border-border pt-8 sm:mt-16">
                    <h2 id="stack" className="mb-5 text-xl font-semibold">
                        Included in the starter
                    </h2>
                    <ul className="grid gap-4 md:grid-cols-3">
                        {pieces.map(({ title, detail, icon: Icon }) => (
                            <li
                                key={title}
                                className="rounded-lg border border-border bg-card p-5 text-card-foreground"
                            >
                                <Icon className="mb-4 size-5 text-primary" aria-hidden="true" />
                                <h3 className="font-semibold">{title}</h3>
                                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{detail}</p>
                            </li>
                        ))}
                    </ul>
                </section>
            </main>
        </>
    );
}
