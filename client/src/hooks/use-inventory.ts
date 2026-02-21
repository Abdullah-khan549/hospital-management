import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api, buildUrl } from "@shared/routes";
import type { InsertRawMaterial, InsertMedicine } from "@shared/schema";

// Raw Materials
export function useRawMaterials() {
  return useQuery({
    queryKey: [api.rawMaterials.list.path],
    queryFn: async () => {
      const res = await fetch(api.rawMaterials.list.path, { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch raw materials");
      return api.rawMaterials.list.responses[200].parse(await res.json());
    },
  });
}

export function useCreateRawMaterial() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (data: InsertRawMaterial) => {
      const res = await fetch(api.rawMaterials.create.path, {
        method: api.rawMaterials.create.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
        credentials: "include",
      });
      if (!res.ok) throw new Error("Failed to create raw material");
      return api.rawMaterials.create.responses[201].parse(await res.json());
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.rawMaterials.list.path] });
    },
  });
}

// Medicines
export function useMedicines() {
  return useQuery({
    queryKey: [api.medicines.list.path],
    queryFn: async () => {
      const res = await fetch(api.medicines.list.path, { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch medicines");
      return api.medicines.list.responses[200].parse(await res.json());
    },
  });
}

export function useCreateMedicine() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (data: InsertMedicine) => {
      const res = await fetch(api.medicines.create.path, {
        method: api.medicines.create.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
        credentials: "include",
      });
      if (!res.ok) throw new Error("Failed to create medicine");
      return api.medicines.create.responses[201].parse(await res.json());
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.medicines.list.path] });
    },
  });
}
