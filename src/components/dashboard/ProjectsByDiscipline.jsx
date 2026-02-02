import React from 'react';
import { motion } from 'framer-motion';
import { PieChart, Pie, Cell, ResponsiveContainer, Legend, Tooltip } from 'recharts';

const DISCIPLINES = {
  architecture: { name: 'Arquitetura', color: '#2563eb' },
  structural: { name: 'Estrutural', color: '#7c3aed' },
  hydrosanitary: { name: 'Hidrossanitário', color: '#0891b2' },
  survey: { name: 'Sondagem', color: '#ea580c' },
  topography: { name: 'Topografia', color: '#16a34a' },
};

export default function ProjectsByDiscipline({ projects }) {
  const data = Object.entries(DISCIPLINES).map(([key, { name, color }]) => ({
    name,
    value: projects.filter(p => p.discipline === key).length,
    color,
  })).filter(d => d.value > 0);

  if (data.length === 0) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100"
      >
        <h3 className="text-lg font-semibold text-slate-900 mb-4">Projetos por Disciplina</h3>
        <div className="h-64 flex items-center justify-center text-slate-400">
          Nenhum projeto cadastrado
        </div>
      </motion.div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100"
    >
      <h3 className="text-lg font-semibold text-slate-900 mb-4">Projetos por Disciplina</h3>
      <div className="h-64">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={data}
              cx="50%"
              cy="50%"
              innerRadius={60}
              outerRadius={90}
              paddingAngle={2}
              dataKey="value"
            >
              {data.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={entry.color} />
              ))}
            </Pie>
            <Tooltip 
              contentStyle={{ 
                borderRadius: '12px', 
                border: 'none', 
                boxShadow: '0 4px 20px rgba(0,0,0,0.1)' 
              }} 
            />
            <Legend />
          </PieChart>
        </ResponsiveContainer>
      </div>
    </motion.div>
  );
}