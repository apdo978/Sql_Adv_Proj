import React from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

const RecentGradesChart = ({ data }) => {
  if (!data || data.length === 0) {
    return <div className="text-gray-500 text-center py-10">No recent grades data available.</div>;
  }

  // Format data
  const chartData = data.map((item, index) => ({
    id: index,
    student: item.studentname,
    course: item.coursename,
    grade: item.grade,
    date: new Date(item.ExamStartedAt).toLocaleDateString(),
    tooltipLabel: `${item.studentname} (${item.coursename})`
  }));

  return (
    <div className="h-80 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart
          data={chartData}
          margin={{ top: 20, right: 30, left: 20, bottom: 5 }}
        >
          <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E5E7EB" />
          <XAxis dataKey="date" axisLine={false} tickLine={false} tick={{ fill: '#6B7280', fontSize: 12 }} />
          <YAxis domain={[0, 100]} axisLine={false} tickLine={false} tick={{ fill: '#6B7280', fontSize: 12 }} />
          <Tooltip 
            contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)' }}
            labelStyle={{ fontWeight: 'bold', color: '#111827', marginBottom: '8px' }}
            formatter={(value, name, props) => [`${value}%`, `Grade`]}
            labelFormatter={(label, payload) => {
              if (payload && payload.length > 0) {
                return payload[0].payload.tooltipLabel + ` - ` + label;
              }
              return label;
            }}
          />
          <Line type="monotone" dataKey="grade" stroke="#8B5CF6" strokeWidth={3} dot={{ r: 4, strokeWidth: 2, fill: '#8B5CF6' }} activeDot={{ r: 6 }} />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
};

export default RecentGradesChart;