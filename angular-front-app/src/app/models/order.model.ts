export interface OrderItem {
  id: number;
  productId: string;
  price: number;
  quantity: number;
  discount: number;
  product?: {
    id: string;
    name: string;
    price: number;
  };
}

export interface Order {
  id: string;
  date: string;
  status: string;
  productItems: OrderItem[];
}
