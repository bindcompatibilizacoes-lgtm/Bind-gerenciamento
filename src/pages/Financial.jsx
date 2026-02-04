import React, { useState } from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

export default function Financial() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Financeiro</h1>
        <p className="text-slate-500 mt-1">Gestão completa do financeiro</p>
      </div>

      <Tabs defaultValue="overview" className="w-full">
        <TabsList>
          <TabsTrigger value="overview">Visão Geral</TabsTrigger>
          <TabsTrigger value="payments">Pagamentos</TabsTrigger>
          <TabsTrigger value="expenses">Gastos Mensais</TabsTrigger>
          <TabsTrigger value="distributions">Distribuição de Lucros</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="mt-6">
          <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-8">
            <h3 className="text-lg font-semibold text-slate-900 mb-4">Visão Geral Financeira</h3>
            <p className="text-slate-500">Em desenvolvimento...</p>
          </div>
        </TabsContent>

        <TabsContent value="payments" className="mt-6">
          <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-8">
            <h3 className="text-lg font-semibold text-slate-900 mb-4">Pagamentos</h3>
            <p className="text-slate-500">Em desenvolvimento...</p>
          </div>
        </TabsContent>

        <TabsContent value="expenses" className="mt-6">
          <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-8">
            <h3 className="text-lg font-semibold text-slate-900 mb-4">Gastos Mensais</h3>
            <p className="text-slate-500">Em desenvolvimento...</p>
          </div>
        </TabsContent>

        <TabsContent value="distributions" className="mt-6">
          <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-8">
            <h3 className="text-lg font-semibold text-slate-900 mb-4">Distribuição de Lucros</h3>
            <p className="text-slate-500">Em desenvolvimento...</p>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}