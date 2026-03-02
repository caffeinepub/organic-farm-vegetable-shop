import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export interface Vegetable {
    name: string;
    unit: string;
    description: string;
    price: bigint;
}
export interface Order {
    customerName: string;
    deliveryAddress: string;
    items: Array<[Vegetable, bigint]>;
}
export interface backendInterface {
    getAllOrders(): Promise<Array<[bigint, Order]>>;
    getVegetables(): Promise<Array<Vegetable>>;
    submitOrder(customerName: string, deliveryAddress: string, items: Array<[Vegetable, bigint]>): Promise<void>;
}
