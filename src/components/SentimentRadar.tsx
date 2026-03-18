import React from 'react';
import { Radar, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, ResponsiveContainer, Tooltip } from 'recharts';

interface SentimentRadarProps {
  sentiment: {
    positive: number;
    negative: number;
    neutral: number;
  };
}

export const SentimentRadar: React.FC<SentimentRadarProps> = ({ sentiment }) => {
  const data = [
    { subject: 'Positive', A: sentiment.positive, fullMark: 100 },
    { subject: 'Negative', A: sentiment.negative, fullMark: 100 },
    { subject: 'Neutral', A: sentiment.neutral, fullMark: 100 },
  ];

  return (
    <div className="w-full h-64">
      <ResponsiveContainer width="100%" height="100%">
        <RadarChart cx="50%" cy="50%" outerRadius="80%" data={data}>
          <PolarGrid stroke="#1A237E" />
          <PolarAngleAxis dataKey="subject" tick={{ fill: '#ffffff', fontSize: 12 }} />
          <PolarRadiusAxis angle={30} domain={[0, 100]} tick={false} axisLine={false} />
          <Radar
            name="Sentiment"
            dataKey="A"
            stroke="#EF6C00"
            fill="#EF6C00"
            fillOpacity={0.6}
          />
          <Tooltip 
            contentStyle={{ backgroundColor: '#1A237E', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px' }}
            itemStyle={{ color: '#ffffff' }}
          />
        </RadarChart>
      </ResponsiveContainer>
    </div>
  );
};
