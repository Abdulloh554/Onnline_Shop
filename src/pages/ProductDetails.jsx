import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Button, message, Badge, Rate, Divider, Progress } from 'antd';
import { ArrowLeftOutlined, ShoppingCartOutlined, HeartOutlined, HeartFilled } from '@ant-design/icons';
import { useProduct } from '../hooks/useQueryProduct';
import { useAuth } from '../context/AuthContext';
import { useCart, useAddToCart } from '../hooks/useQueryCart';
import { useLikes, useToggleLike } from '../hooks/useQueryLikes';

function ProductDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { t, i18n } = useTranslation();
  const { user } = useAuth();

  const { data: product, isLoading, isError } = useProduct(id);
  const userId = user?.id;

  const { data: likes } = useLikes(userId);
  const { data: cart } = useCart(userId);

  const toggleLikeMutation = useToggleLike(userId);
  const addToCartMutation = useAddToCart(userId);

  const safeLikes = Array.isArray(likes) ? likes : [];
  const safeCart = Array.isArray(cart) ? cart : [];

  const isLocallyLiked = product && safeLikes.some((l) => String(l.productId) === String(product.id));

  // Fake stock random generated from id
  const stockCount = product ? Math.max(0, parseInt(product.id, 16) % 15 || 5) : 0;

  const [activeTab, setActiveTab] = useState('description');

  const lang = i18n.language.substring(0, 2);
  const displayTitle = product[`title_${lang}`] || product.title_en || product.title;
  const displayCategory = product[`category_${lang}`] || product.category_en || product.category;

  React.useEffect(() => {
    if (product) {
      document.title = `${displayTitle} | Online Shop`;
      const metaDescription = document.querySelector('meta[name="description"]');
      if (metaDescription) {
        metaDescription.setAttribute('content', `${displayTitle} - ${displayCategory}. Buy now at Online Shop for $${product.price}.`);
      }
    }
    return () => {
      document.title = 'Online Shop | Premium E-commerce Experience';
    };
  }, [product, displayTitle, displayCategory, lang]);

  if (isLoading) {
    return (
      <div className="min-h-screen py-20 flex justify-center items-center neu-bg">
        <Badge status="processing" text={t('loading', 'Yuklanmoqda...')} />
      </div>
    );
  }

  if (isError || !product) {
    return (
      <div className="min-h-screen py-20 flex flex-col items-center neu-bg">
        <h2 className="text-3xl font-black mb-4">{t('not_found', "Mahsulot topilmadi")}</h2>
        <Button type="primary" onClick={() => navigate(-1)}>{t('go_back', "Orqaga qaytish")}</Button>
      </div>
    );
  }

  const handleToggleLike = async () => {
    if (!userId) {
      message.warning(t("login_required", "Iltimos, tizimga kiring"));
      return;
    }
    const existingLike = safeLikes.find((l) => String(l.productId) === String(product.id));
    try {
      await toggleLikeMutation.mutateAsync({ product, existingLike });
      message.success(
        isLocallyLiked
          ? t("removed_from_likes", "Yoqtirganlardan olib tashlandi")
          : t("added_to_likes", "Yoqtirganlarlariga qo'shildi")
      );
    } catch {
      message.error(t("error", "Xatolik yuz berdi"));
    }
  };

  const handleAddToCart = async () => {
    if (!userId) {
      message.warning(t("login_required", "Iltimos, tizimga kiring"));
      return;
    }
    const existingItem = safeCart.find((c) => String(c.productId) === String(product.id));
    try {
      await addToCartMutation.mutateAsync({ product, existingItem });
      message.success(t("added_to_cart", "Savatga qo'shildi"));
    } catch {
      message.error(t("error", "Xatolik yuz berdi"));
    }
  };

  return (
    <div className="min-h-screen neu-bg py-8 md:py-16 px-4 md:px-8 font-sans">
      <div className="max-w-6xl mx-auto">

        {/* Back Button */}
        <Button
          type="text"
          icon={<ArrowLeftOutlined />}
          onClick={() => navigate(-1)}
          className="mb-8 font-bold uppercase tracking-widest text-xs opacity-60 hover:opacity-100 flex items-center gap-2"
        >
          {t('go_back', 'Orqaga')}
        </Button>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-12 mb-16">
          {/* Image Section */}
          <div className="neu-flat rounded-[40px] p-4 flex items-center justify-center relative bg-white/40 group">
            <img 
              src={product.image} 
              alt={displayTitle}
              fetchpriority="high"
              className="w-full aspect-square rounded-[30px] object-cover transition-transform duration-500 group-hover:scale-[1.02]"
            />
            <button
              onClick={handleToggleLike}
              disabled={toggleLikeMutation.isPending}
              className="absolute top-8 right-8 w-14 h-14 bg-white/80 backdrop-blur-md rounded-full flex items-center justify-center text-3xl shadow-xl hover:scale-110 active:scale-95 transition-all text-red-500 disabled:opacity-50"
            >
              {isLocallyLiked ? <HeartFilled /> : <HeartOutlined className="text-gray-400" />}
            </button>
            {stockCount === 0 && (
              <div className="absolute top-8 left-8 bg-red-600 text-white px-4 py-1.5 rounded-full font-black text-sm uppercase shadow-lg">
                {t('out_of_stock', 'Sotuvda qolmadi')}
              </div>
            )}
          </div>

          {/* Details Section */}
          <div className="flex flex-col justify-center">
            <h3 className="text-sm font-black uppercase tracking-widest text-blue-500 mb-2">{displayCategory}</h3>
            <h1 className="text-3xl md:text-5xl font-black neu-text leading-tight mb-4">{displayTitle}</h1>

            <div className="flex items-center gap-4 mb-6">
              <Rate disabled defaultValue={4 + Math.random()} className="text-orange-400 text-sm" />
              <span className="text-sm font-bold opacity-60">(128 {t('reviews', 'sharhlar')})</span>
            </div>

            <div className="flex items-end gap-4 mb-8">
              <span className="text-4xl md:text-6xl font-black text-blue-600 tracking-tighter">${product.price}</span>
              {product.originalPrice && (
                <span className="text-2xl font-bold line-through opacity-40 pb-1.5">${product.originalPrice}</span>
              )}
            </div>

            <div className="mb-8">
              <div className="flex justify-between items-center mb-2">
                <span className="text-sm font-bold opacity-70 uppercase tracking-widest">{t('availability', 'Omborda:')}</span>
                <span className={`text-sm font-black ${stockCount > 0 ? 'text-green-500' : 'text-red-500'}`}>
                  {stockCount > 0 ? `${stockCount} ${t('pieces_left', 'dona qoldi')}` : t('out_of_stock', 'Sotuvda qolmadi')}
                </span>
              </div>
              <Progress percent={Math.min((stockCount / 20) * 100, 100)} showInfo={false} strokeColor={stockCount > 0 ? "#10b981" : "#ef4444"} />
            </div>

            <div className="flex gap-4">
              <Button
                type="primary"
                size="large"
                icon={<ShoppingCartOutlined />}
                disabled={stockCount === 0 || addToCartMutation.isPending}
                onClick={handleAddToCart}
                className="flex-1 h-16 rounded-2xl text-base font-black uppercase tracking-widest bg-blue-600 border-none shadow-xl hover:scale-105 transition-all disabled:hover:scale-100"
              >
                {addToCartMutation.isPending ? "..." : t('add_to_cart', 'Savatga qo\'shish')}
              </Button>
            </div>
          </div>
        </div>

        {/* Tabs Section */}
        <div className="neu-flat rounded-[40px] p-8 md:p-12 overflow-hidden bg-white/30">
          <div className="flex border-b border-gray-200/50 mb-8">
            <button
              onClick={() => setActiveTab('description')}
              className={`pb-4 px-6 font-black uppercase tracking-widest text-sm transition-all border-b-2 ${activeTab === 'description' ? 'border-blue-500 text-blue-600' : 'border-transparent opacity-50 hover:opacity-100'}`}
            >
              {t('description', 'Tavsif')}
            </button>
            <button
              onClick={() => setActiveTab('reviews')}
              className={`pb-4 px-6 font-black uppercase tracking-widest text-sm transition-all border-b-2 ${activeTab === 'reviews' ? 'border-blue-500 text-blue-600' : 'border-transparent opacity-50 hover:opacity-100'}`}
            >
              {t('reviews', 'Sharhlar')}
            </button>
          </div>

          {activeTab === 'description' && (
            <div className="text-lg opacity-80 leading-relaxed font-medium">
              {t('fake_desc_1', 'Ushbu mukammal mahsulot aynan siz uchun yaratilgan. Zamonaviy dizayn va yuqori sifatli materiallar uning uzoq muddat xizmat qilishini ta\'minlaydi.')}
              <br /><br />
              {t('fake_desc_2', 'Bizning onlayn do\'kondan xarid qilib, rasmiy kafolat va tezkor yetkazib berish xizmatidan foydalanishingiz mumkin. Savollaringiz bo\'lsa biz bilan bog\'laning.')}
            </div>
          )}

          {activeTab === 'reviews' && (
            <div className="space-y-8">
              <div className="bg-white/50 p-6 rounded-3xl">
                <div className="flex justify-between items-center mb-3">
                  <span className="font-black text-blue-600">Alisher U.</span>
                  <Rate disabled defaultValue={5} className="text-orange-400 text-xs" />
                </div>
                <p className="opacity-80 font-medium">"Juda zo'r sifatli mahsulot ekan. Yetkazib berish ham aytilgan vaqtdan tez keldi. Tavsiya qilaman!"</p>
              </div>
              <div className="bg-white/50 p-6 rounded-3xl">
                <div className="flex justify-between items-center mb-3">
                  <span className="font-black text-blue-600">Malika K.</span>
                  <Rate disabled defaultValue={4} className="text-orange-400 text-xs" />
                </div>
                <p className="opacity-80 font-medium">"Narxiga nisbatan yomon emas. Faqat rangi rasmdegidan sal ochiqroq ekan."</p>
              </div>
            </div>
          )}
        </div>

      </div>
    </div>
  );
}

export default ProductDetails;
