import React from 'react';
import { Button, Popconfirm, Tooltip } from 'antd';
import { DeleteOutlined, MinusOutlined, PlusOutlined } from '@ant-design/icons';

const CartItem = ({ item, t, onUpdateQuantity, onRemove, isUpdatePending, isRemovePending }) => {
  return (
    <div className="group bg-white/70 hover:bg-white rounded-[32px] p-4 md:p-6 mb-4 flex flex-col md:flex-row items-center gap-6 transition-all border border-transparent hover:border-blue-100 hover:shadow-xl hover:shadow-blue-500/5">
      {/* Product Image */}
      <div className="w-24 h-24 md:w-32 md:h-32 rounded-[24px] overflow-hidden bg-gray-50 flex-shrink-0 border border-gray-100 p-2">
        <img 
          src={item.product?.image} 
          alt={item.product?.title} 
          className="w-full h-full object-contain group-hover:scale-110 transition-transform duration-500" 
        />
      </div>

      {/* Product Info */}
      <div className="flex-1 text-center md:text-left">
        <h3 className="text-lg md:text-xl font-black mb-1 neu-text line-clamp-1">{item.product?.title}</h3>
        <p className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-4">{item.product?.category_uz || item.product?.category}</p>
        
        <div className="flex items-center justify-center md:justify-start gap-4">
          <div className="flex items-center gap-1 bg-gray-50/80 p-1 rounded-2xl border border-gray-100">
            <Button 
                shape="circle" 
                size="small"
                icon={<MinusOutlined />} 
                onClick={() => onUpdateQuantity(item.id, item.quantity - 1)}
                disabled={item.quantity <= 1 || isUpdatePending}
                className="border-none shadow-sm hover:scale-110"
            />
            <span className="w-10 text-center font-black text-lg">{item.quantity}</span>
            <Button 
                shape="circle" 
                size="small"
                icon={<PlusOutlined />} 
                onClick={() => onUpdateQuantity(item.id, item.quantity + 1)}
                disabled={isUpdatePending}
                className="border-none shadow-sm hover:scale-110"
            />
          </div>
          
          <Popconfirm 
            title={t('confirm_remove', 'O\'chirilsinmi?')} 
            onConfirm={() => onRemove(item.id)}
            okText="Ha"
            cancelText="Yo'q"
            okButtonProps={{ danger: true, className: 'rounded-lg' }}
            cancelButtonProps={{ className: 'rounded-lg' }}
          >
            <Button 
              danger 
              type="text" 
              shape="circle" 
              icon={<DeleteOutlined className="text-base" />} 
              loading={isRemovePending}
              className="w-10 h-10 text-red-400 opacity-40 hover:opacity-100 hover:bg-red-50" 
            />
          </Popconfirm>
        </div>
      </div>

      {/* Price Info */}
      <div className="text-center md:text-right flex flex-col items-center md:items-end gap-1 px-4">
        <span className="text-2xl font-black text-gray-900 tracking-tighter">
          ${(item.product?.price * item.quantity).toFixed(2)}
        </span>
        {item.quantity > 1 && (
            <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">
                ${item.product?.price} / dona
            </span>
        )}
      </div>
    </div>
  );
};

export default CartItem;
