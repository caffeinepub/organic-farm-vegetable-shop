import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useActor } from './useActor';
import type { Vegetable, Order } from '../backend';

export function useGetVegetables() {
  const { actor, isFetching } = useActor();

  return useQuery<Vegetable[]>({
    queryKey: ['vegetables'],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getVegetables();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useGetAllOrders() {
  const { actor, isFetching } = useActor();

  return useQuery<Array<[bigint, Order]>>({
    queryKey: ['orders'],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getAllOrders();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useSubmitOrder() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      customerName,
      deliveryAddress,
      items,
    }: {
      customerName: string;
      deliveryAddress: string;
      items: Array<[Vegetable, bigint]>;
    }) => {
      if (!actor) throw new Error('Actor not initialized');
      return actor.submitOrder(customerName, deliveryAddress, items);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['orders'] });
    },
  });
}
