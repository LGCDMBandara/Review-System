import {
  addDoc,
  collection,
  getDocsFromServer,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  Timestamp,
  type QueryDocumentSnapshot,
} from "firebase/firestore";
import { getDb } from "@/lib/firebase";
import type { Review, ReviewInput } from "@/types/review";

const COLLECTION = "reviews";

const reviewsQuery = () => query(collection(getDb(), COLLECTION), orderBy("createdAt", "desc"));

function toReview(snapshot: QueryDocumentSnapshot): Review {
  const data = snapshot.data({ serverTimestamps: "estimate" });
  return {
    id: snapshot.id,
    name: String(data.name ?? ""),
    epfNumber: String(data.epfNumber ?? ""),
    reviewType: data.reviewType === "Bad" ? "Bad" : "Good",
    shift: data.shift === "evening" ? "evening" : "morning",
    comment: String(data.comment ?? ""),
    createdAt: data.createdAt instanceof Timestamp ? data.createdAt.toDate() : new Date(0),
  };
}

export async function submitReview(input: ReviewInput): Promise<void> {
  await addDoc(collection(getDb(), COLLECTION), { ...input, createdAt: serverTimestamp() });
}

/** Live updates for the dashboard. Returns the unsubscribe function. */
export function subscribeToReviews(
  onData: (reviews: Review[]) => void,
  onError: (error: Error) => void,
): () => void {
  return onSnapshot(reviewsQuery(), (snap) => onData(snap.docs.map(toReview)), onError);
}

/** Reads straight from the server (never the cache), so exports are complete. */
export async function fetchAllReviews(): Promise<Review[]> {
  const snap = await getDocsFromServer(reviewsQuery());
  return snap.docs.map(toReview);
}
