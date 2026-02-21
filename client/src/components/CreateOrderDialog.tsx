import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { insertOrderSchema } from "@shared/schema";
import { useCreateOrder } from "@/hooks/use-orders";
import { useRawMaterials, useMedicines } from "@/hooks/use-inventory";
import { useUsers } from "@/hooks/use-users";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { z } from "zod";
import { Plus } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/use-auth";

// Extended schema for form validation
const formSchema = insertOrderSchema.extend({
  quantity: z.coerce.number().min(1, "Quantity must be at least 1"),
  totalPrice: z.coerce.number(),
  itemId: z.coerce.number(),
});

type FormValues = z.infer<typeof formSchema>;

export function CreateOrderDialog() {
  const [open, setOpen] = useState(false);
  const { toast } = useToast();
  const { user } = useAuth();
  
  const createOrder = useCreateOrder();
  const { data: rawMaterials } = useRawMaterials();
  const { data: medicines } = useMedicines();
  const { data: sellers } = useUsers(); // Get all users to find potential sellers

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      itemType: "medicine",
      status: "pending",
      quantity: 1,
    },
  });

  const itemType = form.watch("itemType");
  const itemId = form.watch("itemId");

  // Determine available items based on type
  const availableItems = itemType === "medicine" ? medicines : rawMaterials;

  // Find selected item to get price and seller
  const selectedItem = availableItems?.find(i => i.id === itemId);

  const onSubmit = (data: FormValues) => {
    if (!selectedItem) return;

    // Calculate total price automatically if possible, or use input
    const itemPrice = (selectedItem as any).price;
    const price = itemPrice ? Number(itemPrice) * data.quantity : data.totalPrice;

    // Determine seller based on item owner
    // For raw materials: supplierId
    // For medicines: manufacturerId
    const sellerId = itemType === "medicine" 
      ? (selectedItem as any).manufacturerId 
      : (selectedItem as any).supplierId;

    createOrder.mutate({
      ...data,
      totalPrice: price.toString(), // DB expects numeric/string
      sellerId: sellerId,
    }, {
      onSuccess: () => {
        setOpen(false);
        toast({ title: "Order Created", description: "Your order has been placed successfully." });
        form.reset();
      },
      onError: (error) => {
        toast({ 
          title: "Error", 
          description: error.message, 
          variant: "destructive" 
        });
      }
    });
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button className="gap-2 shadow-lg shadow-primary/20 hover:shadow-primary/40 transition-all">
          <Plus className="h-4 w-4" />
          New Order
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>Create New Order</DialogTitle>
        </DialogHeader>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6 pt-4">
          <div className="space-y-2">
            <Label>Item Type</Label>
            <Select 
              onValueChange={(val) => form.setValue("itemType", val)}
              defaultValue={form.getValues("itemType")}
            >
              <SelectTrigger>
                <SelectValue placeholder="Select type" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="medicine">Medicine</SelectItem>
                <SelectItem value="rawMaterial">Raw Material</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label>Select Item</Label>
            <Select 
              onValueChange={(val) => form.setValue("itemId", Number(val))}
            >
              <SelectTrigger>
                <SelectValue placeholder="Choose item..." />
              </SelectTrigger>
              <SelectContent>
                {availableItems?.map((item) => (
                  <SelectItem key={item.id} value={item.id.toString()}>
                    {item.name} 
                    {(item as any).price && ` - $${(item as any).price}`}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Quantity</Label>
              <Input 
                type="number" 
                {...form.register("quantity")} 
                min={1}
              />
              {form.formState.errors.quantity && (
                <p className="text-sm text-destructive">{form.formState.errors.quantity.message}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label>Total Price (Est.)</Label>
              <div className="h-10 px-3 py-2 border rounded-md bg-muted text-muted-foreground">
                ${(selectedItem as any)?.price 
                  ? (Number((selectedItem as any).price) * (form.watch("quantity") || 0)).toFixed(2)
                  : "0.00"}
              </div>
            </div>
          </div>

          <div className="flex justify-end gap-3 pt-4">
            <Button type="button" variant="outline" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={createOrder.isPending}>
              {createOrder.isPending ? "Creating..." : "Place Order"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
