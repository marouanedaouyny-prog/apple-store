import React, { useState } from 'react';
import { formatMad } from '../data/storeData';
import { TRANSLATIONS } from '../data/translations';
import {
  CartItem,
  DeliveryMethod,
  Lang,
  OrderConfirmation,
  PaymentMethod,
  PickupStoreId,
} from '../types';
import { ResilientImage } from '../components/ResilientImage';
import { RevealSection, SpringButton } from '../components/ui/MotionWrapper';

interface CartCheckoutViewProps {
  lang: Lang;
  cart: CartItem[];
  onUpdateQty: (itemId: string, delta: number) => void;
  onRemoveItem: (itemId: string) => void;
  onCheckoutComplete: (payload: {
    customerName: string;
    customerPhone: string;
    deliveryMethod: DeliveryMethod;
    pickupStore?: PickupStoreId;
    deliveryCity?: string;
    deliveryAddress?: string;
    paymentMethod: PaymentMethod;
  }) => OrderConfirmation;
  onBackToShowroom: () => void;
}

export function CartCheckoutView({
  lang,
  cart,
  onUpdateQty,
  onRemoveItem,
  onCheckoutComplete,
  onBackToShowroom,
}: CartCheckoutViewProps) {
  const t = TRANSLATIONS[lang];
  const [deliveryMethod, setDeliveryMethod] = useState<DeliveryMethod>('pickup');
  const [pickupStore, setPickupStore] = useState<PickupStoreId>('morocco-mall');
  const [deliveryCity, setDeliveryCity] = useState('Casablanca');
  const [deliveryAddress, setDeliveryAddress] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('cmi');
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [formError, setFormError] = useState<string | null>(null);
  const [confirmation, setConfirmation] = useState<OrderConfirmation | null>(null);

  const totalCount = cart.reduce((sum, item) => sum + item.quantity, 0);
  const subtotalMad = cart.reduce((sum, item) => sum + item.unitPriceMad * item.quantity, 0);
  const shippingMad =
    deliveryMethod === 'pickup' || subtotalMad >= 5000 || subtotalMad === 0 ? 0 : 49;
  const totalMad = subtotalMad + shippingMad;
  const tvaMad = Math.round(totalMad - totalMad / 1.2);

  const handleSubmitOrder = (e: React.FormEvent) => {
    e.preventDefault();
    if (cart.length === 0) return;
    if (!customerName.trim() || !customerPhone.trim()) {
      setFormError(
        lang === 'fr'
          ? 'Veuillez renseigner votre nom complet et votre numéro de téléphone marocain.'
          : 'يرجى إدخال الاسم الكامل ورقم الهاتف المغربي.'
      );
      return;
    }
    if (deliveryMethod === 'home' && !deliveryAddress.trim()) {
      setFormError(
        lang === 'fr'
          ? 'Veuillez indiquer votre adresse de livraison.'
          : 'يرجى إدخال عنوان التوصيل.'
      );
      return;
    }
    setFormError(null);
    const receipt = onCheckoutComplete({
      customerName: customerName.trim(),
      customerPhone: customerPhone.trim(),
      deliveryMethod,
      pickupStore: deliveryMethod === 'pickup' ? pickupStore : undefined,
      deliveryCity: deliveryMethod === 'home' ? deliveryCity : undefined,
      deliveryAddress: deliveryMethod === 'home' ? deliveryAddress.trim() : undefined,
      paymentMethod,
    });
    setConfirmation(receipt);
  };

  if (confirmation) {
    return (
      <main className="flex-1 max-w-4xl w-full mx-auto px-page-margin py-section">
        <RevealSection>
          <section className="bg-light-surface-container-lowest/90 dark:bg-dark-surface-container/88 backdrop-blur-md rounded-xl p-gutter-xl border border-light-outline-variant/70 dark:border-dark-outline-variant flex flex-col gap-gutter-lg">
            <div className="flex items-center gap-gutter-md">
              <span className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-success text-on-success shrink-0">
                <span className="material-symbols-outlined text-2xl" aria-hidden="true">
                  check_circle
                </span>
              </span>
              <div className="flex flex-col gap-gutter-xs">
                <h1 className="font-headline text-headline-lg text-light-on-surface dark:text-dark-on-surface">
                  {t.order_confirmed_title} — #{confirmation.orderNumber}
                </h1>
                <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  {t.order_confirmed_sub}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-gutter-md bg-light-surface-container-low dark:bg-dark-surface-container-low rounded-lg p-gutter-md border border-light-outline-variant/50 dark:border-dark-outline-variant">
              <div>
                <p className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  {t.full_name}
                </p>
                <p className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface">
                  {confirmation.customerName}
                </p>
                <p className="font-mono text-mono-sm text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
                  {confirmation.customerPhone}
                </p>
              </div>
              <div>
                <p className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  {t.delivery_step}
                </p>
                <p className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface">
                  {confirmation.deliveryMethod === 'pickup'
                    ? confirmation.pickupStore === 'morocco-mall'
                      ? 'Morocco Mall (Casablanca)'
                      : 'Arribat Center (Rabat)'
                    : `${confirmation.deliveryCity}`}
                </p>
                {confirmation.deliveryAddress && (
                  <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    {confirmation.deliveryAddress}
                  </p>
                )}
              </div>
              <div>
                <p className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  {t.total}
                </p>
                <p className="font-mono text-headline-md text-light-on-surface dark:text-dark-on-surface tabular-nums">
                  {formatMad(confirmation.totalMad, lang)}
                </p>
              </div>
            </div>

            <div className="divide-y divide-light-outline-variant/40 dark:divide-dark-outline-variant border-y border-light-outline-variant/40 dark:border-dark-outline-variant">
              {confirmation.items.map((item) => (
                <div
                  key={item.id}
                  className="py-gutter-sm flex items-center justify-between gap-4"
                >
                  <div>
                    <p className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface">
                      {item.name} — {lang === 'fr' ? item.variantLabelFr : item.variantLabelAr}
                    </p>
                    <p className="font-mono text-mono-sm text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
                      × {item.quantity}
                    </p>
                  </div>
                  <span className="font-mono text-mono-md text-light-on-surface dark:text-dark-on-surface tabular-nums">
                    {formatMad(item.unitPriceMad * item.quantity, lang)}
                  </span>
                </div>
              ))}
            </div>

            <div className="flex justify-end">
              <SpringButton
                type="button"
                onClick={onBackToShowroom}
                className="min-h-[44px] px-gutter-lg py-gutter-sm rounded-full bg-light-primary text-light-on-primary hover:bg-light-primary-container dark:bg-dark-primary dark:text-dark-on-primary dark:hover:bg-dark-primary-container font-label text-label-lg whitespace-nowrap"
              >
                {t.back_to_catalog}
              </SpringButton>
            </div>
          </section>
        </RevealSection>
      </main>
    );
  }

  return (
    <main className="flex-1 max-w-7xl w-full mx-auto px-page-margin py-gutter-xl">
      <div className="mb-gutter-xl flex flex-col gap-gutter-xs">
        <h1 className="font-headline text-display-md text-light-on-surface dark:text-dark-on-surface">
          {t.bag_title}
        </h1>
        <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
          {t.bag_sub}
        </p>
      </div>

      {cart.length === 0 ? (
        <section className="bg-light-surface-container-lowest/90 dark:bg-dark-surface-container/88 backdrop-blur-md rounded-lg p-gutter-xl border border-light-outline-variant/60 dark:border-dark-outline-variant flex flex-col items-center text-center gap-gutter-md py-section">
          <span
            className="material-symbols-outlined text-5xl text-light-on-surface-variant dark:text-dark-on-surface-variant"
            aria-hidden="true"
          >
            shopping_bag
          </span>
          <h2 className="font-title text-title-lg text-light-on-surface dark:text-dark-on-surface">
            {t.empty_bag_title}
          </h2>
          <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant max-w-md">
            {t.empty_bag_desc}
          </p>
          <SpringButton
            type="button"
            onClick={onBackToShowroom}
            className="min-h-[44px] px-gutter-lg py-gutter-sm rounded-full bg-light-primary text-light-on-primary hover:bg-light-primary-container dark:bg-dark-primary dark:text-dark-on-primary dark:hover:bg-dark-primary-container font-label text-label-lg"
          >
            {t.back_to_catalog}
          </SpringButton>
        </section>
      ) : (
        <form
          onSubmit={handleSubmitOrder}
          className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl items-start"
        >
          <div className="lg:col-span-8 flex flex-col gap-gutter-lg">
            {/* Bag Items Card */}
            <section
              className="bg-light-surface-container-lowest/90 dark:bg-dark-surface-container/88 backdrop-blur-md rounded-lg p-gutter-lg border border-light-outline-variant/60 dark:border-dark-outline-variant flex flex-col gap-gutter-md"
              aria-label="Articles dans votre panier"
            >
              {cart.map((item, idx) => (
                <div
                  key={item.id}
                  className={`flex flex-wrap sm:flex-nowrap items-center justify-between gap-gutter-md ${
                    idx < cart.length - 1
                      ? 'pb-gutter-md border-b border-light-outline-variant/50 dark:border-dark-outline-variant'
                      : ''
                  }`}
                >
                  <div className="flex items-center gap-gutter-md min-w-0">
                    <ResilientImage
                      src={item.imageUrl}
                      alt={item.name}
                      className="w-20 h-20 rounded-DEFAULT object-cover bg-light-surface-container-low dark:bg-dark-surface-container-high shrink-0"
                      fallbackIcon="devices"
                    />
                    <div className="flex flex-col gap-gutter-xs min-w-0">
                      <h2 className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface">
                        {item.name}
                      </h2>
                      <p className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                        {lang === 'fr' ? item.variantLabelFr : item.variantLabelAr}
                      </p>
                      <div className="flex items-center gap-2 pt-1">
                        <button
                          type="button"
                          onClick={() => onUpdateQty(item.id, -1)}
                          aria-label={`Diminuer quantité ${item.name}`}
                          className="w-11 h-11 rounded-full bg-light-surface-container-low dark:bg-dark-surface-container-high hover:bg-light-surface-container text-light-on-surface dark:text-dark-on-surface font-mono text-mono-sm inline-flex items-center justify-center"
                        >
                          -
                        </button>
                        <span className="font-mono text-mono-sm text-light-on-surface dark:text-dark-on-surface tabular-nums min-w-[20px] text-center">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() => onUpdateQty(item.id, 1)}
                          aria-label={`Augmenter quantité ${item.name}`}
                          className="w-11 h-11 rounded-full bg-light-surface-container-low dark:bg-dark-surface-container-high hover:bg-light-surface-container text-light-on-surface dark:text-dark-on-surface font-mono text-mono-sm inline-flex items-center justify-center"
                        >
                          +
                        </button>
                        <button
                          type="button"
                          onClick={() => onRemoveItem(item.id)}
                          className="ms-2 min-h-[44px] px-2 font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-error dark:hover:text-red-400 transition-colors"
                        >
                          {t.remove}
                        </button>
                      </div>
                    </div>
                  </div>
                  <span className="font-mono text-mono-md text-light-on-surface dark:text-dark-on-surface tabular-nums whitespace-nowrap">
                    {formatMad(item.unitPriceMad * item.quantity, lang)}
                  </span>
                </div>
              ))}
            </section>

            {/* Delivery Method */}
            <section
              className="bg-light-surface-container-lowest/90 dark:bg-dark-surface-container/88 backdrop-blur-md rounded-lg p-gutter-lg border border-light-outline-variant/60 dark:border-dark-outline-variant flex flex-col gap-gutter-md"
              aria-label="Mode de réception"
            >
              <h2 className="font-title text-title-lg text-light-on-surface dark:text-dark-on-surface">
                {t.delivery_step}
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-md">
                <button
                  type="button"
                  onClick={() => setDeliveryMethod('pickup')}
                  className={`min-h-[44px] p-gutter-md rounded-DEFAULT text-start flex flex-col gap-gutter-xs transition-colors duration-150 ${
                    deliveryMethod === 'pickup'
                      ? 'border-2 border-light-primary dark:border-dark-primary bg-light-surface-container-low/50 dark:bg-dark-surface-container-high/70'
                      : 'border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container hover:border-light-primary/60'
                  }`}
                >
                  <div className="flex items-center justify-between w-full">
                    <span className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface">
                      {t.pickup_title}
                    </span>
                    <span
                      className={`material-symbols-outlined ${
                        deliveryMethod === 'pickup'
                          ? 'text-light-primary dark:text-dark-primary'
                          : 'text-light-on-surface-variant dark:text-dark-on-surface-variant'
                      }`}
                      aria-hidden="true"
                    >
                      storefront
                    </span>
                  </div>
                  <span className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    {t.pickup_desc}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => setDeliveryMethod('home')}
                  className={`min-h-[44px] p-gutter-md rounded-DEFAULT text-start flex flex-col gap-gutter-xs transition-colors duration-150 ${
                    deliveryMethod === 'home'
                      ? 'border-2 border-light-primary dark:border-dark-primary bg-light-surface-container-low/50 dark:bg-dark-surface-container-high/70'
                      : 'border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container hover:border-light-primary/60'
                  }`}
                >
                  <div className="flex items-center justify-between w-full">
                    <span className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface">
                      {t.home_title}
                    </span>
                    <span
                      className={`material-symbols-outlined ${
                        deliveryMethod === 'home'
                          ? 'text-light-primary dark:text-dark-primary'
                          : 'text-light-on-surface-variant dark:text-dark-on-surface-variant'
                      }`}
                      aria-hidden="true"
                    >
                      local_shipping
                    </span>
                  </div>
                  <span className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    {t.home_desc}
                  </span>
                </button>
              </div>

              {deliveryMethod === 'pickup' ? (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-md pt-gutter-xs">
                  <label className="min-h-[44px] flex items-center gap-gutter-sm p-gutter-md rounded-DEFAULT border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-low cursor-pointer">
                    <input
                      type="radio"
                      name="store"
                      checked={pickupStore === 'morocco-mall'}
                      onChange={() => setPickupStore('morocco-mall')}
                      className="accent-light-primary dark:accent-dark-primary"
                    />
                    <div>
                      <p className="font-label text-label-lg text-light-on-surface dark:text-dark-on-surface">
                        {t.store_casa}
                      </p>
                      <p className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                        {t.store_casa_sub}
                      </p>
                    </div>
                  </label>

                  <label className="min-h-[44px] flex items-center gap-gutter-sm p-gutter-md rounded-DEFAULT border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-low cursor-pointer">
                    <input
                      type="radio"
                      name="store"
                      checked={pickupStore === 'arribat-center'}
                      onChange={() => setPickupStore('arribat-center')}
                      className="accent-light-primary dark:accent-dark-primary"
                    />
                    <div>
                      <p className="font-label text-label-lg text-light-on-surface dark:text-dark-on-surface">
                        {t.store_rabat}
                      </p>
                      <p className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                        {t.store_rabat_sub}
                      </p>
                    </div>
                  </label>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-md pt-gutter-xs">
                  <label className="flex flex-col gap-gutter-xs">
                    <span className="font-label text-label-lg text-light-on-surface dark:text-dark-on-surface">
                      {t.city_label}
                    </span>
                    <select
                      value={deliveryCity}
                      onChange={(e) => setDeliveryCity(e.target.value)}
                      className="min-h-[44px] px-gutter-md py-gutter-sm rounded-DEFAULT bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant text-body-md text-light-on-surface dark:text-dark-on-surface focus:border-light-primary focus:ring-2 focus:ring-light-primary/20 focus:outline-none"
                    >
                      <option value="Casablanca">Casablanca</option>
                      <option value="Rabat">Rabat</option>
                      <option value="Marrakech">Marrakech</option>
                      <option value="Tanger">Tanger</option>
                      <option value="Agadir">Agadir</option>
                    </select>
                  </label>

                  <label className="flex flex-col gap-gutter-xs">
                    <span className="font-label text-label-lg text-light-on-surface dark:text-dark-on-surface">
                      {t.address_label}
                    </span>
                    <input
                      type="text"
                      value={deliveryAddress}
                      onChange={(e) => setDeliveryAddress(e.target.value)}
                      placeholder={t.address_ph}
                      className="min-h-[44px] px-gutter-md py-gutter-sm rounded-DEFAULT bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant text-body-md text-light-on-surface dark:text-dark-on-surface focus:border-light-primary focus:ring-2 focus:ring-light-primary/20 focus:outline-none"
                    />
                  </label>
                </div>
              )}
            </section>

            {/* Payment Method */}
            <section
              className="bg-light-surface-container-lowest/90 dark:bg-dark-surface-container/88 backdrop-blur-md rounded-lg p-gutter-lg border border-light-outline-variant/60 dark:border-dark-outline-variant flex flex-col gap-gutter-md"
              aria-label="Méthode de paiement"
            >
              <h2 className="font-title text-title-lg text-light-on-surface dark:text-dark-on-surface">
                {t.payment_step}
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-gutter-sm">
                <button
                  type="button"
                  onClick={() => setPaymentMethod('cmi')}
                  className={`min-h-[44px] px-gutter-md py-gutter-sm rounded-DEFAULT flex items-center gap-gutter-sm font-label text-label-lg text-light-on-surface dark:text-dark-on-surface whitespace-nowrap ${
                    paymentMethod === 'cmi'
                      ? 'border-2 border-light-primary dark:border-dark-primary bg-light-surface-container-low/50 dark:bg-dark-surface-container-high/70'
                      : 'border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container'
                  }`}
                >
                  <span
                    className={`material-symbols-outlined ${
                      paymentMethod === 'cmi'
                        ? 'text-light-primary dark:text-dark-primary'
                        : 'text-light-on-surface-variant dark:text-dark-on-surface-variant'
                    }`}
                    aria-hidden="true"
                  >
                    credit_card
                  </span>
                  <span>{t.pay_cmi}</span>
                </button>

                <button
                  type="button"
                  onClick={() => setPaymentMethod('card')}
                  className={`min-h-[44px] px-gutter-md py-gutter-sm rounded-DEFAULT flex items-center gap-gutter-sm font-label text-label-lg text-light-on-surface dark:text-dark-on-surface whitespace-nowrap ${
                    paymentMethod === 'card'
                      ? 'border-2 border-light-primary dark:border-dark-primary bg-light-surface-container-low/50 dark:bg-dark-surface-container-high/70'
                      : 'border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container'
                  }`}
                >
                  <span
                    className={`material-symbols-outlined ${
                      paymentMethod === 'card'
                        ? 'text-light-primary dark:text-dark-primary'
                        : 'text-light-on-surface-variant dark:text-dark-on-surface-variant'
                    }`}
                    aria-hidden="true"
                  >
                    public
                  </span>
                  <span>{t.pay_intl}</span>
                </button>

                <button
                  type="button"
                  onClick={() => setPaymentMethod('cod')}
                  className={`min-h-[44px] px-gutter-md py-gutter-sm rounded-DEFAULT flex items-center gap-gutter-sm font-label text-label-lg text-light-on-surface dark:text-dark-on-surface whitespace-nowrap ${
                    paymentMethod === 'cod'
                      ? 'border-2 border-light-primary dark:border-dark-primary bg-light-surface-container-low/50 dark:bg-dark-surface-container-high/70'
                      : 'border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container'
                  }`}
                >
                  <span
                    className={`material-symbols-outlined ${
                      paymentMethod === 'cod'
                        ? 'text-light-primary dark:text-dark-primary'
                        : 'text-light-on-surface-variant dark:text-dark-on-surface-variant'
                    }`}
                    aria-hidden="true"
                  >
                    payments
                  </span>
                  <span>{t.pay_cod}</span>
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-md pt-gutter-sm">
                <label className="flex flex-col gap-gutter-xs">
                  <span className="font-label text-label-lg text-light-on-surface dark:text-dark-on-surface">
                    {t.full_name}
                  </span>
                  <input
                    type="text"
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder="Salma Bennani"
                    className="min-h-[44px] px-gutter-md py-gutter-sm rounded-DEFAULT bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant text-body-md text-light-on-surface dark:text-dark-on-surface focus:border-light-primary focus:ring-2 focus:ring-light-primary/20 focus:outline-none"
                  />
                </label>

                <label className="flex flex-col gap-gutter-xs">
                  <span className="font-label text-label-lg text-light-on-surface dark:text-dark-on-surface">
                    {t.phone_ma}
                  </span>
                  <input
                    type="tel"
                    inputMode="numeric"
                    value={customerPhone}
                    onChange={(e) => setCustomerPhone(e.target.value)}
                    placeholder="+212 6 12 34 56 78"
                    className="min-h-[44px] px-gutter-md py-gutter-sm rounded-DEFAULT bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant text-body-md text-light-on-surface dark:text-dark-on-surface focus:border-light-primary focus:ring-2 focus:ring-light-primary/20 focus:outline-none"
                  />
                </label>
              </div>

              {formError && (
                <p role="alert" className="font-label text-label-sm text-light-error dark:text-red-400">
                  {formError}
                </p>
              )}
            </section>
          </div>

          {/* Right: Order Summary */}
          <aside className="lg:col-span-4 bg-light-surface-container-lowest/90 dark:bg-dark-surface-container/88 backdrop-blur-md rounded-lg p-gutter-lg border border-light-outline-variant/60 dark:border-dark-outline-variant flex flex-col gap-gutter-md sticky top-24">
            <h2 className="font-title text-title-lg text-light-on-surface dark:text-dark-on-surface">
              {t.summary_title}
            </h2>
            <div className="flex flex-col gap-gutter-sm py-gutter-sm border-y border-light-outline-variant/50 dark:border-dark-outline-variant">
              <div className="flex items-center justify-between gap-2">
                <span className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  {t.subtotal} ({totalCount} {totalCount > 1 ? t.items : t.item})
                </span>
                <span className="font-mono text-mono-md text-light-on-surface dark:text-dark-on-surface tabular-nums whitespace-nowrap">
                  {formatMad(subtotalMad, lang)}
                </span>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  {t.shipping_pickup}
                </span>
                <span className="font-label text-label-lg text-success dark:text-emerald-400 whitespace-nowrap">
                  {shippingMad === 0 ? t.free : formatMad(shippingMad, lang)}
                </span>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  {t.tva_included}
                </span>
                <span className="font-mono text-mono-sm text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums whitespace-nowrap">
                  {formatMad(tvaMad, lang)}
                </span>
              </div>
            </div>

            <div className="flex items-baseline justify-between gap-2">
              <span className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface">
                {t.total}
              </span>
              <span className="font-mono text-headline-md text-light-on-surface dark:text-dark-on-surface tabular-nums whitespace-nowrap">
                {formatMad(totalMad, lang)}
              </span>
            </div>

            <SpringButton
              type="submit"
              className="w-full inline-flex items-center justify-center min-h-[48px] px-gutter-lg py-gutter-sm rounded-full bg-light-primary text-light-on-primary hover:bg-light-primary-container dark:bg-dark-primary dark:text-dark-on-primary dark:hover:bg-dark-primary-container focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary dark:focus-visible:ring-dark-primary focus-visible:ring-offset-2"
            >
              <span className="font-label text-label-lg">
                {paymentMethod === 'cod'
                  ? `${t.confirm_cod} · ${formatMad(totalMad, lang)}`
                  : `${t.pay_cta} ${formatMad(totalMad, lang)}`}
              </span>
            </SpringButton>

            <p className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant text-center">
              {t.cmi_encrypted}
            </p>
          </aside>
        </form>
      )}
    </main>
  );
}
