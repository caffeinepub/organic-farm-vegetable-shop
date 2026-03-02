import { useState } from 'react';
import { toast } from 'sonner';
import { Minus, Plus, ShoppingCart, CheckCircle2, Loader2, User, MapPin, Leaf } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { Separator } from '@/components/ui/separator';
import { useGetVegetables, useSubmitOrder } from '../hooks/useQueries';
import type { Vegetable } from '../backend';

interface VegetableSelection {
  vegetable: Vegetable;
  quantity: number;
}

export default function OrderPage() {
  const { data: vegetables, isLoading, error } = useGetVegetables();
  const submitOrderMutation = useSubmitOrder();

  const [customerName, setCustomerName] = useState('');
  const [deliveryAddress, setDeliveryAddress] = useState('');
  const [selections, setSelections] = useState<Record<string, VegetableSelection>>({});
  const [orderSuccess, setOrderSuccess] = useState(false);
  const [errors, setErrors] = useState<{ name?: string; address?: string; items?: string }>({});

  const updateQuantity = (veg: Vegetable, delta: number) => {
    setSelections((prev) => {
      const current = prev[veg.name]?.quantity ?? 0;
      const next = Math.max(0, current + delta);
      if (next === 0) {
        const updated = { ...prev };
        delete updated[veg.name];
        return updated;
      }
      return { ...prev, [veg.name]: { vegetable: veg, quantity: next } };
    });
  };

  const getQuantity = (vegName: string) => selections[vegName]?.quantity ?? 0;

  const selectedItems = Object.values(selections).filter((s) => s.quantity > 0);
  const totalItems = selectedItems.reduce((sum, s) => sum + s.quantity, 0);
  const totalPrice = selectedItems.reduce(
    (sum, s) => sum + Number(s.vegetable.price) * s.quantity,
    0
  );

  const validate = () => {
    const newErrors: typeof errors = {};
    if (!customerName.trim()) newErrors.name = 'Please enter your full name.';
    if (!deliveryAddress.trim()) newErrors.address = 'Please enter your delivery address.';
    if (selectedItems.length === 0) newErrors.items = 'Please select at least one vegetable.';
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    const items: Array<[Vegetable, bigint]> = selectedItems.map((s) => [
      s.vegetable,
      BigInt(s.quantity),
    ]);

    try {
      await submitOrderMutation.mutateAsync({
        customerName: customerName.trim(),
        deliveryAddress: deliveryAddress.trim(),
        items,
      });
      setOrderSuccess(true);
      setCustomerName('');
      setDeliveryAddress('');
      setSelections({});
      setErrors({});
      toast.success('Order placed successfully! We\'ll be in touch soon.');
    } catch (err) {
      toast.error('Failed to place order. Please try again.');
    }
  };

  const handleNewOrder = () => {
    setOrderSuccess(false);
  };

  if (orderSuccess) {
    return (
      <div className="flex flex-col items-center justify-center py-16 px-4 text-center">
        <div className="bg-sage/20 rounded-full p-6 mb-6">
          <CheckCircle2 className="w-16 h-16 text-forest" />
        </div>
        <h2 className="text-3xl font-display font-bold text-forest mb-3">Order Received!</h2>
        <p className="text-muted-foreground font-body max-w-md mb-2">
          Thank you for your order. Our farmer will prepare your fresh organic vegetables and reach out about delivery.
        </p>
        <p className="text-sm text-muted-foreground font-body mb-8">
          Expect the freshest produce straight from our fields to your table. 🌿
        </p>
        <Button onClick={handleNewOrder} className="bg-forest hover:bg-forest-light text-cream font-semibold px-8 py-3 rounded-full">
          Place Another Order
        </Button>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
      {/* Vegetables Section */}
      <div className="lg:col-span-2">
        <div className="flex items-center gap-3 mb-6">
          <img
            src="/assets/generated/vegetable-basket.dim_400x400.png"
            alt="Vegetable basket"
            className="w-14 h-14 rounded-xl object-cover shadow-sm"
          />
          <div>
            <h2 className="text-2xl font-display font-bold text-forest">Our Vegetables</h2>
            <p className="text-sm text-muted-foreground font-body">Select items and set quantities</p>
          </div>
        </div>

        {errors.items && (
          <div className="mb-4 p-3 bg-destructive/10 border border-destructive/30 rounded-lg text-destructive text-sm font-body flex items-center gap-2">
            <Leaf className="w-4 h-4 flex-shrink-0" />
            {errors.items}
          </div>
        )}

        {isLoading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {Array.from({ length: 8 }).map((_, i) => (
              <Card key={i} className="border-border">
                <CardContent className="p-4">
                  <Skeleton className="h-5 w-32 mb-2" />
                  <Skeleton className="h-4 w-full mb-3" />
                  <Skeleton className="h-8 w-24" />
                </CardContent>
              </Card>
            ))}
          </div>
        ) : error ? (
          <div className="text-center py-12 text-muted-foreground font-body">
            <p>Failed to load vegetables. Please refresh the page.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {vegetables?.map((veg) => {
              const qty = getQuantity(veg.name);
              const isSelected = qty > 0;
              return (
                <Card
                  key={veg.name}
                  className={`border transition-all duration-200 ${
                    isSelected
                      ? 'border-forest bg-sage/10 shadow-sm'
                      : 'border-border hover:border-sage hover:shadow-xs'
                  }`}
                >
                  <CardContent className="p-4">
                    <div className="flex items-start justify-between mb-1">
                      <h3 className="font-display font-semibold text-forest text-base">{veg.name}</h3>
                      {isSelected && (
                        <Badge className="bg-forest text-cream text-xs ml-2 flex-shrink-0">
                          ×{qty}
                        </Badge>
                      )}
                    </div>
                    <p className="text-sm text-muted-foreground font-body mb-1">{veg.description}</p>
                    <div className="flex items-center justify-between mt-3">
                      <div>
                        <span className="text-forest font-bold font-body text-base">
                          ₹{Number(veg.price)}
                        </span>
                        <span className="text-xs text-muted-foreground font-body ml-1">{veg.unit}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => updateQuantity(veg, -1)}
                          disabled={qty === 0}
                          className="w-8 h-8 rounded-full border border-border flex items-center justify-center text-forest hover:bg-sage/20 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
                          aria-label={`Decrease ${veg.name} quantity`}
                        >
                          <Minus className="w-3.5 h-3.5" />
                        </button>
                        <span className="w-6 text-center font-semibold text-forest font-body text-sm">
                          {qty}
                        </span>
                        <button
                          type="button"
                          onClick={() => updateQuantity(veg, 1)}
                          className="w-8 h-8 rounded-full bg-forest text-cream flex items-center justify-center hover:bg-forest-light transition-colors"
                          aria-label={`Increase ${veg.name} quantity`}
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        )}
      </div>

      {/* Order Summary & Form */}
      <div className="lg:col-span-1">
        <div className="sticky top-6 space-y-6">
          {/* Order Summary */}
          <Card className="border-border shadow-sm">
            <CardContent className="p-5">
              <div className="flex items-center gap-2 mb-4">
                <ShoppingCart className="w-5 h-5 text-forest" />
                <h3 className="font-display font-bold text-forest text-lg">Your Basket</h3>
              </div>

              {selectedItems.length === 0 ? (
                <p className="text-sm text-muted-foreground font-body text-center py-4">
                  No items selected yet. Pick your vegetables!
                </p>
              ) : (
                <div className="space-y-2 mb-4">
                  {selectedItems.map((s) => (
                    <div key={s.vegetable.name} className="flex justify-between items-center text-sm font-body">
                      <span className="text-foreground">
                        {s.vegetable.name} <span className="text-muted-foreground">×{s.quantity}</span>
                      </span>
                      <span className="font-semibold text-forest">
                        ₹{Number(s.vegetable.price) * s.quantity}
                      </span>
                    </div>
                  ))}
                  <Separator className="my-2" />
                  <div className="flex justify-between items-center font-body">
                    <span className="text-sm text-muted-foreground">{totalItems} item{totalItems !== 1 ? 's' : ''}</span>
                    <span className="font-bold text-forest text-base">₹{totalPrice}</span>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Customer Details Form */}
          <Card className="border-border shadow-sm">
            <CardContent className="p-5">
              <h3 className="font-display font-bold text-forest text-lg mb-4">Your Details</h3>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="space-y-1.5">
                  <Label htmlFor="name" className="text-sm font-medium text-foreground font-body flex items-center gap-1.5">
                    <User className="w-3.5 h-3.5 text-forest" />
                    Full Name
                  </Label>
                  <Input
                    id="name"
                    type="text"
                    placeholder="e.g. Priya Sharma"
                    value={customerName}
                    onChange={(e) => {
                      setCustomerName(e.target.value);
                      if (errors.name) setErrors((prev) => ({ ...prev, name: undefined }));
                    }}
                    className={`font-body ${errors.name ? 'border-destructive focus-visible:ring-destructive' : 'border-input focus-visible:ring-forest/40'}`}
                  />
                  {errors.name && (
                    <p className="text-xs text-destructive font-body">{errors.name}</p>
                  )}
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="address" className="text-sm font-medium text-foreground font-body flex items-center gap-1.5">
                    <MapPin className="w-3.5 h-3.5 text-forest" />
                    Delivery Address
                  </Label>
                  <textarea
                    id="address"
                    placeholder="Enter your full delivery address..."
                    value={deliveryAddress}
                    onChange={(e) => {
                      setDeliveryAddress(e.target.value);
                      if (errors.address) setErrors((prev) => ({ ...prev, address: undefined }));
                    }}
                    rows={3}
                    className={`w-full rounded-md border px-3 py-2 text-sm font-body bg-background text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 resize-none transition-colors ${
                      errors.address
                        ? 'border-destructive focus:ring-destructive/40'
                        : 'border-input focus:ring-forest/40'
                    }`}
                  />
                  {errors.address && (
                    <p className="text-xs text-destructive font-body">{errors.address}</p>
                  )}
                </div>

                <Button
                  type="submit"
                  disabled={submitOrderMutation.isPending}
                  className="w-full bg-forest hover:bg-forest-light text-cream font-semibold py-3 rounded-full transition-all font-body"
                >
                  {submitOrderMutation.isPending ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      Placing Order...
                    </>
                  ) : (
                    <>
                      <ShoppingCart className="w-4 h-4 mr-2" />
                      Place Order
                    </>
                  )}
                </Button>
              </form>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
