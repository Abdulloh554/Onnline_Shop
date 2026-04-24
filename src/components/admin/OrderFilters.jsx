import React from 'react';
import { Button } from 'antd';

const OrderFilters = ({ filter, setFilter, items }) => {
  return (
    <div className="flex flex-wrap gap-3 bg-white p-3 rounded-[30px] shadow-sm border border-gray-100 w-fit mx-auto lg:mx-0">
      {items.map(item => (
        <Button
          key={item.id}
          onClick={() => setFilter(item.id)}
          className={`h-12 px-6 rounded-2xl flex items-center gap-3 font-black text-xs uppercase tracking-widest transition-all
          ${filter === item.id ? 'bg-gray-900 text-white shadow-lg scale-105' : 'bg-gray-50 text-gray-400 border-none hover:bg-gray-100'}`}
        >
          {item.icon} {item.label}
        </Button>
      ))}
    </div>
  );
};

export default OrderFilters;
