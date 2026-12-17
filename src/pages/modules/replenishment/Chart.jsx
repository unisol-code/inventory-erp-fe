import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from "recharts";

const data = [
  { name: "2019", sell: 4000, inventory: 2400 },
  { name: "2020", sell: 3000, inventory: 1398 },
  { name: "2021", sell: 2000, inventory: 9800 },
  { name: "2022", sell: 2780, inventory: 3908 },
  { name: "2023", sell: 1890, inventory: 4800 },
  { name: "2024", sell: 2390, inventory: 3800 },
  { name: "2025", sell: 3490, inventory: 4300 },
];

const Chart = () => (
  <div className="w-full h-56">
    <ResponsiveContainer width="100%" height="100%">
      <LineChart data={data} margin={{ top: 5, right: 10, left: 0, bottom: 5 }}>
        <XAxis dataKey="name" tick={{ fontSize: 11 }} />
        <YAxis tick={{ fontSize: 11 }} width={40} />
        <CartesianGrid stroke="#eee" strokeDasharray="5 5" />
        <Tooltip />
        <Legend wrapperStyle={{ fontSize: 12 }} />
        <Line type="monotone" dataKey="sell" name="Sell" stroke="#4FA8E5" strokeWidth={2} />
        <Line type="monotone" dataKey="inventory" name="Inventory" stroke="#D9A400" strokeWidth={2} />
      </LineChart>
    </ResponsiveContainer>
  </div>
);

export default Chart;
