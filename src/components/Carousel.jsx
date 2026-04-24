import React from "react";
import { Carousel as AntCarousel } from "antd";
import { useTranslation } from "react-i18next";
import { useCarousels } from "../hooks/useQueryCarousel";

function Carousel() {
    const { t } = useTranslation();
    const { data: slides, isLoading, isError } = useCarousels();

    const scrollToProduct = (productId) => {
        const element = document.getElementById(`product-${productId}`);
        if (element) {
            element.scrollIntoView({ behavior: 'smooth', block: 'center' });
            element.classList.add('highlight-product');
            setTimeout(() => {
                element.classList.remove('highlight-product');
            }, 2000);
        } else {
            const productsSection = document.querySelector('section.min-h-screen');
            if (productsSection) {
                productsSection.scrollIntoView({ behavior: 'smooth' });
            }
        }
    };

    if (isLoading) return <p className="text-center mt-10 neu-text">{t("loading", "Yuklanmoqda...")}</p>;
    if (isError) return <p className="text-center mt-10 text-red-500">{t("error", "Xatolik yuz berdi!")}</p>;

    return (
        <div className="font-sans py-8 neu-bg min-h-screen">
            <div className="neu-flat rounded-[32px] overflow-hidden relative max-w-[1440px] mx-auto w-full p-3 md:p-6">
                <div className="rounded-[24px] overflow-hidden neu-pressed border-2 border-purple-300">
                    <AntCarousel arrows autoplay effect="fade" dotPosition="bottom">
                        {slides && Array.isArray(slides) && slides.map((item, index) => (
                            <div
                                key={item.id}
                                className="relative h-[450px] md:h-[560px] outline-none"
                            >
                                <img 
                                    src={item.image} 
                                    alt={item.title}
                                    fetchpriority={index === 0 ? "high" : "auto"}
                                    loading={index === 0 ? "eager" : "lazy"}
                                    className="absolute inset-0 w-full h-full object-cover rounded-[24px]"
                                />
                                <div className="absolute inset-0 bg-gradient-to-tr from-purple-900/30 via-teal-500/20 to-cyan-200/15 rounded-[24px] pointer-events-none" />
                                <div className="absolute inset-0 flex flex-col items-start justify-center px-6 md:px-20 text-white pointer-events-none">
                                    <h2 className="text-3xl md:text-5xl font-black uppercase drop-shadow-xl tracking-tight">
                                        {item.title}
                                    </h2>
                                    <p className="mt-3 text-sm md:text-lg font-semibold max-w-xl">
                                        {t('price', 'Narxi')}: ${item.price} - {t('special_offer_desc', 'Faqat bugun eng yaxshi narxda!')}
                                    </p>
                                    <button
                                        type="button"
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            scrollToProduct(item.productId);
                                        }}
                                        className="mt-5 neu-convex px-6 py-3 rounded-full text-sm font-black shadow-lg hover:scale-105 transition-transform pointer-events-auto"
                                    >
                                        {t('shop_now', 'SOTIB OLISH')}
                                    </button>
                                </div>
                            </div>
                        ))}
                    </AntCarousel>
                </div>
            </div>
            <style jsx>{`
                .highlight-product {
                    animation: highlight-pulse 2s ease-out;
                    z-index: 10;
                }
                @keyframes highlight-pulse {
                    0% { transform: scale(1); box-shadow: 0 0 0 0 rgba(126, 34, 206, 0.7); }
                    50% { transform: scale(1.05); box-shadow: 0 0 0 20px rgba(126, 34, 206, 0); }
                    100% { transform: scale(1); box-shadow: 0 0 0 0 rgba(126, 34, 206, 0); }
                }
            `}</style>
        </div>
    );
}

export default Carousel;