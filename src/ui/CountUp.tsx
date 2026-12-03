import { useInView } from '@/hooks/useInView';
import { useCountUp } from '@/hooks/useCountUp';

interface CountUpProps {
  value: number;
  format?: (n: number) => string;
  className?: string;
}

export default function CountUp({ value, format, className }: CountUpProps) {
  const { ref, inView } = useInView<HTMLSpanElement>();
  const n = useCountUp(value, 1200, inView);
  return (
    <span ref={ref} className={className}>
      {format ? format(n) : Math.round(n).toLocaleString('id-ID')}
    </span>
  );
}
