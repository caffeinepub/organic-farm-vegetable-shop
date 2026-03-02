import List "mo:core/List";
import Map "mo:core/Map";
import Order "mo:core/Order";
import Array "mo:core/Array";
import Runtime "mo:core/Runtime";

actor {
  type Vegetable = {
    name : Text;
    description : Text;
    unit : Text;
    price : Nat;
  };

  type Order = {
    customerName : Text;
    deliveryAddress : Text;
    items : [(Vegetable, Nat)];
  };

  let initialVegetables : [Vegetable] = [
    {
      name = "Carrots";
      description = "Fresh organic carrots";
      unit = "per kg";
      price = 150;
    },
    {
      name = "Spinach";
      description = "Organic bunch of spinach";
      unit = "per bunch";
      price = 100;
    },
    {
      name = "Tomatoes";
      description = "Ripe organic tomatoes";
      unit = "per kg";
      price = 180;
    },
    {
      name = "Potatoes";
      description = "Organic potatoes";
      unit = "per kg";
      price = 120;
    },
    {
      name = "Broccoli";
      description = "Fresh broccoli";
      unit = "per head";
      price = 200;
    },
    {
      name = "Cucumbers";
      description = "Organic cucumbers";
      unit = "per piece";
      price = 80;
    },
    {
      name = "Bell Peppers";
      description = "Organic bell peppers";
      unit = "per piece";
      price = 90;
    },
    {
      name = "Lettuce";
      description = "Fresh lettuce leaves";
      unit = "per head";
      price = 110;
    },
  ];

  let vegetables = List.fromArray<Vegetable>(initialVegetables);

  let orders = Map.empty<Nat, Order>();
  var orderCounter = 0;

  module Vegetable {
    public func compare(veg1 : Vegetable, veg2 : Vegetable) : Order.Order {
      Text.compare(veg1.name, veg2.name);
    };
  };

  public query ({ caller }) func getVegetables() : async [Vegetable] {
    vegetables.toArray().sort();
  };

  public shared ({ caller }) func submitOrder(
    customerName : Text,
    deliveryAddress : Text,
    items : [(Vegetable, Nat)]
  ) : async () {
    if (customerName == "" or deliveryAddress == "") {
      Runtime.trap("Customer name and address cannot be empty");
    };

    let newOrder : Order = {
      customerName;
      deliveryAddress;
      items;
    };

    orders.add(orderCounter, newOrder);
    orderCounter += 1;
  };

  public query ({ caller }) func getAllOrders() : async [(Nat, Order)] {
    orders.toArray();
  };
};
