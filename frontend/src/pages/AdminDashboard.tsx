import { useMemo } from 'react';
import { Package, User, MapPin, Clock, RefreshCw, ShoppingBasket, Leaf } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { Separator } from '@/components/ui/separator';
import { useGetAllOrders } from '../hooks/useQueries';

function formatTimestamp(id: bigint): string {
  // Orders don't have timestamps in the backend, so we use order ID as a proxy
  return `Order #${id.toString()}`;
}

export default function AdminDashboard() {
  const { data: orders, isLoading, error, refetch, isFetching } = useGetAllOrders();

  const sortedOrders = useMemo(() => {
    if (!orders) return [];
    // Sort by order ID descending (most recent first)
    return [...orders].sort((a, b) => (b[0] > a[0] ? 1 : b[0] < a[0] ? -1 : 0));
  }, [orders]);

  const totalOrders = sortedOrders.length;
  const totalVegetablesSold = sortedOrders.reduce(
    (sum, [, order]) =>
      sum + order.items.reduce((s, [, qty]) => s + Number(qty), 0),
    0
  );

  return (
    <div>
      {/* Stats Bar */}
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 mb-8">
        <Card className="border-border bg-sage/10">
          <CardContent className="p-4 flex items-center gap-3">
            <div className="bg-forest/10 rounded-full p-2">
              <Package className="w-5 h-5 text-forest" />
            </div>
            <div>
              <p className="text-2xl font-display font-bold text-forest">{isLoading ? '—' : totalOrders}</p>
              <p className="text-xs text-muted-foreground font-body">Total Orders</p>
            </div>
          </CardContent>
        </Card>
        <Card className="border-border bg-terracotta/10">
          <CardContent className="p-4 flex items-center gap-3">
            <div className="bg-terracotta/20 rounded-full p-2">
              <ShoppingBasket className="w-5 h-5 text-terracotta" />
            </div>
            <div>
              <p className="text-2xl font-display font-bold text-terracotta">{isLoading ? '—' : totalVegetablesSold}</p>
              <p className="text-xs text-muted-foreground font-body">Items Ordered</p>
            </div>
          </CardContent>
        </Card>
        <Card className="border-border bg-sage/10 col-span-2 sm:col-span-1">
          <CardContent className="p-4 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="bg-forest/10 rounded-full p-2">
                <Leaf className="w-5 h-5 text-forest" />
              </div>
              <div>
                <p className="text-sm font-display font-semibold text-forest">Live Orders</p>
                <p className="text-xs text-muted-foreground font-body">Refresh to update</p>
              </div>
            </div>
            <Button
              variant="outline"
              size="sm"
              onClick={() => refetch()}
              disabled={isFetching}
              className="border-forest text-forest hover:bg-sage/20 rounded-full font-body"
            >
              <RefreshCw className={`w-3.5 h-3.5 mr-1.5 ${isFetching ? 'animate-spin' : ''}`} />
              Refresh
            </Button>
          </CardContent>
        </Card>
      </div>

      {/* Orders List */}
      <div>
        <h2 className="text-2xl font-display font-bold text-forest mb-5 flex items-center gap-2">
          <Package className="w-6 h-6" />
          All Orders
          {!isLoading && (
            <span className="text-base font-body font-normal text-muted-foreground ml-1">
              ({totalOrders})
            </span>
          )}
        </h2>

        {isLoading ? (
          <div className="space-y-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <Card key={i} className="border-border">
                <CardContent className="p-5">
                  <Skeleton className="h-5 w-48 mb-3" />
                  <Skeleton className="h-4 w-full mb-2" />
                  <Skeleton className="h-4 w-3/4" />
                </CardContent>
              </Card>
            ))}
          </div>
        ) : error ? (
          <div className="text-center py-16 text-muted-foreground font-body">
            <Package className="w-12 h-12 mx-auto mb-3 opacity-30" />
            <p>Failed to load orders. Please try refreshing.</p>
          </div>
        ) : sortedOrders.length === 0 ? (
          <div className="text-center py-16 font-body">
            <div className="bg-sage/20 rounded-full p-6 w-24 h-24 mx-auto mb-4 flex items-center justify-center">
              <ShoppingBasket className="w-10 h-10 text-forest/50" />
            </div>
            <h3 className="text-lg font-display font-semibold text-forest mb-2">No orders yet</h3>
            <p className="text-muted-foreground text-sm max-w-xs mx-auto">
              Orders placed by customers will appear here. Share your shop link to start receiving orders!
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {sortedOrders.map(([orderId, order]) => {
              const orderTotal = order.items.reduce(
                (sum, [veg, qty]) => sum + Number(veg.price) * Number(qty),
                0
              );
              return (
                <Card key={orderId.toString()} className="border-border hover:border-sage transition-colors shadow-xs">
                  <CardHeader className="pb-3 pt-4 px-5">
                    <div className="flex items-start justify-between gap-3 flex-wrap">
                      <div className="flex items-center gap-2">
                        <Badge className="bg-forest text-cream font-body text-xs px-2.5 py-0.5">
                          Order #{orderId.toString()}
                        </Badge>
                        <Badge variant="outline" className="border-sage text-forest font-body text-xs">
                          {order.items.reduce((s, [, q]) => s + Number(q), 0)} items
                        </Badge>
                      </div>
                      <span className="text-base font-bold text-forest font-body">₹{orderTotal}</span>
                    </div>
                  </CardHeader>
                  <CardContent className="px-5 pb-5 space-y-4">
                    {/* Customer Info */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div className="flex items-start gap-2">
                        <User className="w-4 h-4 text-forest mt-0.5 flex-shrink-0" />
                        <div>
                          <p className="text-xs text-muted-foreground font-body uppercase tracking-wide">Customer</p>
                          <p className="text-sm font-semibold text-foreground font-body">{order.customerName}</p>
                        </div>
                      </div>
                      <div className="flex items-start gap-2">
                        <MapPin className="w-4 h-4 text-terracotta mt-0.5 flex-shrink-0" />
                        <div>
                          <p className="text-xs text-muted-foreground font-body uppercase tracking-wide">Delivery Address</p>
                          <p className="text-sm text-foreground font-body">{order.deliveryAddress}</p>
                        </div>
                      </div>
                    </div>

                    <Separator />

                    {/* Ordered Items */}
                    <div>
                      <p className="text-xs text-muted-foreground font-body uppercase tracking-wide mb-2 flex items-center gap-1">
                        <ShoppingBasket className="w-3.5 h-3.5" />
                        Ordered Items
                      </p>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        {order.items.map(([veg, qty], idx) => (
                          <div
                            key={idx}
                            className="flex items-center justify-between bg-sage/10 rounded-lg px-3 py-2"
                          >
                            <div className="flex items-center gap-2">
                              <div className="w-2 h-2 rounded-full bg-forest flex-shrink-0" />
                              <span className="text-sm font-body text-foreground">{veg.name}</span>
                              <span className="text-xs text-muted-foreground font-body">×{Number(qty)}</span>
                            </div>
                            <span className="text-sm font-semibold text-forest font-body">
                              ₹{Number(veg.price) * Number(qty)}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5 text-xs text-muted-foreground font-body">
                      <Clock className="w-3.5 h-3.5" />
                      <span>{formatTimestamp(orderId)}</span>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
