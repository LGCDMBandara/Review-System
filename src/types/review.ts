export const REVIEW_TYPES = ["Good", "Bad"] as const;
export type ReviewType = (typeof REVIEW_TYPES)[number];

export const SHIFTS = ["morning", "evening"] as const;
export type Shift = (typeof SHIFTS)[number];

export const SHIFT_LABELS: Record<Shift, string> = {
  morning: "06:00 AM – 02:00 PM",
  evening: "02:00 PM – 10:00 PM",
};

export interface ReviewInput {
  name: string;
  epfNumber: string;
  reviewType: ReviewType;
  shift: Shift;
  comment: string;
}

export interface Review extends ReviewInput {
  id: string;
  createdAt: Date;
}
