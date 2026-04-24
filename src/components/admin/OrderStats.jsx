import React from 'react';
import { Card } from 'antd';

const OrderStats = ({ t, stats }) => {
  return (
    <Card className="rounded-[35px] shadow-sm border-none overflow-hidden">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 bg-gray-900 rounded-2xl flex items-center justify-center text-white text-2xl italic font-black">
            B
          </div>
          <div>
            <h1 className="text-3xl font-black text-gray-900 m-0 tracking-tighter uppercase italic">{t('orders_stream', 'Buyurtmalar Oqimi')}</h1>
            <p className="text-sm text-gray-400 font-medium m-0">{t('orders_desc', 'Jarayonni kuzatish va holatlarni boshqarish')}</p>
          </div>
        </div>
        <div className="flex flex-wrap gap-4">
          <div className="bg-blue-50 px-6 py-3 rounded-2xl border border-blue-100 flex flex-col items-center min-w-[100px]">
            <span className="text-[10px] font-black text-blue-400 uppercase tracking-widest">{t('new', 'Yangi')}</span>
            <span className="text-2xl font-black text-blue-600">{stats.new || 0}</span>
          </div>
          <div className="bg-purple-50 px-6 py-3 rounded-2xl border border-purple-100 flex flex-col items-center min-w-[100px]">
            <span className="text-[10px] font-black text-purple-400 uppercase tracking-widest">{t('accepted', 'Qabul')}</span>
            <span className="text-2xl font-black text-purple-600">{stats.accepted || 0}</span>
          </div>
          <div className="bg-amber-50 px-6 py-3 rounded-2xl border border-amber-100 flex flex-col items-center min-w-[100px]">
            <span className="text-[10px] font-black text-amber-500 uppercase tracking-widest">{t('preparing', 'Tayyorda')}</span>
            <span className="text-2xl font-black text-amber-600">{stats.preparing || 0}</span>
          </div>
          <div className="bg-orange-50 px-6 py-3 rounded-2xl border border-orange-100 flex flex-col items-center min-w-[100px]">
            <span className="text-[10px] font-black text-orange-400 uppercase tracking-widest">{t('shipping', 'Yo\'lda')}</span>
            <span className="text-2xl font-black text-orange-600">{stats.shipping || 0}</span>
          </div>
          <div className="bg-green-50 px-6 py-3 rounded-2xl border border-green-100 flex flex-col items-center min-w-[100px]">
            <span className="text-[10px] font-black text-green-400 uppercase tracking-widest">{t('delivered', 'Yetib borgan')}</span>
            <span className="text-2xl font-black text-green-600">{stats.delivered || 0}</span>
          </div>
        </div>
      </div>
    </Card>
  );
};

export default OrderStats;
