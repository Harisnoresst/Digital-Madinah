interface MoneyInputProps {
  value: number;
  onChange: (n: number) => void;
  placeholder?: string;
  className?: string;
  id?: string;
}

/** Input nominal dengan prefix Rp dan pemisah ribuan otomatis. */
export default function MoneyInput({ value, onChange, placeholder, className = '', id }: MoneyInputProps) {
  return (
    <div className={`relative ${className}`}>
      <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-sm font-semibold text-gray-400">
        Rp
      </span>
      <input
        id={id}
        inputMode="numeric"
        className="input-field !pl-11 font-semibold tabular-nums"
        placeholder={placeholder}
        value={value ? value.toLocaleString('id-ID') : ''}
        onChange={(e) => onChange(Number(e.target.value.replace(/\D/g, '')) || 0)}
      />
    </div>
  );
}
