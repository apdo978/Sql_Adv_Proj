import React from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';

const ProgressChart = ({ data }) => {
  if (!data || data.length === 0) {
    return <div className="text-gray-500 text-center py-10">No grade history available.</div>;
  }

  // Format data for chart
  const chartData = data.map((item, index) => ({
    name: `Exam ${item.examid}`,
    course: item.coursename,
    grade: item.grade,
    date: new Date(item.ExamStartedAt).toLocaleDateString(),
  }));

  return (
    <div className="h-72 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={chartData} margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
          <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E5E7EB" />
          <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: '#6B7280', fontSize: 12 }} />
          <YAxis domain={[0, 100]} axisLine={false} tickLine={false} tick={{ fill: '#6B7280', fontSize: 12 }} />
          <Tooltip 
            contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)' }}
            labelStyle={{ fontWeight: 'bold', color: '#111827' }}
            itemStyle={{ color: '#3B82F6' }}
            formatter={(value, name, props) => [`${value}%`, `Grade`]}
            labelFormatter={(label, payload) => {
              if (payload && payload.length > 0) {
                return `${payload[0].payload.course} - ${label}`;
              }
              return label;
            }}
          />
          <Line type="monotone" dataKey="grade" stroke="#3B82F6" strokeWidth={3} dot={{ r: 4, strokeWidth: 2 }} activeDot={{ r: 6 }} />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
};

export default ProgressChart;