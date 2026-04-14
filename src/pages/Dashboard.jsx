import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, Legend,
} from 'recharts'
import {
  Users, UserCheck, UserMinus, Clock, TrendingUp, TrendingDown,
  CheckCircle, XCircle, AlertCircle, CalendarDays, ChevronRight,
} from 'lucide-react'

// ─── Mock data (replace with Supabase queries later) ─────────────────────────

const STATS = [
  {
    label: 'Total Employees',
    value: '148',
    change: '+3 this month',
    trend: 'up',
    icon: Users,
    iconBg: 'bg-blue-100',
    iconColor: 'text-blue-600',
  },
  {
    label: 'Present Today',
    value: '121',
    change: '81.7% attendance',
    trend: 'up',
    icon: UserCheck,
    iconBg: 'bg-green-100',
    iconColor: 'text-green-600',
  },
  {
    label: 'On Leave Today',
    value: '14',
    change: '9.4% of workforce',
    trend: 'neutral',
    icon: UserMinus,
    iconBg: 'bg-amber-100',
    iconColor: 'text-amber-600',
  },
  {
    label: 'Pending Approvals',
    value: '7',
    change: '5 leave · 2 WFH',
    trend: 'down',
    icon: Clock,
    iconBg: 'bg-red-100',
    iconColor: 'text-red-600',
  },
]

const ATTENDANCE_DATA = [
  { day: 'Mon', present: 132, absent: 16 },
  { day: 'Tue', present: 128, absent: 20 },
  { day: 'Wed', present: 135, absent: 13 },
  { day: 'Thu', present: 140, absent: 8 },
  { day: 'Fri', present: 121, absent: 27 },
  { day: 'Sat', present: 44, absent: 104 },
  { day: 'Today', present: 121, absent: 27 },
]

const DEPT_DATA = [
  { name: 'Engineering', value: 52, color: '#2563EB' },
  { name: 'Sales', value: 31, color: '#16A34A' },
  { name: 'HR', value: 12, color: '#D97706' },
  { name: 'Finance', value: 18, color: '#7C3AED' },
  { name: 'Operations', value: 24, color: '#DC2626' },
  { name: 'Marketing', value: 11, color: '#0891B2' },
]

const PENDING_LEAVES = [
  { id: 1, name: 'Priya Sharma', dept: 'Engineering', type: 'Sick Leave', dates: 'Mar 29 – Mar 30', days: 2, avatar: 'PS' },
  { id: 2, name: 'Rahul Mehta', dept: 'Sales', type: 'Casual Leave', dates: 'Apr 1', days: 1, avatar: 'RM' },
  { id: 3, name: 'Anita Rao', dept: 'HR', type: 'Earned Leave', dates: 'Apr 2 – Apr 4', days: 3, avatar: 'AR' },
  { id: 4, name: 'Vikram Singh', dept: 'Finance', type: 'WFH', dates: 'Mar 29', days: 1, avatar: 'VS' },
  { id: 5, name: 'Sunita Patel', dept: 'Marketing', type: 'Maternity Leave', dates: 'Apr 1 – Apr 30', days: 30, avatar: 'SP' },
]

const RECENT_JOINERS = [
  { name: 'Karthik Iyer', dept: 'Engineering', role: 'Senior Developer', joined: 'Mar 25, 2026', avatar: 'KI' },
  { name: 'Deepa Nair', dept: 'Sales', role: 'Sales Executive', joined: 'Mar 22, 2026', avatar: 'DN' },
  { name: 'Arjun Verma', dept: 'Operations', role: 'Operations Analyst', joined: 'Mar 18, 2026', avatar: 'AV' },
]

const LEAVE_TYPE_COLORS = {
  'Sick Leave': 'bg-red-100 text-red-700',
  'Casual Leave': 'bg-blue-100 text-blue-700',
  'Earned Leave': 'bg-purple-100 text-purple-700',
  'WFH': 'bg-teal-100 text-teal-700',
  'Maternity Leave': 'bg-pink-100 text-pink-700',
}

// ─── Custom tooltip for bar chart ────────────────────────────────────────────

function AttendanceTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null
  return (
    <div className="bg-white border border-gray-200 rounded-lg shadow-lg p-3 text-xs">
      <p className="font-semibold text-gray-900 mb-2">{label}</p>
      <p className="text-green-600">Present: <span className="font-medium">{payload[0]?.value}</span></p>
      <p className="text-red-500">Absent: <span className="font-medium">{payload[1]?.value}</span></p>
    </div>
  )
}

// ─── Custom legend for pie chart ─────────────────────────────────────────────

function DeptLegend({ data }) {
  const total = data.reduce((s, d) => s + d.value, 0)
  return (
    <ul className="space-y-2 mt-2">
      {data.map((d) => (
        <li key={d.name} className="flex items-center justify-between text-xs">
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ background: d.color }} />
            <span className="text-gray-600">{d.name}</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="font-semibold text-gray-900">{d.value}</span>
            <span className="text-gray-400 w-8 text-right">{Math.round(d.value / total * 100)}%</span>
          </div>
        </li>
      ))}
    </ul>
  )
}

// ─── Main component ───────────────────────────────────────────────────────────

export default function Dashboard() {
  return (
    <div className="space-y-6">

      {/* Page header */}
      <div>
        <h2 className="text-2xl font-bold text-gray-900">HR Dashboard</h2>
        <p className="text-sm text-gray-500 mt-0.5">Saturday, 28 March 2026 · Overview of your workforce</p>
      </div>

      {/* ── Stat cards ─────────────────────────────────────────────────────── */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
        {STATS.map((s) => {
          const Icon = s.icon
          return (
            <div key={s.label} className="bg-white rounded-xl border border-gray-200 shadow-sm p-5 flex items-center gap-4">
              <div className={`${s.iconBg} rounded-xl p-3 shrink-0`}>
                <Icon className={`w-6 h-6 ${s.iconColor}`} />
              </div>
              <div className="min-w-0">
                <p className="text-2xl font-bold text-gray-900">{s.value}</p>
                <p className="text-sm text-gray-500 leading-none mt-0.5">{s.label}</p>
                <div className="flex items-center gap-1 mt-1.5">
                  {s.trend === 'up' && <TrendingUp className="w-3 h-3 text-green-500" />}
                  {s.trend === 'down' && <TrendingDown className="w-3 h-3 text-red-500" />}
                  <span className="text-xs text-gray-400">{s.change}</span>
                </div>
              </div>
            </div>
          )
        })}
      </div>

      {/* ── Charts row ─────────────────────────────────────────────────────── */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">

        {/* Attendance bar chart — 2/3 width */}
        <div className="lg:col-span-2 bg-white rounded-xl border border-gray-200 shadow-sm p-5">
          <div className="flex items-center justify-between mb-5">
            <div>
              <p className="text-base font-semibold text-gray-900">Weekly Attendance</p>
              <p className="text-xs text-gray-400 mt-0.5">Present vs Absent — this week</p>
            </div>
            <span className="text-xs font-medium text-blue-600 bg-blue-50 px-2.5 py-1 rounded-full">
              148 total
            </span>
          </div>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={ATTENDANCE_DATA} barSize={18} barGap={4}>
              <CartesianGrid strokeDasharray="3 3" stroke="#F1F5F9" vertical={false} />
              <XAxis
                dataKey="day"
                tick={{ fontSize: 11, fill: '#94A3B8' }}
                axisLine={false}
                tickLine={false}
              />
              <YAxis
                tick={{ fontSize: 11, fill: '#94A3B8' }}
                axisLine={false}
                tickLine={false}
                width={28}
              />
              <Tooltip content={<AttendanceTooltip />} cursor={{ fill: '#F8FAFC' }} />
              <Bar dataKey="present" name="Present" fill="#2563EB" radius={[4, 4, 0, 0]} />
              <Bar dataKey="absent" name="Absent" fill="#FEE2E2" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
          <div className="flex items-center gap-5 mt-3">
            <div className="flex items-center gap-1.5">
              <span className="w-3 h-3 rounded-sm bg-blue-600" />
              <span className="text-xs text-gray-500">Present</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-3 h-3 rounded-sm bg-red-100" />
              <span className="text-xs text-gray-500">Absent</span>
            </div>
          </div>
        </div>

        {/* Department donut — 1/3 width */}
        <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-5">
          <div className="mb-4">
            <p className="text-base font-semibold text-gray-900">By Department</p>
            <p className="text-xs text-gray-400 mt-0.5">Headcount distribution</p>
          </div>
          <ResponsiveContainer width="100%" height={160}>
            <PieChart>
              <Pie
                data={DEPT_DATA}
                cx="50%"
                cy="50%"
                innerRadius={46}
                outerRadius={72}
                paddingAngle={3}
                dataKey="value"
                strokeWidth={0}
              >
                {DEPT_DATA.map((entry) => (
                  <Cell key={entry.name} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip
                formatter={(val, name) => [`${val} employees`, name]}
                contentStyle={{ fontSize: 12, borderRadius: 8, border: '1px solid #E2E8F0' }}
              />
            </PieChart>
          </ResponsiveContainer>
          <DeptLegend data={DEPT_DATA} />
        </div>
      </div>

      {/* ── Bottom row ─────────────────────────────────────────────────────── */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">

        {/* Pending approvals — 2/3 */}
        <div className="lg:col-span-2 bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
          <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100">
            <div>
              <p className="text-base font-semibold text-gray-900">Pending Approvals</p>
              <p className="text-xs text-gray-400 mt-0.5">{PENDING_LEAVES.length} requests awaiting action</p>
            </div>
            <button className="text-xs font-medium text-blue-600 hover:text-blue-800 flex items-center gap-1 transition-colors">
              View all <ChevronRight className="w-3 h-3" />
            </button>
          </div>

          <div className="divide-y divide-gray-50">
            {PENDING_LEAVES.map((req) => (
              <div key={req.id} className="flex items-center gap-4 px-5 py-3.5 hover:bg-gray-50 transition-colors">

                {/* Avatar */}
                <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center shrink-0">
                  <span className="text-blue-700 text-xs font-semibold">{req.avatar}</span>
                </div>

                {/* Info */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <p className="text-sm font-medium text-gray-900">{req.name}</p>
                    <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${LEAVE_TYPE_COLORS[req.type] ?? 'bg-gray-100 text-gray-700'}`}>
                      {req.type}
                    </span>
                  </div>
                  <div className="flex items-center gap-2 mt-0.5">
                    <span className="text-xs text-gray-400">{req.dept}</span>
                    <span className="text-gray-200">·</span>
                    <CalendarDays className="w-3 h-3 text-gray-400" />
                    <span className="text-xs text-gray-500">{req.dates}</span>
                    <span className="text-xs text-gray-400">({req.days}d)</span>
                  </div>
                </div>

                {/* Actions */}
                <div className="flex items-center gap-2 shrink-0">
                  <button className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-green-50 hover:bg-green-100 text-green-700 text-xs font-medium transition-colors">
                    <CheckCircle className="w-3.5 h-3.5" />
                    Approve
                  </button>
                  <button className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-red-50 hover:bg-red-100 text-red-600 text-xs font-medium transition-colors">
                    <XCircle className="w-3.5 h-3.5" />
                    Reject
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Recent joiners — 1/3 */}
        <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
          <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100">
            <div>
              <p className="text-base font-semibold text-gray-900">Recent Joiners</p>
              <p className="text-xs text-gray-400 mt-0.5">Added this month</p>
            </div>
            <button className="text-xs font-medium text-blue-600 hover:text-blue-800 flex items-center gap-1 transition-colors">
              View all <ChevronRight className="w-3 h-3" />
            </button>
          </div>

          <div className="divide-y divide-gray-50">
            {RECENT_JOINERS.map((emp) => (
              <div key={emp.name} className="flex items-center gap-3 px-5 py-4 hover:bg-gray-50 transition-colors">
                <div className="w-9 h-9 rounded-full bg-slate-100 flex items-center justify-center shrink-0">
                  <span className="text-slate-600 text-xs font-semibold">{emp.avatar}</span>
                </div>
                <div className="min-w-0">
                  <p className="text-sm font-medium text-gray-900 truncate">{emp.name}</p>
                  <p className="text-xs text-gray-500 truncate">{emp.role}</p>
                  <p className="text-xs text-gray-400 mt-0.5">{emp.joined}</p>
                </div>
              </div>
            ))}
          </div>

          {/* Quick stat */}
          <div className="mx-4 mb-4 mt-2 p-3 rounded-lg bg-blue-50 border border-blue-100">
            <div className="flex items-center gap-2">
              <AlertCircle className="w-4 h-4 text-blue-600 shrink-0" />
              <p className="text-xs text-blue-700 font-medium">3 new joiners this month</p>
            </div>
            <p className="text-xs text-blue-500 mt-1">Onboarding documents pending for 2 employees.</p>
          </div>
        </div>
      </div>
    </div>
  )
}
