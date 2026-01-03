export interface MenuItem {
  id: string;
  name: string;
  description?: string;
  price: number;
  image?: string;
  available: boolean;
}

export interface Category {
  id: string;
  name: string;
  items: MenuItem[];
}

export interface Restaurant {
  slug: string;
  name: string;
  logo?: string;
  currency: string;
  categories: Category[];
}
