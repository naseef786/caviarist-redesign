"use client";

import React, { useState } from 'react';
import { useCart } from '../../context/CartContext';
import { useAuth } from '../../context/AuthContext';
import { useRouter } from 'next/navigation';
import { apiFetch } from '../../utils/api';
import { ShoppingBag, ChevronRight, Lock, CreditCard, ShieldCheck } from 'lucide-react';
import Link from 'next/link';

export default function CheckoutPage() {
  const { cartItems, subtotal, discount, shippingFee, tax, totalAmount, couponCode, clearCart } = useCart();
  const { user } = useAuth();
  const router = useRouter();

  const [step, setStep] = useState(1);
  const [email, setEmail] = useState(user?.email || '');
  const [name, setName] = useState(user?.name || '');
  
  // Shipping Address
  const [street, setStreet] = useState('');
  const [city, setCity] = useState('');
  const [state, setState] = useState('');
  const [zip, setZip] = useState('');
  const [country, setCountry] = useState('United Arab Emirates');

  // Direct checkout simulation flag
  const [simulateBypass, setSimulateBypass] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  if (cartItems.length === 0) {
    return (
      <div className="max-w-md mx-auto px-6 py-24 text-center space-y-6">
        <ShoppingBag className="w-12 h-12 text-primary-gold mx-auto" />
        <h3 className="text-xl font-serif font-light text-foreground">Your cart is empty</h3>
        <p className="text-sm text-muted-gray">Please select a caviar reserve to begin the checkout process.</p>
        <Link
          href="/collection"
          className="inline-block px-8 py-3 bg-luxury-black text-white hover:bg-zinc-800 transition-colors font-light text-xs uppercase tracking-widest rounded"
        >
          View Collection
        </Link>
      </div>
    );
  }

  const handlePlaceOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    const shippingAddress = {
      street,
      city,
      state,
      postalCode: zip,
      country,
    };

    const cartPayload = cartItems.map(it => ({
      productId: it.productId,
      quantity: it.quantity,
      weight: it.weight,
    }));

    try {
      if (simulateBypass) {
        // Dev Simulation Webhook
        const res = await apiFetch('/orders/mock-checkout', {
          method: 'POST',
          body: JSON.stringify({
            cartItems: cartPayload,
            shippingAddress,
            billingAddress: shippingAddress,
            guestInfo: !user ? { email, name } : undefined,
            promoCode: couponCode || undefined,
          }),
        });

        clearCart();
        router.push(`/orders/${res.orderNumber}?success=true`);
      } else {
        // Stripe Redirection
        const res = await apiFetch('/orders/checkout', {
          method: 'POST',
          body: JSON.stringify({
            cartItems: cartPayload,
            isGuest: !user,
            guestInfo: !user ? { email, name } : undefined,
            promoCode: couponCode || undefined,
          }),
        });

        if (res.url) {
          window.location.href = res.url;
        } else {
          throw new Error('Stripe redirect URL was not returned from the server.');
        }
      }
    } catch (err: any) {
      setError(err.message || 'Payment processing failed. Please try again.');
      setLoading(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-6 py-16 grid grid-cols-1 lg:grid-cols-12 gap-12 bg-background">
      {/* Left: Luxury Concierge Steps */}
      <div className="lg:col-span-7 space-y-10">
        <div className="space-y-2">
          <h2 className="text-3xl font-serif tracking-[0.1em] uppercase text-foreground">Private Allocation Dispatch</h2>
          <p className="text-[10px] tracking-widest text-muted-gray uppercase font-light">Secure White-Glove Cold Chain Checkout</p>
        </div>
        
        {error && (
          <div className="p-4 border border-red-200 bg-red-50 text-red-600 text-xs uppercase tracking-wider font-light rounded">
            {error}
          </div>
        )}

        <div className="space-y-6 relative before:absolute before:left-[17px] before:top-4 before:bottom-4 before:w-[1px] before:bg-card-border/60">
          
          {/* Step 1: Contact Details */}
          <div className="relative pl-10 space-y-4">
            {/* Step dot */}
            <div className={`absolute left-0 top-0.5 w-9 h-9 rounded-full flex items-center justify-center border text-[11px] font-mono transition-all duration-300 ${
              step >= 1 ? 'border-primary-gold bg-primary-gold text-black font-semibold' : 'border-card-border bg-card text-muted-gray'
            }`}>
              01
            </div>

            <div className="flex justify-between items-center border-b border-card-border/30 pb-2">
              <h3 className="text-xs uppercase tracking-widest font-medium text-foreground">
                Client Identification
              </h3>
              {step > 1 && (
                <button
                  onClick={() => setStep(1)}
                  className="text-[9px] uppercase tracking-widest text-primary-gold hover:text-foreground transition-colors cursor-pointer font-mono"
                >
                  Modify
                </button>
              )}
            </div>

            {step === 1 ? (
              <div className="space-y-4 pt-2">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-[9px] uppercase tracking-widest text-muted-gray block font-light">Email Address</label>
                    <input
                      type="email"
                      required
                      placeholder="EMAIL@CLIENT.COM"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="w-full bg-card border border-card-border focus:border-primary-gold rounded px-4 py-3 text-xs font-light text-foreground outline-none transition-colors uppercase tracking-wider font-mono"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[9px] uppercase tracking-widest text-muted-gray block font-light">Full Name</label>
                    <input
                      type="text"
                      required
                      placeholder="VALERIE DUPONT"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      className="w-full bg-card border border-card-border focus:border-primary-gold rounded px-4 py-3 text-xs font-light text-foreground outline-none transition-colors"
                    />
                  </div>
                </div>

                <button
                  onClick={() => {
                    if (email && name) setStep(2);
                    else setError('Please enter your email and name');
                  }}
                  className="px-6 py-3 bg-luxury-black text-white hover:bg-zinc-800 transition-all text-[10px] tracking-widest uppercase font-semibold rounded cursor-pointer"
                >
                  Continue to Dispatch
                </button>
              </div>
            ) : (
              <div className="text-xs font-light text-muted-gray space-y-1 pt-1 font-mono">
                <p>NAME: <span className="text-foreground">{name}</span></p>
                <p>EMAIL: <span className="text-foreground">{email}</span></p>
              </div>
            )}
          </div>

          {/* Step 2: Shipping Details */}
          <div className="relative pl-10 space-y-4">
            {/* Step dot */}
            <div className={`absolute left-0 top-0.5 w-9 h-9 rounded-full flex items-center justify-center border text-[11px] font-mono transition-all duration-300 ${
              step >= 2 ? 'border-primary-gold bg-primary-gold text-black font-semibold' : 'border-card-border bg-card text-muted-gray'
            }`}>
              02
            </div>

            <div className="flex justify-between items-center border-b border-card-border/30 pb-2">
              <h3 className="text-xs uppercase tracking-widest font-medium text-foreground">
                Dispatch Destination
              </h3>
              {step > 2 && (
                <button
                  onClick={() => setStep(2)}
                  className="text-[9px] uppercase tracking-widest text-primary-gold hover:text-foreground transition-colors cursor-pointer font-mono"
                >
                  Modify
                </button>
              )}
            </div>

            {step === 2 && (
              <div className="space-y-4 pt-2">
                <div className="space-y-1">
                  <label className="text-[9px] uppercase tracking-widest text-muted-gray block font-light">Street Address</label>
                  <input
                    type="text"
                    required
                    placeholder="BURJ KHALIFA BOULEVARD, APT 2502"
                    value={street}
                    onChange={(e) => setStreet(e.target.value)}
                    className="w-full bg-card border border-card-border focus:border-primary-gold rounded px-4 py-3 text-xs font-light text-foreground outline-none transition-colors uppercase tracking-wider"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-[9px] uppercase tracking-widest text-muted-gray block font-light">City</label>
                    <input
                      type="text"
                      required
                      placeholder="DUBAI"
                      value={city}
                      onChange={(e) => setCity(e.target.value)}
                      className="w-full bg-card border border-card-border focus:border-primary-gold rounded px-4 py-3 text-xs font-light text-foreground outline-none transition-colors uppercase tracking-wider"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[9px] uppercase tracking-widest text-muted-gray block font-light">State / Region</label>
                    <input
                      type="text"
                      required
                      placeholder="DUBAI"
                      value={state}
                      onChange={(e) => setState(e.target.value)}
                      className="w-full bg-card border border-card-border focus:border-primary-gold rounded px-4 py-3 text-xs font-light text-foreground outline-none transition-colors uppercase tracking-wider"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-[9px] uppercase tracking-widest text-muted-gray block font-light">Postal / Zip Code</label>
                    <input
                      type="text"
                      required
                      placeholder="00000 (OR N/A)"
                      value={zip}
                      onChange={(e) => setZip(e.target.value)}
                      className="w-full bg-card border border-card-border focus:border-primary-gold rounded px-4 py-3 text-xs font-light text-foreground outline-none transition-colors font-mono"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[9px] uppercase tracking-widest text-muted-gray block font-light">Country</label>
                    <input
                      type="text"
                      required
                      placeholder="UNITED ARAB EMIRATES"
                      value={country}
                      onChange={(e) => setCountry(e.target.value)}
                      className="w-full bg-card border border-card-border focus:border-primary-gold rounded px-4 py-3 text-xs font-light text-foreground outline-none transition-colors uppercase tracking-wider"
                    />
                  </div>
                </div>

                <button
                  onClick={() => {
                    if (street && city && state && zip && country) setStep(3);
                    else setError('Please fill in all shipping fields');
                  }}
                  className="px-6 py-3 bg-luxury-black text-white hover:bg-zinc-800 transition-all text-[10px] tracking-widest uppercase font-semibold rounded cursor-pointer"
                >
                  Continue to Transaction
                </button>
              </div>
            )}

            {step > 2 && (
              <div className="text-xs font-light text-muted-gray space-y-0.5 pt-1 uppercase tracking-wide font-mono">
                <p className="text-foreground">{street}</p>
                <p>{city}, {state} {zip}</p>
                <p>{country}</p>
              </div>
            )}
          </div>

          {/* Step 3: Payment */}
          <div className="relative pl-10 space-y-4">
            {/* Step dot */}
            <div className={`absolute left-0 top-0.5 w-9 h-9 rounded-full flex items-center justify-center border text-[11px] font-mono transition-all duration-300 ${
              step >= 3 ? 'border-primary-gold bg-primary-gold text-black font-semibold' : 'border-card-border bg-card text-muted-gray'
            }`}>
              03
            </div>

            <div className="border-b border-card-border/30 pb-2">
              <h3 className="text-xs uppercase tracking-widest font-medium text-foreground">
                Secure Transaction Clearing
              </h3>
            </div>

            {step === 3 && (
              <form onSubmit={handlePlaceOrder} className="space-y-6 pt-2">
                {/* Payment Type Selection */}
                <div className="border border-card-border bg-card p-5 rounded space-y-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <CreditCard className="w-4 h-4 text-primary-gold" />
                      <span className="text-[10px] font-light text-foreground uppercase tracking-widest font-mono">
                        Private Vault Routing
                      </span>
                    </div>
                    <Lock className="w-3.5 h-3.5 text-primary-gold" />
                  </div>
                  
                  {/* Simulation Mode Toggle (crucial for local testing) */}
                  <div className="p-4 bg-primary-gold/[0.02] border border-primary-gold/15 rounded space-y-2">
                    <div className="flex items-center gap-3">
                      <input
                        type="checkbox"
                        id="simulate"
                        checked={simulateBypass}
                        onChange={(e) => setSimulateBypass(e.target.checked)}
                        className="w-4 h-4 border border-primary-gold outline-none accent-primary-gold text-black cursor-pointer"
                      />
                      <label htmlFor="simulate" className="text-[10px] text-primary-gold font-semibold uppercase tracking-widest cursor-pointer select-none">
                        Private Wire Sandbox Clearance (Direct Bypass)
                      </label>
                    </div>
                    <p className="text-[10px] text-muted-gray leading-relaxed font-light pl-7">
                      Enable direct wire ledger clearing. Bypasses live Stripe payment gateway redirection to automatically seed a confirmed invoice into sturgeon fulfillment queues.
                    </p>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full py-4 bg-primary-gold hover:bg-primary-gold-hover text-black transition-all duration-300 font-semibold text-xs uppercase tracking-[0.2em] rounded cursor-pointer"
                >
                  {loading ? 'Clearing Reservation Ledger...' : 'Authorize Allocation Reservation'}
                </button>
              </form>
            )}
          </div>
        </div>

        {/* Private Client Trust Badges */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 border-t border-card-border/30 pt-8 text-[10px] text-muted-gray font-light leading-relaxed">
          <div className="space-y-1">
            <span className="text-foreground uppercase font-medium tracking-wider block">Sovereign Escort Insurance</span>
            <p>Allocations underwritten by premium London maritime underwriters, guaranteeing cold-chain safety.</p>
          </div>
          <div className="space-y-1">
            <span className="text-foreground uppercase font-medium tracking-wider block">Active Telemetry Monitored</span>
            <p>Every dispatch container is equipped with active cellular temperature sensors, maintaining sub-zero limits.</p>
          </div>
          <div className="space-y-1">
            <span className="text-foreground uppercase font-medium tracking-wider block">Decree of Authenticity</span>
            <p>Hand-sealed tins containing a signed grading scroll by our Master Caviarist outlining Caspian harvest origins.</p>
          </div>
        </div>
      </div>

      {/* Right: Cart Summary */}
      <div className="lg:col-span-5 space-y-6">
        <div className="border border-card-border bg-card p-6 rounded space-y-4 sticky top-28">
          <h3 className="text-sm font-serif tracking-widest uppercase text-foreground pb-3 border-b border-card-border/50">
            Allocation Summary
          </h3>

          <div className="max-h-[300px] overflow-y-auto space-y-4 pr-2">
            {cartItems.map((item) => (
              <div key={item.id} className="flex gap-4 items-center justify-between text-xs font-light">
                <div className="space-y-1">
                  <p className="text-foreground uppercase tracking-wide font-medium">{item.name}</p>
                  <p className="text-muted-gray">
                    {item.weight}g jar x{item.quantity}
                  </p>
                </div>
                <span className="font-mono text-primary-gold font-medium">{(item.itemPrice * item.quantity).toLocaleString()} AED</span>
              </div>
            ))}
          </div>

          {/* Pricing Totals */}
          <div className="border-t border-card-border/50 pt-4 space-y-2 text-xs font-light text-muted-gray">
            <div className="flex justify-between">
              <span>Subtotal</span>
              <span className="text-foreground font-mono font-medium">{subtotal.toLocaleString()} AED</span>
            </div>
            {discount > 0 && (
              <div className="flex justify-between text-primary-gold font-medium">
                <span>Discount</span>
                <span>-{discount.toLocaleString()} AED</span>
              </div>
            )}
            <div className="flex justify-between">
              <span>Courier Delivery</span>
              <span className="text-foreground font-mono font-medium">
                {shippingFee === 0 ? (
                  <span className="text-primary-gold font-serif italic font-medium">Complimentary</span>
                ) : (
                  `${shippingFee} AED`
                )}
              </span>
            </div>
            <div className="flex justify-between">
              <span>VAT (5%)</span>
              <span className="text-foreground font-mono font-medium">{tax.toLocaleString()} AED</span>
            </div>
            <div className="flex justify-between text-sm font-medium border-t border-card-border/50 pt-2 text-foreground">
              <span className="font-serif tracking-wider">Total Reserve</span>
              <span className="text-primary-gold font-mono font-semibold">{totalAmount.toLocaleString()} AED</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
