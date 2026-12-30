import { DetailRow } from "../components/DetailRow";
import { numbers } from "../data/landing";

export function NumbersSection() {
  return (
    <section id="numbers" className="grid gap-x-5 gap-y-10 px-5 pt-[171px] pb-[116px] md:pl-[38px] lg:grid-cols-[603fr_1224fr]">
      <h2 className="label">Numbers and recognition</h2>
      <div className="pt-px [&>div:last-child]:border-b-0">
        {numbers.map((item) => (
          <DetailRow
            key={item.label}
            className="min-h-[140px]"
            title={<span className="block text-[clamp(2.75rem,4.41vw,84px)] leading-none tracking-[-0.01em]">{item.value}</span>}
          >
            <p>{item.label}</p>
            {item.detail && <p className="mt-2.5">{item.detail}</p>}
          </DetailRow>
        ))}
      </div>
    </section>
  );
}
