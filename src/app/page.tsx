"use client";

import { useState, useMemo } from "react";

interface MonthData {
  month: number;
  newUsers: number;
  totalUsers: number;
  churnedUsers: number;
  mrr: number;
  arr: number;
}

export default function Home() {
  const [monthlyNewUsers, setMonthlyNewUsers] = useState(500);
  const [trialConversion, setTrialConversion] = useState(5);
  const [monthlyChurn, setMonthlyChurn] = useState(8);
  const [monthlyPrice, setMonthlyPrice] = useState(7.99);
  const [yearlyPrice, setYearlyPrice] = useState(49.99);
  const [yearlyRatio, setYearlyRatio] = useState(30);
  const [months, setMonths] = useState(24);
  const [growthRate, setGrowthRate] = useState(5);

  const projection = useMemo(() => {
    const data: MonthData[] = [];
    let totalUsers = 0;

    for (let m = 1; m <= months; m++) {
      const adjustedNewUsers = Math.round(monthlyNewUsers * Math.pow(1 + growthRate / 100, m - 1));
      const convertedUsers = Math.round(adjustedNewUsers * (trialConversion / 100));
      const churnedUsers = Math.round(totalUsers * (monthlyChurn / 100));
      totalUsers = totalUsers + convertedUsers - churnedUsers;
      if (totalUsers < 0) totalUsers = 0;

      const monthlySubscribers = Math.round(totalUsers * (1 - yearlyRatio / 100));
      const yearlySubscribers = totalUsers - monthlySubscribers;
      const mrr = monthlySubscribers * monthlyPrice + yearlySubscribers * (yearlyPrice / 12);

      data.push({
        month: m,
        newUsers: adjustedNewUsers,
        totalUsers,
        churnedUsers,
        mrr: Math.round(mrr),
        arr: Math.round(mrr * 12),
      });
    }
    return data;
  }, [monthlyNewUsers, trialConversion, monthlyChurn, monthlyPrice, yearlyPrice, yearlyRatio, months, growthRate]);

  const lastMonth = projection[projection.length - 1];
  const month6 = projection[5];
  const month12 = projection[11];

  return (
    <main className="max-w-6xl mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold mb-2">SaaS Revenue Calculator</h1>
      <p className="text-gray-400 mb-8">Model your subscription app revenue projections</p>

      <div className="grid md:grid-cols-2 gap-8">
        {/* Inputs */}
        <div className="space-y-6">
          <div className="bg-gray-900 rounded-xl p-6 space-y-5">
            <h2 className="text-lg font-semibold text-gray-200">Growth</h2>

            <InputSlider label="Monthly new users (downloads)" value={monthlyNewUsers} onChange={setMonthlyNewUsers} min={10} max={10000} step={10} />
            <InputSlider label="Monthly growth rate (%)" value={growthRate} onChange={setGrowthRate} min={0} max={50} step={1} suffix="%" />
            <InputSlider label="Trial to paid conversion (%)" value={trialConversion} onChange={setTrialConversion} min={0.5} max={30} step={0.5} suffix="%" />
            <InputSlider label="Monthly churn (%)" value={monthlyChurn} onChange={setMonthlyChurn} min={0} max={30} step={0.5} suffix="%" />
          </div>

          <div className="bg-gray-900 rounded-xl p-6 space-y-5">
            <h2 className="text-lg font-semibold text-gray-200">Pricing</h2>

            <InputSlider label="Monthly price ($)" value={monthlyPrice} onChange={setMonthlyPrice} min={0.99} max={99.99} step={0.5} prefix="$" />
            <InputSlider label="Yearly price ($)" value={yearlyPrice} onChange={setYearlyPrice} min={4.99} max={499.99} step={1} prefix="$" />
            <InputSlider label="Yearly plan ratio (%)" value={yearlyRatio} onChange={setYearlyRatio} min={0} max={100} step={5} suffix="%" />
          </div>

          <div className="bg-gray-900 rounded-xl p-6">
            <InputSlider label="Projection months" value={months} onChange={setMonths} min={6} max={60} step={6} />
          </div>
        </div>

        {/* Results */}
        <div className="space-y-6">
          <div className="grid grid-cols-2 gap-4">
            <MetricCard label="MRR (Month 6)" value={`$${(month6?.mrr || 0).toLocaleString()}`} />
            <MetricCard label="ARR (Month 6)" value={`$${(month6?.arr || 0).toLocaleString()}`} />
            <MetricCard label="MRR (Month 12)" value={`$${(month12?.mrr || 0).toLocaleString()}`} />
            <MetricCard label="ARR (Month 12)" value={`$${(month12?.arr || 0).toLocaleString()}`} />
            <MetricCard label={`MRR (Month ${months})`} value={`$${(lastMonth?.mrr || 0).toLocaleString()}`} highlight />
            <MetricCard label={`ARR (Month ${months})`} value={`$${(lastMonth?.arr || 0).toLocaleString()}`} highlight />
            <MetricCard label={`Subscribers (Month ${months})`} value={(lastMonth?.totalUsers || 0).toLocaleString()} />
            <MetricCard label="Effective ARPU" value={`$${lastMonth && lastMonth.totalUsers > 0 ? (lastMonth.mrr / lastMonth.totalUsers).toFixed(2) : "0"}`} />
          </div>

          {/* Table */}
          <div className="bg-gray-900 rounded-xl overflow-hidden">
            <div className="overflow-x-auto max-h-[500px] overflow-y-auto">
              <table className="w-full text-sm">
                <thead className="bg-gray-800 sticky top-0">
                  <tr>
                    <th className="px-4 py-3 text-left text-gray-400 font-medium">Month</th>
                    <th className="px-4 py-3 text-right text-gray-400 font-medium">New</th>
                    <th className="px-4 py-3 text-right text-gray-400 font-medium">Churned</th>
                    <th className="px-4 py-3 text-right text-gray-400 font-medium">Total</th>
                    <th className="px-4 py-3 text-right text-gray-400 font-medium">MRR</th>
                    <th className="px-4 py-3 text-right text-gray-400 font-medium">ARR</th>
                  </tr>
                </thead>
                <tbody>
                  {projection.map((d) => (
                    <tr key={d.month} className="border-t border-gray-800 hover:bg-gray-800/50">
                      <td className="px-4 py-2 text-gray-300">{d.month}</td>
                      <td className="px-4 py-2 text-right text-green-400">+{d.newUsers}</td>
                      <td className="px-4 py-2 text-right text-red-400">-{d.churnedUsers}</td>
                      <td className="px-4 py-2 text-right text-gray-200 font-medium">{d.totalUsers.toLocaleString()}</td>
                      <td className="px-4 py-2 text-right text-purple-400">${d.mrr.toLocaleString()}</td>
                      <td className="px-4 py-2 text-right text-gray-400">${d.arr.toLocaleString()}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}

function InputSlider({ label, value, onChange, min, max, step, prefix, suffix }: {
  label: string;
  value: number;
  onChange: (v: number) => void;
  min: number;
  max: number;
  step: number;
  prefix?: string;
  suffix?: string;
}) {
  return (
    <div>
      <div className="flex justify-between items-center mb-2">
        <label className="text-sm text-gray-400">{label}</label>
        <span className="text-sm font-medium text-gray-200">{prefix}{value}{suffix}</span>
      </div>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(parseFloat(e.target.value))}
        className="w-full accent-purple-500"
      />
    </div>
  );
}

function MetricCard({ label, value, highlight }: { label: string; value: string; highlight?: boolean }) {
  return (
    <div className={`p-4 rounded-xl ${highlight ? "bg-purple-500/10 border border-purple-500/20" : "bg-gray-900"}`}>
      <p className="text-xs text-gray-400 mb-1">{label}</p>
      <p className={`text-xl font-bold ${highlight ? "text-purple-400" : "text-gray-100"}`}>{value}</p>
    </div>
  );
}
