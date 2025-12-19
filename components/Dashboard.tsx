
import React, { useMemo } from 'react';
import { Bill, BillStatus } from '../types';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer, 
  PieChart, 
  Pie, 
  Cell 
} from 'recharts';
import { TrendingUp, CreditCard, Clock, AlertTriangle, BellRing } from 'lucide-react';

interface DashboardProps {
  bills: Bill[];
  currency: string;
  remindersEnabled: boolean;
}

const COLORS = ['#3B82F6', '#10B981', '#F59E0B', '#6366F1', '#EC4899', '#9CA3AF'];

const Dashboard: React.FC<DashboardProps> = ({ bills, currency, remindersEnabled }) => {
  const symbol = currency === 'LKR' ? 'Rs.' : currency === 'USD' ? '$' : '€';

  const stats = useMemo(() => {
    const total = bills.reduce((sum, b) => sum + b.amount, 0);
    const unpaid = bills.filter(b => b.status === BillStatus.UNPAID).reduce((sum, b) => sum + b.amount, 0);
    const overdue = bills.filter(b => b.status === BillStatus.OVERDUE).reduce((sum, b) => sum + b.amount, 0);
    const thisMonth = bills
      .filter(b => {
        const date = new Date(b.due_date);
        const now = new Date();
        return date.getMonth() === now.getMonth() && date.getFullYear() === now.getFullYear();
      })
      .reduce((sum, b) => sum + b.amount, 0);

    return { total, unpaid, overdue, thisMonth };
  }, [bills]);

  const categoryData = useMemo(() => {
    const map: Record<string, number> = {};
    bills.forEach(b => {
      map[b.category] = (map[b.category] || 0) + b.amount;
    });
    return Object.entries(map).map(([name, value]) => ({ name, value }));
  }, [bills]);

  const monthlyTrend = useMemo(() => {
    const map: Record<string, number> = {};
    bills.forEach(b => {
      const d = new Date(b.due_date);
      const month = d.toLocaleString('default', { month: 'short' });
      map[month] = (map[month] || 0) + b.amount;
    });
    return Object.entries(map).map(([month, total]) => ({ month, total }));
  }, [bills]);

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 px-1">
        <div>
          <h1 className="text-3xl font-black text-gray-900 dark:text-white tracking-tight">Overview</h1>
          <p className="text-gray-500 dark:text-gray-400 font-medium">Real-time spending analysis</p>
        </div>
        <div className="flex items-center gap-3">
          {remindersEnabled && stats.overdue > 0 && (
            <div className="flex items-center gap-2 px-4 py-2 bg-red-100 dark:bg-red-900/30 text-red-600 dark:text-red-400 rounded-2xl text-xs font-black animate-pulse border border-red-200 dark:border-red-900/50">
              <BellRing size={16} />
              {bills.filter(b => b.status === BillStatus.OVERDUE).length} OVERDUE
            </div>
          )}
          <div className="text-xs font-bold text-gray-400 dark:text-gray-500 bg-gray-100 dark:bg-gray-800 px-4 py-2 rounded-2xl shadow-inner uppercase tracking-wider">
            {new Date().toLocaleDateString(undefined, { month: 'long', year: 'numeric' })}
          </div>
        </div>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white dark:bg-gray-900 p-6 rounded-[24px] border border-gray-100 dark:border-gray-800 shadow-sm flex items-center gap-5 transition-transform hover:scale-[1.02] duration-300">
          <div className="w-14 h-14 bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 rounded-2xl flex items-center justify-center shrink-0">
            <TrendingUp size={28} />
          </div>
          <div>
            <p className="text-xs text-gray-400 dark:text-gray-500 font-black uppercase tracking-widest">Total Spent</p>
            <p className="text-xl font-black text-gray-900 dark:text-white mt-1">{symbol}{stats.total.toLocaleString()}</p>
          </div>
        </div>

        <div className="bg-white dark:bg-gray-900 p-6 rounded-[24px] border border-gray-100 dark:border-gray-800 shadow-sm flex items-center gap-5 transition-transform hover:scale-[1.02] duration-300">
          <div className="w-14 h-14 bg-green-100 dark:bg-green-900/30 text-green-600 dark:text-green-400 rounded-2xl flex items-center justify-center shrink-0">
            <CreditCard size={28} />
          </div>
          <div>
            <p className="text-xs text-gray-400 dark:text-gray-500 font-black uppercase tracking-widest">Monthly Avg</p>
            <p className="text-xl font-black text-gray-900 dark:text-white mt-1">{symbol}{(stats.total / (monthlyTrend.length || 1)).toLocaleString(undefined, { maximumFractionDigits: 0 })}</p>
          </div>
        </div>

        <div className="bg-white dark:bg-gray-900 p-6 rounded-[24px] border border-gray-100 dark:border-gray-800 shadow-sm flex items-center gap-5 transition-transform hover:scale-[1.02] duration-300">
          <div className="w-14 h-14 bg-amber-100 dark:bg-amber-900/30 text-amber-600 dark:text-amber-400 rounded-2xl flex items-center justify-center shrink-0">
            <Clock size={28} />
          </div>
          <div>
            <p className="text-xs text-gray-400 dark:text-gray-500 font-black uppercase tracking-widest">Pending</p>
            <p className="text-xl font-black text-gray-900 dark:text-white mt-1">{symbol}{stats.unpaid.toLocaleString()}</p>
          </div>
        </div>

        <div className="bg-white dark:bg-gray-900 p-6 rounded-[24px] border border-gray-100 dark:border-gray-800 shadow-sm flex items-center gap-5 transition-transform hover:scale-[1.02] duration-300">
          <div className="w-14 h-14 bg-red-100 dark:bg-red-900/30 text-red-600 dark:text-red-400 rounded-2xl flex items-center justify-center shrink-0">
            <AlertTriangle size={28} />
          </div>
          <div>
            <p className="text-xs text-gray-400 dark:text-gray-500 font-black uppercase tracking-widest">Overdue</p>
            <p className="text-xl font-black text-gray-900 dark:text-white mt-1">{symbol}{stats.overdue.toLocaleString()}</p>
          </div>
        </div>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 pb-4">
        <div className="bg-white dark:bg-gray-900 p-8 rounded-[32px] border border-gray-100 dark:border-gray-800 shadow-sm">
          <h3 className="text-lg font-black dark:text-white mb-8 tracking-tight">Spending Trend</h3>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={monthlyTrend}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e5e7eb" opacity={0.2} />
                <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#9ca3af', fontWeight: 'bold' }} />
                <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: '#9ca3af' }} tickFormatter={(val) => `${symbol}${val}`} />
                <Tooltip 
                  formatter={(value: number) => [`${symbol} ${value.toLocaleString()}`, 'Total']}
                  contentStyle={{ backgroundColor: '#111827', borderRadius: '16px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)', color: '#fff' }}
                  cursor={{ fill: '#3b82f6', opacity: 0.05 }}
                />
                <Bar dataKey="total" fill="#3B82F6" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white dark:bg-gray-900 p-8 rounded-[32px] border border-gray-100 dark:border-gray-800 shadow-sm">
          <h3 className="text-lg font-black dark:text-white mb-8 tracking-tight">Category Mix</h3>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={categoryData}
                  cx="50%"
                  cy="50%"
                  innerRadius={70}
                  outerRadius={100}
                  paddingAngle={8}
                  dataKey="value"
                  stroke="none"
                >
                  {categoryData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip 
                  formatter={(value: number) => [`${symbol} ${value.toLocaleString()}`, 'Value']}
                  contentStyle={{ backgroundColor: '#111827', borderRadius: '16px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)', color: '#fff' }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="flex flex-wrap justify-center gap-5 mt-4">
            {categoryData.map((item, index) => (
              <div key={item.name} className="flex items-center gap-2">
                <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: COLORS[index % COLORS.length] }}></div>
                <span className="text-[10px] text-gray-500 dark:text-gray-400 font-black uppercase tracking-wider">{item.name}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
