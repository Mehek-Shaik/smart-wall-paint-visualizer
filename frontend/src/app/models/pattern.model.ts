export interface Pattern {
  _id: string;
  name: string;
  description?: string;
  category?: string;
  style: string;
  imageUrl: string;
  scale?: number;
  repeat?: string;
  scalingInfo?: {
    scale: number;
    repeat: string;
  };
  createdAt?: string;
  updatedAt?: string;
}
