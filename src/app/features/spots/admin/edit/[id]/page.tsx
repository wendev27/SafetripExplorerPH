"use client";

import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowLeft, ImagePlus, Plus, X } from "lucide-react";
import { useParams, useRouter } from "next/navigation";
import { useApiToast } from "@/hooks/use-api-toast";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Field, Input, Textarea } from "@/components/ui/field";
import { Skeleton } from "@/components/ui/skeleton";

const spotSchema = z.object({
  title: z.string().min(2, "Add a destination name."),
  description: z.string().min(5, "Add a useful description."),
  location: z.string().min(2, "Add a location."),
  category: z.string().min(2, "Add a category."),
  price: z.number().positive("Price must be greater than zero."),
});

type SpotInputs = z.infer<typeof spotSchema>;

export default function AdminEditSpotPage() {
  const params = useParams<{ id: string }>();
  const id = Array.isArray(params.id) ? params.id[0] : params.id;
  const router = useRouter();
  const { apiCall } = useApiToast();
  const [images, setImages] = useState<string[]>([]);
  const [imageInput, setImageInput] = useState("");
  const [amenitiesInput, setAmenitiesInput] = useState("");
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const { register, handleSubmit, reset, formState } = useForm<SpotInputs>({ resolver: zodResolver(spotSchema), mode: "onBlur" });

  useEffect(() => {
    let active = true;
    async function loadSpot() {
      try {
        const response = await fetch(`/api/admin/spots/${id}`);
        const payload = await response.json();
        if (!response.ok || !payload.success) throw new Error(payload.message || "Unable to load spot.");
        if (active) {
          reset(payload.data);
          setImages(payload.data.images || []);
          setAmenitiesInput((payload.data.amenities || []).join(", "));
        }
      } catch (loadError) {
        if (active) setLoadError(loadError instanceof Error ? loadError.message : "Unable to load this spot.");
      } finally {
        if (active) setLoading(false);
      }
    }
    if (id) loadSpot();
    return () => { active = false; };
  }, [id, reset]);

  const addImage = () => {
    const value = imageInput.trim();
    if (!value) return;
    setImages((current) => [...current, value]);
    setImageInput("");
  };

  const onSubmit = async (data: SpotInputs) => {
    const result = await apiCall(
      async () => {
        const response = await fetch(`/api/admin/spots/${id}`, { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...data, images, amenities: amenitiesInput.split(",").map((item) => item.trim()).filter(Boolean) }) });
        const payload = await response.json();
        if (!response.ok || !payload.success) throw new Error(payload.message || "Unable to update spot.");
        return payload;
      },
      { successMessage: "Spot updated successfully.", errorMessage: "Unable to update this spot." },
    );
    if (result) router.push("/features/dashboard/admin");
  };

  if (loading) return <main className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8"><Skeleton className="h-8 w-64" /><Skeleton className="mt-8 h-[36rem] w-full" /></main>;
  if (loadError) return <main className="mx-auto max-w-4xl px-4 py-16 text-center sm:px-6 lg:px-8"><p className="text-danger-700">{loadError}</p><Button className="mt-5" variant="outline" onClick={() => router.back()}>Go back</Button></main>;

  return <main className="bg-surface-muted"><div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 lg:px-8 lg:py-14"><button type="button" onClick={() => router.back()} className="inline-flex items-center gap-2 rounded-lg px-2 py-2 text-sm font-semibold text-ink-muted hover:bg-surface hover:text-ink"><ArrowLeft className="h-4 w-4" aria-hidden="true" /> Back to workspace</button><div className="mt-7"><p className="text-sm font-bold uppercase tracking-[0.18em] text-brand-600">Partner workspace</p><h1 className="mt-3 text-3xl font-bold tracking-tight text-ink">Edit tourist spot</h1><p className="mt-3 text-ink-muted">Keep your approved destination information clear and up to date.</p></div><Card className="mt-8 p-6 sm:p-8"><form onSubmit={handleSubmit(onSubmit)} className="space-y-6" noValidate><div><Field label="Spot name" htmlFor="title" error={formState.errors.title?.message} required /><Input id="title" className="mt-1.5" {...register("title")} /></div><div><Field label="Description" htmlFor="description" error={formState.errors.description?.message} required /><Textarea id="description" rows={5} className="mt-1.5" {...register("description")} /></div><div className="grid gap-5 sm:grid-cols-2"><div><Field label="Location" htmlFor="location" error={formState.errors.location?.message} required /><Input id="location" className="mt-1.5" {...register("location")} /></div><div><Field label="Category" htmlFor="category" error={formState.errors.category?.message} required /><Input id="category" className="mt-1.5" {...register("category")} /></div></div><div><Field label="Price (₱)" htmlFor="price" error={formState.errors.price?.message} required /><Input id="price" type="number" min="1" step="0.01" className="mt-1.5" {...register("price", { valueAsNumber: true })} /></div><div><Field label="Image URLs" htmlFor="image-url" /><div className="mt-1.5 flex gap-2"><Input id="image-url" value={imageInput} onChange={(event) => setImageInput(event.target.value)} placeholder="https://..." /><Button type="button" variant="outline" onClick={addImage}><Plus className="h-4 w-4" aria-hidden="true" /> Add</Button></div>{images.length > 0 && <ul className="mt-3 space-y-2">{images.map((image, index) => <li key={`${image}-${index}`} className="flex items-center gap-2 rounded-xl bg-surface-muted px-3 py-2 text-sm text-ink-muted"><ImagePlus className="h-4 w-4 shrink-0 text-brand-600" aria-hidden="true" /><span className="min-w-0 flex-1 truncate">{image}</span><button type="button" onClick={() => setImages((current) => current.filter((_, itemIndex) => itemIndex !== index))} className="rounded-md p-1 text-ink-muted hover:bg-danger-50 hover:text-danger-700" aria-label={`Remove image ${index + 1}`}><X className="h-4 w-4" aria-hidden="true" /></button></li>)}</ul>}</div><div><Field label="Amenities" htmlFor="amenities" hint="Separate amenities with commas." /><Input id="amenities" className="mt-1.5" value={amenitiesInput} onChange={(event) => setAmenitiesInput(event.target.value)} /></div><div className="flex flex-col-reverse gap-3 border-t border-border pt-6 sm:flex-row sm:justify-end"><Button type="button" variant="ghost" onClick={() => router.back()}>Cancel</Button><Button type="submit" size="lg" disabled={formState.isSubmitting}>{formState.isSubmitting ? "Saving..." : "Save changes"}</Button></div></form></Card></div></main>;
}
