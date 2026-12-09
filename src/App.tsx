import { useEffect, useState } from 'react';
import { useStore } from './store/useStore';
import {
  CartItem,
  DeliveryMethod,
  OrderConfirmation,
  PageRoute,
  PaymentMethod,
  PickupStoreId,
  ProductCatalogItem,
} from './types';
import { Header } from './components/Header';
import { Footer } from './components/Footer';
import { MotionRoot } from './components/ui/MotionWrapper';
import { DragonGoldBackground } from './components/ui/DragonGoldBackground';
import { HomeView } from './views/HomeView';
import { Product3DView } from './views/Product3DView';
import { CartCheckoutView } from './views/CartCheckoutView';

export default function App() {
  const {
    lang,
    theme,
    reducedMotion,
    viewerMode,
    lightingPreset,
    currentPage,
    activeAnchor,
    selectedProductId,
    cart,
    toggleLang,
    toggleTheme,
    toggleReducedMotion,
    setViewerMode,
    setLightingPreset,
    setRoute,
    addCartItem,
    updateCartQty,
    removeCartItem,
    clearCart,
  } = useStore();

  const [initialFinishId, setInitialFinishId] = useState<string | undefined>(undefined);

  // Sync HTML dir/lang for French LTR and Arabic RTL
  useEffect(() => {
    document.documentElement.setAttribute('dir', lang === 'ar' ? 'rtl' : 'ltr');
    document.documentElement.setAttribute('lang', lang);
  }, [lang]);

  // Sync Tailwind .dark class on <html>
  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
  }, [theme]);

  // Sync reduced-motion class on body
  useEffect(() => {
    document.body.classList.toggle('reduced-motion', reducedMotion);
  }, [reducedMotion]);

  // Sync hash navigation
  useEffect(() => {
    const applyHash = () => {
      const h = window.location.hash;
      if (h === '#/bag') {
        setRoute('bag');
      } else if (h.startsWith('#/product/')) {
        const pid = h.replace('#/product/', '') as ProductCatalogItem['id'];
        if (
          pid === 'iphone-16-pro' ||
          pid === 'macbook-pro-14' ||
          pid === 'apple-watch-ultra-2'
        ) {
          setRoute('product', { productId: pid });
        } else {
          setRoute('product');
        }
      } else {
        setRoute('home');
      }
    };
    applyHash();
    window.addEventListener('hashchange', applyHash);
    return () => window.removeEventListener('hashchange', applyHash);
  }, [setRoute]);

  const navigate = (
    page: PageRoute,
    opts?: {
      anchor?: 'iphone' | 'mac' | 'watch';
      productId?: ProductCatalogItem['id'];
      finishId?: string;
    }
  ) => {
    setInitialFinishId(opts?.finishId);
    setRoute(page, opts);

    if (page === 'bag') {
      window.location.hash = '#/bag';
      window.scrollTo({ top: 0, behavior: reducedMotion ? 'auto' : 'smooth' });
    } else if (page === 'product') {
      const pid = opts?.productId ?? selectedProductId;
      window.location.hash = `#/product/${pid}`;
      window.scrollTo({ top: 0, behavior: reducedMotion ? 'auto' : 'smooth' });
    } else {
      window.location.hash = '#/';
      if (opts?.anchor) {
        window.setTimeout(() => {
          const target = document.getElementById(opts.anchor!);
          if (target) {
            target.scrollIntoView({
              behavior: reducedMotion ? 'auto' : 'smooth',
              block: 'start',
            });
          }
        }, 40);
      } else {
        window.scrollTo({ top: 0, behavior: reducedMotion ? 'auto' : 'smooth' });
      }
    }
  };

  const handleAddToBag = (item: Omit<CartItem, 'id' | 'quantity'>) => {
    addCartItem(item);
  };

  const handleCheckoutComplete = (payload: {
    customerName: string;
    customerPhone: string;
    deliveryMethod: DeliveryMethod;
    pickupStore?: PickupStoreId;
    deliveryCity?: string;
    deliveryAddress?: string;
    paymentMethod: PaymentMethod;
  }): OrderConfirmation => {
    const subtotalMad = cart.reduce(
      (sum, item) => sum + item.unitPriceMad * item.quantity,
      0
    );
    const shippingMad =
      payload.deliveryMethod === 'pickup' || subtotalMad >= 5000 ? 0 : 49;
    const totalMad = subtotalMad + shippingMad;
    const tvaMad = Math.round(totalMad - totalMad / 1.2);

    const receipt: OrderConfirmation = {
      orderNumber: `MA-${Math.floor(100000 + Math.random() * 900000)}`,
      createdAt: new Date().toISOString(),
      customerName: payload.customerName,
      customerPhone: payload.customerPhone,
      deliveryMethod: payload.deliveryMethod,
      pickupStore: payload.pickupStore,
      deliveryCity: payload.deliveryCity,
      deliveryAddress: payload.deliveryAddress,
      paymentMethod: payload.paymentMethod,
      items: [...cart],
      subtotalMad,
      shippingMad,
      tvaMad,
      totalMad,
    };

    clearCart();
    return receipt;
  };

  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <MotionRoot reducedMotion={reducedMotion}>
      <div className="relative min-h-screen flex flex-col bg-light-surface dark:bg-dark-surface text-light-on-surface dark:text-dark-on-surface transition-colors duration-200">
        <DragonGoldBackground theme={theme} reducedMotion={reducedMotion} />
        <div className="relative z-10 min-h-screen flex flex-col">
          <Header
          lang={lang}
          onToggleLang={toggleLang}
          theme={theme}
          onToggleTheme={toggleTheme}
          reducedMotion={reducedMotion}
          onToggleMotion={toggleReducedMotion}
          currentPage={currentPage}
          activeAnchor={activeAnchor}
          cartCount={cartCount}
          onNavigate={navigate}
        />

        {currentPage === 'home' && (
          <HomeView
            lang={lang}
            theme={theme}
            reducedMotion={reducedMotion}
            viewerMode={viewerMode}
            onChangeViewerMode={setViewerMode}
            lightingPreset={lightingPreset}
            onChangeLightingPreset={setLightingPreset}
            onInspectProduct={(productId, finishId) =>
              navigate('product', { productId, finishId })
            }
          />
        )}

        {currentPage === 'product' && (
          <Product3DView
            lang={lang}
            theme={theme}
            reducedMotion={reducedMotion}
            viewerMode={viewerMode}
            onChangeViewerMode={setViewerMode}
            lightingPreset={lightingPreset}
            onChangeLightingPreset={setLightingPreset}
            productId={selectedProductId}
            initialFinishId={initialFinishId}
            onSelectProduct={(pid) => navigate('product', { productId: pid })}
            onBack={() => navigate('home')}
            onAddToBag={handleAddToBag}
            onOpenBag={() => navigate('bag')}
          />
        )}

        {currentPage === 'bag' && (
          <CartCheckoutView
            lang={lang}
            cart={cart}
            onUpdateQty={updateCartQty}
            onRemoveItem={removeCartItem}
            onCheckoutComplete={handleCheckoutComplete}
            onBackToShowroom={() => navigate('home')}
          />
        )}

        <Footer lang={lang} />
        </div>
      </div>
    </MotionRoot>
  );
}
