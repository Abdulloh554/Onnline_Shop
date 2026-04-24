import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { getCart, addToCart, updateCartItem, removeFromCart } from "../api/cartApi";

export const useCart = (userId) => {
  return useQuery({
    queryKey: ["cart", userId],
    queryFn: () => getCart(userId).then((data) => {
      if (!Array.isArray(data)) return [];
      
      // Deduplicate by productId to handle existing DB inconsistencies
      // We combine items with the same productId into a single UI entry.
      const combined = [];
      const map = new Map();
      
      data.forEach(item => {
        const pId = String(item.productId);
        if (map.has(pId)) {
          // Add to existing entry
          map.get(pId).quantity += (Number(item.quantity) || 1);
        } else {
          // Create new combined entry
          const newItem = { ...item, quantity: Number(item.quantity) || 1 };
          map.set(pId, newItem);
          combined.push(newItem);
        }
      });
      return combined;
    }),
    enabled: !!userId,
    staleTime: 1000 * 60,
  });
};

export const useAddToCart = (userId) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ product, existingItem }) => {
      if (existingItem) {
        // If we have an existingItem (which is already combined in our UI),
        // we update its quantity on the server.
        return updateCartItem(existingItem.id, {
          quantity: Number(existingItem.quantity) + 1,
        });
      } else {
        return addToCart({ userId, productId: product.id, product });
      }
    },
    // Optimistic update
    onMutate: async ({ product, existingItem }) => {
      await queryClient.cancelQueries({ queryKey: ["cart", userId] });
      const previousCart = queryClient.getQueryData(["cart", userId]);

      queryClient.setQueryData(["cart", userId], (old = []) => {
        if (existingItem) {
          return old.map((c) =>
            String(c.id) === String(existingItem.id)
              ? { ...c, quantity: Number(c.quantity) + 1 }
              : c
          );
        } else {
          return [
            ...old,
            { 
              id: `temp-${Date.now()}`, 
              userId: String(userId), 
              productId: String(product.id), 
              product, 
              quantity: 1 
            },
          ];
        }
      });

      return { previousCart };
    },
    onSuccess: (data, { existingItem }) => {
      queryClient.setQueryData(["cart", userId], (old = []) => {
        if (existingItem) {
          return old.map((c) =>
            String(c.id) === String(existingItem.id)
              ? data
              : c
          );
        }

        const filteredOld = old.filter(
          (c) => String(c.productId) !== String(data.productId)
        );
        return [...filteredOld, data];
      });
    },
    onError: (_err, _vars, context) => {
      if (context?.previousCart) {
        queryClient.setQueryData(["cart", userId], context.previousCart);
      }
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ["cart", userId] });
    },
  });
};

export const useUpdateCartQuantity = (userId) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ id, quantity }) => {
      if (quantity <= 0) {
        return removeFromCart(id);
      }
      return updateCartItem(id, { quantity: Number(quantity) });
    },
    onMutate: async ({ id, quantity }) => {
      await queryClient.cancelQueries({ queryKey: ["cart", userId] });
      const previousCart = queryClient.getQueryData(["cart", userId]);

      queryClient.setQueryData(["cart", userId], (old = []) => {
        if (quantity <= 0) {
          return old.filter((c) => String(c.id) !== String(id));
        }
        return old.map((c) => (String(c.id) === String(id) ? { ...c, quantity: Number(quantity) } : c));
      });

      return { previousCart };
    },
    onSuccess: (data) => {
        queryClient.setQueryData(["cart", userId], (old = []) => {
            return old.map((c) => (String(c.id) === String(data.id) ? data : c));
        });
    },
    onError: (_err, _vars, context) => {
      if (context?.previousCart) {
        queryClient.setQueryData(["cart", userId], context.previousCart);
      }
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ["cart", userId] });
    },
  });
};

export const useRemoveFromCart = (userId) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id) => removeFromCart(id),
    onMutate: async (id) => {
      await queryClient.cancelQueries({ queryKey: ["cart", userId] });
      const previousCart = queryClient.getQueryData(["cart", userId]);

      queryClient.setQueryData(["cart", userId], (old = []) =>
        old.filter((c) => String(c.id) !== String(id))
      );

      return { previousCart };
    },
    onError: (_err, _vars, context) => {
      if (context?.previousCart) {
        queryClient.setQueryData(["cart", userId], context.previousCart);
      }
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ["cart", userId] });
    },
  });
};


