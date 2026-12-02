import { Bar, BarChart, CartesianGrid, Cell, Line, LineChart, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis, Legend } from 'recharts';
const COLORS = ['#0090BC', '#CF1B5E', '#F2B705', '#14181F', '#6B7C93', '#2E9E6B'];
const Box = ({ title, children, empty }) => (
  <section className="card"><h3 className="mb-3 font-bold">{title}</h3>
    {empty ? <p className="py-10 text-center text-sm text-gray-500">No data yet</p> : <div className="h-64"><ResponsiveContainer width="100%" height="100%">{children}</ResponsiveContainer></div>}</section>
);
const axis = { tick: { fontSize: 11 }, stroke: '#9AA5B1' };
export const LineBox = ({ title, data, x = '_id', y, name, money }) => (
  <Box title={title} empty={!data?.length}><LineChart data={data}><CartesianGrid stroke="#E8ECF0" /><XAxis dataKey={x} {...axis} /><YAxis {...axis} /><Tooltip formatter={(v) => (money ? `₹${v}` : v)} /><Line type="monotone" dataKey={y} name={name} stroke="#0090BC" strokeWidth={2} dot={false} /></LineChart></Box>
);
export const BarBox = ({ title, data, x = '_id', y, name, color = '#CF1B5E', money }) => (
  <Box title={title} empty={!data?.length}><BarChart data={data}><CartesianGrid stroke="#E8ECF0" /><XAxis dataKey={x} {...axis} interval={0} angle={-15} textAnchor="end" height={50} /><YAxis {...axis} allowDecimals={false} /><Tooltip formatter={(v) => (money ? `₹${v}` : v)} /><Bar dataKey={y} name={name} fill={color} /></BarChart></Box>
);
export const PieBox = ({ title, data, y = 'count' }) => (
  <Box title={title} empty={!data?.length}><PieChart><Pie data={data} dataKey={y} nameKey="_id" outerRadius={85} label>{data?.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}</Pie><Tooltip /><Legend /></PieChart></Box>
);
