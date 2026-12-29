
export type Product = {
  id: string;
  name: string;
  size_ml: number;
  price: number;
  description: string;
  image_url: string | null;
  active?: boolean;
  is_active?: boolean;
  stock?: number;
};

export type Campaign = {
  id: string;
  title: string;
  description: string;
  banner_url: string | null;
  discount_percent: number;
  starts_at: string;
  ends_at: string;
  active: boolean;
};
