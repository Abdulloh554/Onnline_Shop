import React, { useMemo, useState } from 'react';
import { useTranslation } from "react-i18next";
import { Button, Empty, message, Badge, Divider, Input } from 'antd';
import { 
  ShoppingCartOutlined,
  ShoppingOutlined,
  ArrowLeftOutlined
} from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useCart, useUpdateCartQuantity, useRemoveFromCart } from '../hooks/useQueryCart';
import { useQueryClient } from '@tanstack/react-query';
import { api } from '../api/api';
import CartItem from '../components/cart/CartItem';
import CheckoutModal from '../components/cart/CheckoutModal';

function Card() {
  const { t, i18n } = useTranslation();
  const { user } = useAuth();
  const navigate = useNavigate();
  
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
  const [shippingMethod, setShippingMethod] = useState('point');
  const [paymentMethod, setPaymentMethod] = useState('cash');
  const [promoCode, setPromoCode] = useState('');
  const [discountPercent, setDiscountPercent] = useState(0);
  
  const queryClient = useQueryClient();

  const { data: cart = [], isLoading } = useCart(user?.id);
  const updateQuantityMutation = useUpdateCartQuantity();
  const removeMutation = useRemoveFromCart();

  const subtotal = useMemo(() => 
    cart.reduce((sum, item) => sum + (Number(item.product?.price || 0) * Number(item.quantity || 0)), 0), 
  [cart]);

  const totalItems = useMemo(() => 
    cart.reduce((sum, item) => sum + Number(item.quantity || 0), 0), 
  [cart]);

  const shipping = subtotal > 1500 ? 0 : (subtotal === 0 ? 0 : 25);
  const tax = subtotal * 0.05;
  const discountAmount = subtotal * discountPercent;
  const total = subtotal + shipping + tax - discountAmount;

  const isAnyActionPending = updateQuantityMutation.isPending || removeMutation.isPending;

  const handleApplyPromo = () => {
    if (promoCode.toUpperCase() === 'YANGIYIL20') {
      setDiscountPercent(0.2);
      message.success(t('promo_success', 'Promo kod qabul qilindi! 20% chegirma berildi.'));
    } else {
      setDiscountPercent(0);
      message.error(t('promo_error', 'Bunday promo kod mavjud emas.'));
    }
  };

  const handleUpdateQuantity = (id, newQty) => {
    updateQuantityMutation.mutate({ id, quantity: newQty });
  };

  const handleFinalCheckout = async () => {
    if (cart.length === 0) return;

    message.loading({ content: t('processing_order', 'Buyurtma rasmiylashtirilmoqda...'), key: 'checkout' });
    
    try {
      const orderData = {
         userId: String(user.id),
         username: user.username,
         date: new Date().toISOString(),
         status: 'new',
         items: cart.map(i => ({
           id: i.productId,
           title: i.product?.title_en || i.product?.title,
           quantity: i.quantity,
           price: i.product?.price
         })),
         subtotal: Number(subtotal),
         shipping: Number(shipping),
         tax: Number(tax),
         total: Number(total),
         address: shippingMethod === 'point' ? 'Online Shop Yunusobod, 19-mavze, 42-uy' : 'Kuryer orqali yetkazish',
         paymentMethod
      };

      await api.post('/orders', orderData);

      const clearCartPromises = cart.map(item => api.delete(`/cart/${item.id}`));
      await Promise.all(clearCartPromises);

      // Cache ni yangilash -> savatni bo'shatadi
      queryClient.invalidateQueries({ queryKey: ["cart", user?.id] });

      message.success({ content: t('order_success', 'Buyurtmangiz muvaffaqiyatli qabul qilindi!'), key: 'checkout', duration: 3 });
      setIsCheckoutOpen(false);
      
      setTimeout(() => {
        navigate('/login'); // Checkoutdan keyin profilga yo'naltirish history ko'rish u-n
      }, 2000);

    } catch (error) {
      console.error("Checkout Error:", error);
      message.error({ 
        content: error.response?.data?.message || t('checkout_error', "Xatolik yuz berdi. Iltimos qaytadan urinib ko'ring."), 
        key: 'checkout',
        duration: 4
      });
    }
  };

  if (!user) {
    return (
      <div className="min-h-screen neu-bg flex items-center justify-center px-6">
        <div className="max-w-md w-full neu-flat rounded-[40px] p-12 text-center">
          <ShoppingCartOutlined className="text-6xl text-blue-500 mb-8" />
          <h2 className="text-3xl font-black mb-4 neu-text">{t('cart', 'Savat')}</h2>
          <Button type="primary" size="large" block onClick={() => navigate('/login')} className="h-14 rounded-2xl font-bold bg-blue-600 border-none">
            {t('login', 'Kirish')}
          </Button>
        </div>
      </div>
    );
  }

  if (isLoading) return <div className="min-h-screen neu-bg flex items-center justify-center"><Badge status="processing" text="Loading cart..." /></div>;

  return (
    <div className="min-h-screen neu-bg py-8 md:py-16 px-4 md:px-8 font-sans">
      <div className="max-w-6xl mx-auto">
        <div className="flex items-center justify-between mb-12">
            <Button 
                type="text" 
                icon={<ArrowLeftOutlined />} 
                onClick={() => navigate('/')}
                className="font-bold uppercase tracking-widest text-xs opacity-60 hover:opacity-100 flex items-center gap-2"
            >
                {t('continue_shopping', 'Xaridni davom ettirish')}
            </Button>
            <h1 className="text-4xl md:text-6xl font-black italic neu-text uppercase tracking-tighter m-0">
               {t('cart', 'Savat')}
            </h1>
            <div className="hidden md:flex items-center gap-2 bg-blue-500 text-white px-4 py-1.5 rounded-full font-black text-xs uppercase tracking-widest">
                <ShoppingOutlined /> {totalItems} mahsulot
            </div>
        </div>

        {cart.length === 0 ? (
          <div className="neu-flat rounded-[50px] p-16 md:p-32 text-center bg-white/40">
            <Empty 
                imageStyle={{ height: 200 }} 
                description={<span className="text-2xl font-black opacity-30 uppercase tracking-widest italic">{t('cart_empty', 'Savat bo\'sh')}</span>} 
            />
            <Button 
                shape="round" 
                size="large" 
                onClick={() => navigate('/')} 
                className="mt-12 h-20 px-12 text-lg font-black uppercase tracking-[0.2em] bg-blue-600 text-white border-none shadow-2xl hover:scale-110 transition-all"
            >
                {t('start_shopping', 'Xaridni boshlash')}
            </Button>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 md:gap-12">
            <div className="lg:col-span-2 space-y-4">
              {cart.map(item => (
                <CartItem 
                  key={item.id} 
                  item={item} 
                  t={t} 
                  onUpdateQuantity={handleUpdateQuantity}
                  onRemove={(id) => removeMutation.mutate(id)}
                  isUpdatePending={updateQuantityMutation.isPending}
                  isRemovePending={removeMutation.isPending}
                />
              ))}
            </div>

            <div className="lg:col-span-1">
             <div className="neu-flat rounded-[40px] p-8 sticky top-24 bg-white/60 backdrop-blur-xl border-white">
                <h2 className="text-xl font-black mb-8 italic uppercase tracking-widest opacity-40">{t('order_summary', 'Buyurtma xulosasi')}</h2>
                
                <div className="mb-8">
                   <div className="flex justify-between items-end mb-2">
                      <span className="text-[10px] font-black uppercase tracking-widest opacity-60">
                         {subtotal >= 1500 ? t('free_shipping_unlocked', 'Bepul yetkazib berish!') : t('get_free_shipping', 'Bepul yetkazib berish uchun harakat qiling')}
                      </span>
                      <span className="text-xs font-black text-blue-500">${subtotal.toFixed(0)} / $1500</span>
                   </div>
                   <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                      <div 
                         className="h-full bg-blue-500 transition-all duration-1000" 
                         style={{ width: `${Math.min((subtotal / 1500) * 100, 100)}%` }}
                      ></div>
                   </div>
                </div>

                <div className="space-y-4">
                   <div className="flex justify-between items-center text-sm font-bold opacity-70">
                      <span>{t('subtotal', 'Oraliq jami')}</span>
                      <span>${subtotal.toFixed(2)}</span>
                   </div>
                   <div className="flex justify-between items-center text-sm font-bold opacity-70">
                      <span>{t('shipping', 'Dostavka')}</span>
                      <span>{shipping === 0 ? '$0.00' : `$${shipping.toFixed(2)}`}</span>
                   </div>
                   <div className="flex justify-between items-center text-sm font-bold opacity-70">
                      <span>{t('tax', 'Soliq')}</span>
                      <span>${tax.toFixed(2)}</span>
                   </div>
                   {discountPercent > 0 && (
                      <div className="flex justify-between items-center text-sm font-bold text-green-500">
                         <span>{t('discount', 'Chegirma')} (-20%)</span>
                         <span>-${discountAmount.toFixed(2)}</span>
                      </div>
                   )}
                   
                   <div className="flex gap-2 mt-4">
                     <Input 
                        placeholder={t('promo_code', 'Promo kod')} 
                        value={promoCode}
                        onChange={(e) => setPromoCode(e.target.value)}
                        className="rounded-xl font-bold"
                     />
                     <Button type="default" onClick={handleApplyPromo} className="rounded-xl font-black">
                        {t('apply', 'Qo\'llash')}
                     </Button>
                   </div>

                   <Divider className="my-4 m-0" />
                   <div className="flex justify-between items-end mb-6">
                      <span className="text-base font-black text-gray-400 uppercase tracking-widest mb-0.5">{t('total', 'Jami')}</span>
                      <span className="text-3xl font-black text-blue-600 tracking-tighter">${total.toFixed(2)}</span>
                   </div>
                   <Button 
                      type="primary" 
                      block 
                      disabled={total === 0 || isAnyActionPending} 
                      className="h-14 rounded-2xl text-base font-black uppercase tracking-widest shadow-xl transition-all border-none"
                      style={{ background: 'linear-gradient(135deg, #3b82f6 0%, #1d4ed8 100%)' }}
                      onClick={() => setIsCheckoutOpen(true)}
                    >
                      {t('checkout_btn', 'Rasmiylashtirish')}
                    </Button>
                </div>
             </div>
          </div>
        </div>
        )}
      </div>

      <CheckoutModal 
         isOpen={isCheckoutOpen}
         onClose={() => setIsCheckoutOpen(false)}
         t={t}
         shippingMethod={shippingMethod}
         setShippingMethod={setShippingMethod}
         paymentMethod={paymentMethod}
         setPaymentMethod={setPaymentMethod}
         user={user}
         totalItems={totalItems}
         subtotal={subtotal}
         shipping={shipping}
         tax={tax}
         total={total}
         onFinalCheckout={handleFinalCheckout}
      />
    </div>
  );
}

export default Card;