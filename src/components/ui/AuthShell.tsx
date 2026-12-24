import type { ReactNode } from 'react';

type Props = { title: string; subtitle: string; children: ReactNode; footer: ReactNode };

export default function AuthShell({ title, subtitle, children, footer }: Props) {
  return (
    <section className="px-5 py-12 md:px-10 md:py-16">
      <div className="mx-auto w-full max-w-md">
        <p className="text-sm font-semibold tracking-widest text-lime uppercase">Akun simulasi</p>
        <h1 className="wide mt-2 text-3xl font-extrabold tracking-tight">{title}</h1>
        <p className="mt-2 text-mute">{subtitle}</p>
        <div className="mt-8 border border-line bg-panel p-5 sm:p-6">{children}</div>
        <p className="mt-5 text-sm text-mute">{footer}</p>
      </div>
    </section>
  );
}
