import { ChevronDown } from 'lucide-react';

const stats = [
  { label: 'Total spend MTD',     value: '$1,284', delta: '↑ 12.4% vs last month',    clr: 'text-emerald-600' },
  { label: 'AI jobs cost',        value: '$847',   delta: '↑ 18.1% vs last month',    clr: 'text-emerald-600' },
  { label: 'Infra cost',          value: '$342',   delta: '↓ 2.3% vs last month',     clr: 'text-rose-600' },
  { label: 'Projected month-end', value: '$1,712', delta: 'Within budget ($2,000)',   clr: 'text-indigo-600' },
];

const topModels = [
  { model: 'sdxl',         provider: 'Replicate', jobs: '1,240', cost: '$0.011', total: '1,240', spend: '$420.08', cap: '$500', used: '84%', latency: '3.8s', status: 'ok' },
  { model: 'gpt-4',        provider: 'OpenAI',    jobs: '856',   cost: '$0.030', total: '856',   spend: '$256.80', cap: '$300', used: '86%', latency: '2.1s', status: 'ok' },
  { model: 'claude-haiku', provider: 'Anthropic', jobs: '2,104', cost: '$0.001', total: '2,104', spend: '$42.08',  cap: '$100', used: '42%', latency: '0.9s', status: 'ok' },
];

export default function BillingPage() {
  return (
    <div className="p-10">
      <h1 className="text-3xl font-bold">Billing & Usage</h1>
      <p className="text-sm text-gray-500 mt-1 mb-6">
        Biaya operasional platform — AI model, infrastruktur, dan quota API provider.
      </p>

      <div className="flex items-center gap-3 mb-6">
        <Select label="03 Nov – 02 Dec 2026" width="w-56" />
        <Select label="All providers" />
        <Select label="Monthly" />
        <div className="ml-auto text-sm text-gray-400">Biaya aktual, snapshot harian</div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4 mb-6">
        {stats.map((s) => (
          <div key={s.label} className="bg-white border border-gray-200 rounded-xl p-5">
            <div className="text-sm text-gray-500 mb-2">{s.label}</div>
            <div className="text-4xl font-bold mb-3">{s.value}</div>
            <div className={`text-xs ${s.clr} font-medium`}>{s.delta}</div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-4 mb-6">
        {/* Daily spend line chart */}
        <div className="bg-white border border-gray-200 rounded-xl p-5">
          <h3 className="font-semibold mb-1">Daily spend</h3>
          <p className="text-xs text-gray-400 mb-4">USD per hari · last 30 days</p>
          <div className="relative h-56">
            <div className="absolute left-0 top-0 text-xs text-gray-400 space-y-6">
              <div>$80</div><div>$60</div><div>$40</div><div>$20</div>
            </div>
            <svg viewBox="0 0 320 180" className="absolute inset-0 w-full h-full ml-7" preserveAspectRatio="none">
              <path d="M0,140 L40,130 L80,135 L120,110 L160,100 L200,80 L240,70 L280,60 L320,65"
                stroke="#4F46E5" strokeWidth="2.5" fill="none" strokeLinecap="round" />
            </svg>
            <div className="absolute bottom-0 inset-x-7 flex justify-between text-xs text-gray-400">
              <span>03 Nov</span><span>12 Nov</span><span>21 Nov</span><span>02 Dec</span>
            </div>
          </div>
        </div>

        {/* AI vs Infra bars */}
        <div className="bg-white border border-gray-200 rounded-xl p-5">
          <h3 className="font-semibold mb-1">AI vs Infra</h3>
          <p className="text-xs text-gray-400 mb-4">Breakdown mingguan</p>
          <div className="h-44 flex items-end justify-around gap-2 px-4">
            {[[40, 70], [50, 85], [60, 90], [65, 100]].map(([a, b], i) => (
              <div key={i} className="flex gap-1 items-end flex-1 justify-center">
                <div className="w-5 bg-indigo-200 rounded-t" style={{ height: `${a}%` }} />
                <div className="w-5 bg-indigo-600 rounded-t" style={{ height: `${b}%` }} />
              </div>
            ))}
          </div>
          <div className="flex justify-around text-xs text-gray-400 mt-2">
            <span>W1</span><span>W2</span><span>W3</span><span>W4</span>
          </div>
          <div className="flex items-center gap-4 text-xs text-gray-600 mt-3">
            <span className="flex items-center gap-1"><span className="w-2 h-2 bg-indigo-200 rounded-sm" /> AI</span>
            <span className="flex items-center gap-1"><span className="w-2 h-2 bg-indigo-600 rounded-sm" /> Infra</span>
          </div>
        </div>

        {/* Cost by provider donut */}
        <div className="bg-white border border-gray-200 rounded-xl p-5">
          <h3 className="font-semibold mb-4">Cost by provider</h3>
          <div className="flex items-center justify-center mb-4">
            <div className="relative w-36 h-36">
              <svg viewBox="0 0 36 36" className="w-full h-full -rotate-90">
                <circle cx="18" cy="18" r="15.9" fill="none" stroke="#E5E7EB" strokeWidth="3.2" />
                <circle cx="18" cy="18" r="15.9" fill="none" stroke="#4F46E5" strokeWidth="3.2" strokeDasharray="42 100" />
                <circle cx="18" cy="18" r="15.9" fill="none" stroke="#818CF8" strokeWidth="3.2" strokeDasharray="28 100" strokeDashoffset="-42" />
                <circle cx="18" cy="18" r="15.9" fill="none" stroke="#A5B4FC" strokeWidth="3.2" strokeDasharray="18 100" strokeDashoffset="-70" />
                <circle cx="18" cy="18" r="15.9" fill="none" stroke="#C7D2FE" strokeWidth="3.2" strokeDasharray="12 100" strokeDashoffset="-88" />
              </svg>
              <div className="absolute inset-0 grid place-items-center">
                <div className="text-center">
                  <div className="text-xl font-bold">$1.28K</div>
                  <div className="text-xs text-gray-400">total spend</div>
                </div>
              </div>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-2 text-xs text-gray-600">
            <div>Replicate 42%</div><div>OpenAI 28%</div>
            <div>Anthropic 18%</div><div>Infra 12%</div>
          </div>
        </div>
      </div>

      <div className="bg-white border border-gray-200 rounded-xl overflow-hidden">
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
          <h2 className="font-semibold">Top spending models</h2>
          <a className="text-sm font-semibold text-indigo-600 hover:underline cursor-pointer">View all models →</a>
        </div>
        <table className="w-full text-sm">
          <thead className="bg-gray-50 text-[11px] uppercase tracking-wider text-gray-400">
            <tr>
              <th className="text-left py-3 px-6 font-medium">Model</th>
              <th className="text-left py-3 px-6 font-medium">Provider</th>
              <th className="text-right py-3 px-6 font-medium">Jobs</th>
              <th className="text-right py-3 px-6 font-medium">Cost / 1K</th>
              <th className="text-right py-3 px-6 font-medium">Total jobs</th>
              <th className="text-right py-3 px-6 font-medium">Spend</th>
              <th className="text-right py-3 px-6 font-medium">Cap</th>
              <th className="text-right py-3 px-6 font-medium">Used</th>
              <th className="text-right py-3 px-6 font-medium">Avg latency</th>
              <th className="text-right py-3 px-6 font-medium">Status</th>
            </tr>
          </thead>
          <tbody>
            {topModels.map((m) => (
              <tr key={m.model} className="border-t border-gray-100">
                <td className="py-4 px-6 font-semibold">{m.model}</td>
                <td className="py-4 px-6 text-gray-600">{m.provider}</td>
                <td className="py-4 px-6 text-right text-gray-700 font-mono">{m.jobs}</td>
                <td className="py-4 px-6 text-right text-gray-700 font-mono">{m.cost}</td>
                <td className="py-4 px-6 text-right text-gray-700 font-mono">{m.total}</td>
                <td className="py-4 px-6 text-right text-indigo-600 font-semibold">{m.spend}</td>
                <td className="py-4 px-6 text-right text-gray-700 font-mono">{m.cap}</td>
                <td className="py-4 px-6 text-right text-gray-700">{m.used}</td>
                <td className="py-4 px-6 text-right text-gray-700">{m.latency}</td>
                <td className="py-4 px-6 text-right">
                  <span className="inline-flex items-center gap-1 text-xs text-emerald-600 font-medium">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                    {m.status}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function Select({ label, width = 'w-44' }: { label: string; width?: string }) {
  return (
    <div className={`relative ${width}`}>
      <input defaultValue={label} readOnly
        className="w-full h-10 pl-3 pr-9 border border-gray-200 rounded-lg text-sm bg-white" />
      <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
    </div>
  );
}
