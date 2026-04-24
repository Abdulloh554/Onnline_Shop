import React from 'react';
import { Modal, Radio, Input, Button, Divider } from 'antd';
import { 
  ShoppingCartOutlined, 
  EnvironmentOutlined, 
  UserOutlined, 
  WalletOutlined, 
  CreditCardOutlined, 
  CheckCircleFilled, 
  SafetyCertificateOutlined 
} from '@ant-design/icons';

const CheckoutModal = ({ 
  isOpen, 
  onClose, 
  t, 
  shippingMethod, 
  setShippingMethod, 
  paymentMethod, 
  setPaymentMethod, 
  user, 
  totalItems, 
  subtotal, 
  shipping, 
  tax, 
  total, 
  onFinalCheckout 
}) => {
  return (
    <Modal
      title={null}
      open={isOpen}
      onCancel={onClose}
      footer={null}
      width={950}
      centered
      className="checkout-modal"
      bodyStyle={{ padding: 0, borderRadius: '24px', overflow: 'hidden' }}
    >
      <div className="flex flex-col lg:grid lg:grid-cols-12 min-h-[600px] bg-[#f9fafb]">
        {/* Left Side: Forms */}
        <div className="lg:col-span-8 p-6 md:p-10 space-y-6 overflow-y-auto max-h-[85vh]">
          <header className="flex items-center gap-4 mb-2">
             <div className="w-10 h-10 bg-blue-600 rounded-xl flex items-center justify-center text-white text-xl">
                <ShoppingCartOutlined />
             </div>
             <h2 className="text-2xl font-black text-gray-900 m-0 tracking-tight">{t('checkout_title', 'Buyurtmani rasmiylashtirish')}</h2>
          </header>
          
          {/* Shipping Method */}
          <section className="bg-white rounded-[32px] p-8 shadow-sm border border-gray-100 hover:shadow-md transition-shadow">
             <h3 className="text-base font-black text-gray-800 mb-6 uppercase tracking-widest flex items-center gap-2">
               <EnvironmentOutlined className="text-blue-500" /> {t('delivery_method', 'Olish usuli')}
             </h3>
             <Radio.Group 
               value={shippingMethod} 
               onChange={(e) => setShippingMethod(e.target.value)}
               className="w-full flex gap-3"
             >
                <Radio.Button value="point" className="flex-1 h-16 flex flex-col items-center justify-center rounded-2xl font-bold transition-all border-gray-100 px-0">
                   <span className="block text-sm">Topshirish punkti</span>
                   <span className="block text-[10px] opacity-40 font-normal">0 soʻm • Erta Yuklanadi</span>
                </Radio.Button>
                <Radio.Button value="courier" className="flex-1 h-16 flex flex-col items-center justify-center rounded-2xl font-bold transition-all border-gray-100 px-0">
                   <span className="block text-sm">Kuryer</span>
                   <span className="block text-[10px] opacity-40 font-normal">30 000 soʻm • 1 kunda</span>
                </Radio.Button>
             </Radio.Group>
             <div className={`mt-6 p-5 rounded-[24px] border-2 transition-all flex items-start gap-4 
                ${shippingMethod === 'point' ? 'bg-blue-50/50 border-blue-100' : 'bg-gray-50 border-transparent opacity-60'}`}>
                <div className="w-12 h-12 bg-white text-blue-600 rounded-2xl flex items-center justify-center shadow-sm border border-blue-50 shrink-0">
                   <EnvironmentOutlined className="text-xl" />
                </div>
                <div className="flex-1">
                   <p className="font-bold text-gray-900 m-0 text-base">Online Shop Yunusobod</p>
                   <p className="text-sm text-gray-500 m-0 font-medium">19-mavze, Amir Temur ko'chasi, 42-uy</p>
                   <div className="flex items-center gap-2 mt-2">
                      <CheckCircleFilled className="text-emerald-500 text-xs" />
                      <span className="text-[10px] text-emerald-600 font-bold uppercase tracking-widest">Ayni damda ochiq</span>
                   </div>
                </div>
                <Button type="link" className="font-black text-blue-600 text-xs uppercase tracking-wider">{t('change', 'O\'zgartirish')}</Button>
             </div>
          </section>

          {/* Recipient */}
          <section className="bg-white rounded-[32px] p-8 shadow-sm border border-gray-100 hover:shadow-md transition-shadow">
             <h3 className="text-base font-black text-gray-800 mb-6 uppercase tracking-widest flex items-center gap-2">
               <UserOutlined className="text-blue-500" /> {t('recipient', 'Oluvchi')}
             </h3>
             <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                   <label className="text-[10px] font-black uppercase tracking-widest text-gray-400 ml-1">To'liq ism</label>
                   <Input 
                     prefix={<UserOutlined className="text-gray-400" />} 
                     placeholder="Masalan: Abdulloh" 
                     defaultValue={user?.username || ''}
                     className="h-14 rounded-2xl border-gray-100 bg-gray-50/50 hover:bg-white focus:bg-white transition-all px-4 font-bold" 
                   />
                </div>
                <div className="space-y-2">
                   <label className="text-[10px] font-black uppercase tracking-widest text-gray-400 ml-1">Telefon raqam</label>
                   <Input 
                      prefix={<span className="text-gray-400 font-black">+998</span>} 
                      placeholder="XX XXX XX XX" 
                      className="h-14 rounded-2xl border-gray-100 bg-gray-50/50 hover:bg-white focus:bg-white transition-all px-4 font-bold" 
                   />
                </div>
             </div>
          </section>

          {/* Payment Method */}
          <section className="bg-white rounded-[32px] p-8 shadow-sm border border-gray-100 hover:shadow-md transition-shadow">
             <h3 className="text-base font-black text-gray-800 mb-6 uppercase tracking-widest flex items-center gap-2">
               <WalletOutlined className="text-blue-500" /> {t('payment_method', 'To\'lov turi')}
             </h3>
             <div className="space-y-3">
                {[
                  { id: 'card_uzum', title: 'Onlayn karta orqali', desc: 'Humo, Uzcard, Visa, MasterCard', icon: <CreditCardOutlined />, badge: '5% CASHBACK' },
                  { id: 'installments', title: 'Muddatli toʻlov', desc: 'Muddatli toʻlovga - 4 oyga boʻlib', icon: <WalletOutlined />, badge: '0% KOMISSIYA' },
                  { id: 'cash', title: 'Olinganda toʻlash', desc: 'Naqd pul yoki karta orqali', icon: <EnvironmentOutlined /> }
                ].map(method => (
                  <div 
                    key={method.id}
                    onClick={() => setPaymentMethod(method.id)}
                    className={`group p-5 rounded-[24px] border-2 transition-all cursor-pointer flex items-center justify-between
                    ${paymentMethod === method.id ? 'border-blue-500 bg-blue-50/20 shadow-sm' : 'border-gray-50 hover:border-gray-200 bg-white'}`}
                  >
                     <div className="flex items-center gap-5">
                        <div className={`w-14 h-14 rounded-2xl flex items-center justify-center text-2xl transition-all
                        ${paymentMethod === method.id ? 'bg-blue-600 text-white shadow-lg' : 'bg-gray-100 text-gray-400'}`}>
                           {method.icon}
                        </div>
                        <div>
                           <p className="font-black text-gray-900 m-0 text-base">{method.title}</p>
                           <p className="text-xs text-gray-400 m-0 font-medium">{method.desc}</p>
                        </div>
                     </div>
                     <div className="flex items-center gap-4">
                        {method.badge && (
                          <span className={`text-[10px] font-black px-3 py-1 rounded-full transition-all
                          ${paymentMethod === method.id ? 'bg-blue-600 text-white' : 'bg-blue-50 text-blue-600'}`}>
                             {method.badge}
                          </span>
                        )}
                        <div className={`w-6 h-6 rounded-full border-2 transition-all flex items-center justify-center
                        ${paymentMethod === method.id ? 'border-blue-500' : 'border-gray-200'}`}>
                           {paymentMethod === method.id && <div className="w-3 h-3 bg-blue-500 rounded-full animate-pulse" />}
                        </div>
                     </div>
                  </div>
                ))}
             </div>
          </section>
        </div>

        {/* Right Side: Summary */}
        <div className="lg:col-span-4 bg-white p-6 md:p-10 flex flex-col border-l border-gray-100 shadow-[-10px_0_30px_rgba(0,0,0,0.02)]">
           <div className="flex-1">
              <div className="flex items-center gap-3 mb-10">
                 <div className="w-2 h-8 bg-blue-600 rounded-full"></div>
                 <h3 className="text-2xl font-black text-gray-900 m-0 tracking-tight">{t('your_order', 'Buyurtma')}</h3>
              </div>
              <div className="space-y-5">
                 <div className="flex justify-between items-center h-8">
                    <span className="text-gray-400 font-bold uppercase text-[10px] tracking-widest">{totalItems} ta mahsulot</span>
                    <span className="font-black text-gray-800 text-lg">${subtotal.toFixed(2)}</span>
                 </div>
                 <div className="flex justify-between items-center h-8">
                    <span className="text-gray-400 font-bold uppercase text-[10px] tracking-widest">{t('delivery', 'Yetkazib berish')}</span>
                    <span className="font-black text-emerald-500 text-xs uppercase tracking-widest">BEPUL</span>
                 </div>
                 <div className="flex justify-between items-center h-8">
                    <span className="text-gray-400 font-bold uppercase text-[10px] tracking-widest">{t('tax', 'Soliq')}</span>
                    <span className="font-black text-gray-800 text-lg">${tax.toFixed(2)}</span>
                 </div>
                 <div className="pt-6 mt-6 border-t border-dashed border-gray-200">
                    <div className="flex flex-col gap-1 mb-10">
                       <span className="text-[10px] font-black text-gray-400 uppercase tracking-[0.3em]">{t('total_to_pay', 'TO\'LOV SUMMASI')}</span>
                       <span className="text-5xl font-black text-gray-900 tracking-tighter leading-none">${total.toFixed(2)}</span>
                    </div>
                 </div>
              </div>
              <div className="bg-emerald-50 rounded-2xl p-4 border border-emerald-100 flex items-center gap-3">
                 <SafetyCertificateOutlined className="text-emerald-500 text-xl" />
                 <p className="text-[10px] text-emerald-700 font-bold leading-relaxed m-0 uppercase tracking-widest">
                    Kafolatlangan xavfsiz to'lov tizimi orqali ishlanmoqda
                 </p>
              </div>
           </div>
           <div className="pt-8 space-y-5">
              <Button 
                type="primary" 
                size="large" 
                block
                className="h-20 rounded-[28px] text-lg font-black uppercase tracking-widest shadow-2xl hover:scale-[1.03] transition-all border-none"
                style={{ background: '#7e22ce', boxShadow: '0 15px 40px rgba(126, 34, 206, 0.3)' }}
                onClick={onFinalCheckout}
              >
                {t('finalize_order', 'Rasmiylashtirish')}
              </Button>
              <div className="px-6 text-center">
                 <p className="text-[9px] text-gray-300 leading-relaxed font-medium uppercase tracking-widest">
                    Buyurtma berish orqali siyosatimizga <br/> <span className="text-blue-400 underline cursor-pointer">rozilik bildirasiz</span>
                 </p>
              </div>
           </div>
        </div>
      </div>
    </Modal>
  );
};

export default CheckoutModal;
