import { MinusIcon, PlusIcon } from './icons';

type Props = {
  value: number;
  max: number;
  onChange: (value: number) => void;
  min?: number;
  label?: string;
};

export default function QuantityStepper({ value, max, onChange, min = 1, label = 'Jumlah' }: Props) {
  return (
    <div className="inline-flex items-center border border-line" role="group" aria-label={label}>
      <button
        type="button"
        aria-label="Kurangi jumlah"
        disabled={value <= min}
        onClick={() => onChange(Math.max(min, value - 1))}
        className="grid size-11 place-items-center text-chalk hover:text-lime disabled:cursor-not-allowed disabled:opacity-35 disabled:hover:text-chalk"
      >
        <MinusIcon className="size-4" />
      </button>
      <span className="min-w-9 text-center font-semibold tabular-nums">{value}</span>
      <button
        type="button"
        aria-label="Tambah jumlah"
        disabled={value >= max}
        onClick={() => onChange(Math.min(max, value + 1))}
        className="grid size-11 place-items-center text-chalk hover:text-lime disabled:cursor-not-allowed disabled:opacity-35 disabled:hover:text-chalk"
      >
        <PlusIcon className="size-4" />
      </button>
    </div>
  );
}
