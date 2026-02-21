import { useState } from "react";
import { useRawMaterials, useCreateRawMaterial } from "@/hooks/use-inventory";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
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
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { insertRawMaterialSchema } from "@shared/schema";
import { useToast } from "@/hooks/use-toast";
import { Plus, Package } from "lucide-react";
import { z } from "zod";

const formSchema = insertRawMaterialSchema.extend({
  quantity: z.coerce.number().min(1),
});

type FormValues = z.infer<typeof formSchema>;

export default function Inventory() {
  const { data: rawMaterials, isLoading } = useRawMaterials();
  const createMaterial = useCreateRawMaterial();
  const [open, setOpen] = useState(false);
  const { toast } = useToast();

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      unit: "kg",
      quantity: 100
    }
  });

  const onSubmit = (data: FormValues) => {
    createMaterial.mutate(data, {
      onSuccess: () => {
        setOpen(false);
        toast({ title: "Success", description: "Raw material added to inventory." });
        form.reset();
      },
      onError: (err) => {
        toast({ title: "Error", description: err.message, variant: "destructive" });
      }
    });
  };

  return (
    <DashboardLayout>
      <div className="flex flex-col gap-8">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-display font-bold tracking-tight">Raw Materials</h1>
            <p className="text-muted-foreground mt-1">Manage inventory supplies.</p>
          </div>
          
          <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
              <Button className="gap-2">
                <Plus className="h-4 w-4" /> Add Material
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Add New Material</DialogTitle>
              </DialogHeader>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 pt-4">
                <div className="space-y-2">
                  <Label>Name</Label>
                  <Input {...form.register("name")} placeholder="e.g. Chemical A" />
                  {form.formState.errors.name && (
                    <p className="text-sm text-destructive">{form.formState.errors.name.message}</p>
                  )}
                </div>
                
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Quantity</Label>
                    <Input type="number" {...form.register("quantity")} />
                  </div>
                  <div className="space-y-2">
                    <Label>Unit</Label>
                    <Input {...form.register("unit")} placeholder="kg, L, box" />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label>Description</Label>
                  <Input {...form.register("description")} />
                </div>

                <Button type="submit" className="w-full" disabled={createMaterial.isPending}>
                  {createMaterial.isPending ? "Adding..." : "Add to Inventory"}
                </Button>
              </form>
            </DialogContent>
          </Dialog>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {rawMaterials?.map((item) => (
            <Card key={item.id} className="hover:shadow-lg transition-shadow">
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-lg font-bold text-gray-800">{item.name}</CardTitle>
                <div className="bg-primary/10 p-2 rounded-full">
                  <Package className="h-4 w-4 text-primary" />
                </div>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold text-primary mb-2">
                  {item.quantity} <span className="text-lg text-muted-foreground font-medium">{item.unit}</span>
                </div>
                <p className="text-sm text-muted-foreground line-clamp-2">
                  {item.description || "No description provided."}
                </p>
              </CardContent>
            </Card>
          ))}
          {rawMaterials?.length === 0 && (
            <div className="col-span-full py-12 text-center border-2 border-dashed rounded-xl">
              <p className="text-muted-foreground">No raw materials in inventory.</p>
            </div>
          )}
        </div>
      </div>
    </DashboardLayout>
  );
}
