export interface Color {
  _id: string;
  name: string;
  hex: string;
  rgb: string;
  brand: string;
  manufacturer: string;
  finishOptions: string[];
  category: string;
  tags: string[];
  swatchImage?: string;
  createdAt?: string;
  updatedAt?: string;
}
