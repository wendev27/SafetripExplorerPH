type ReviewLike = {
  toObject?: () => Record<string, unknown>;
  [key: string]: unknown;
};

/** Serialize a review without disclosing anonymous reviewer identity. */
export function serializePublicReview(review: ReviewLike) {
  const serialized = review.toObject ? review.toObject() : { ...review };

  if (serialized.isAnonymous === true) {
    serialized.userId = null;
  }

  return serialized;
}
