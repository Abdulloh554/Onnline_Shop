import { api } from "./api";

// ========== API functions ==========

export const getLikes = async (userId) => {
  if (!userId) return [];
  const response = await api.get(`/likes`);
  // Reverting to client-side filter to ensure compatibility
  return response.data.filter(like => String(like.userId) === String(userId));
};

export const addLike = async ({ userId, productId, product }) => {
  const response = await api.post("/likes", { 
    userId: String(userId), 
    productId: String(productId), 
    product 
  });
  return response.data;
};

export const removeLike = async (likeId) => {
  const response = await api.delete(`/likes/${likeId}`);
  return response.data;
};



