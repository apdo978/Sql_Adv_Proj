import React from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';

const TopicStrengthsChart = ({ data }) => {
  if (!data || data.length === 0) {
    return <div className="text-gray-500 text-center py-10">No topic data available.</div>;
  }

  // Use a BarChart which looks much better than a RadarChart when there are very few topics (e.g. 1 or 2)
  return (
    <div className="h-72 w-full mt-4">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart
          data={data}
          layout="vertical"
          margin={{ top: 5, right: 30, left: 20, bottom: 5 }}
        >
          <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#E5E7EB" />
          <XAxis type="number" domain={[0, 100]} tick={{ fill: '#6B7280' }} />
          <YAxis 
            type="category" 
            dataKey="topicname" 
            tick={{ fill: '#4B5563', fontSize: 12 }} 
            width={100}
          />
          <Tooltip 
            formatter={(value) => [`${value}%`, 'Strength']}
            cursor={{ fill: '#F3F4F6' }}
            contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)' }}
          />
          <Bar dataKey="strength_percentage" radius={[0, 4, 4, 0]} barSize={32}>
            {data.map((entry, index) => (
              <Cell key={`cell-${index}`} fill="#10B981" />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
};

export default TopicStrengthsChart;