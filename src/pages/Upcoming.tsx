import { Link } from 'react-router';

export default function Upcoming({ title, stage }: { title: string; stage?: number }) {
  return (
    <section className="px-5 py-20 md:px-10">
      <h1 className="wide text-4xl font-bold">{title}</h1>
      {stage && <p className="mt-3 text-mute">Halaman ini dikerjakan pada tahap {stage}.</p>}
      <Link to="/" className="btn-primary mt-8">Kembali ke beranda</Link>
    </section>
  );
}
