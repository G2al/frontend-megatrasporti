"use client";

import { useId } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { z } from "zod";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { Field } from "@/components/shared/field";
import { SubmitButton } from "@/components/shared/submit-button";
import { apiFetch } from "@/lib/api";
import { handleSubmitError } from "@/lib/form";
import type { Destination } from "@/types";

const schema = z.object({
  name: z.string().trim().min(1, "Inserisci il nome.").max(100, "Massimo 100 caratteri."),
  city: z.string().trim().min(1, "Inserisci la città.").max(80, "Massimo 80 caratteri."),
  address: z.string().trim().min(1, "Inserisci l'indirizzo.").max(150, "Massimo 150 caratteri."),
});

type DestinationValues = z.infer<typeof schema>;

export function CreateDestinationDialog({
  open,
  onOpenChange,
  onCreated,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onCreated: (destination: Destination) => void;
}) {
  const id = useId();
  const queryClient = useQueryClient();
  const { register, handleSubmit, setError, reset, formState: { errors } } = useForm<DestinationValues>({
    resolver: zodResolver(schema),
    defaultValues: { name: "", city: "", address: "" },
  });
  const mutation = useMutation({
    mutationFn: (values: DestinationValues) =>
      apiFetch<Destination>("/destinations", { method: "POST", body: values }),
  });

  async function onSubmit(values: DestinationValues) {
    let destination: Destination;
    try {
      destination = await mutation.mutateAsync(values);
    } catch (error) {
      handleSubmitError(error, setError);
      return;
    }
    queryClient.setQueryData<Destination[]>(["destinations"], (current = []) => [
      ...current.filter((item) => item.id !== destination.id),
      destination,
    ]);
    void queryClient.invalidateQueries({ queryKey: ["destinations"] });
    onCreated(destination);
    toast.success("Destinazione salvata in anagrafica.");
    onOpenChange(false);
    reset();
  }

  return (
    <Dialog open={open} onOpenChange={(next) => {
      if (mutation.isPending) return;
      if (!next) reset();
      onOpenChange(next);
    }}>
      <DialogContent showCloseButton={!mutation.isPending}>
        <DialogTitle>Nuova destinazione</DialogTitle>
        <DialogDescription>Salva un indirizzo riutilizzabile e selezionalo per questa tappa.</DialogDescription>
        <form className="space-y-4" noValidate onSubmit={(event) => {
          event.stopPropagation();
          if (mutation.isPending) { event.preventDefault(); return; }
          void handleSubmit(onSubmit)(event);
        }}>
          <Field id={`${id}-name`} label="Nome" error={errors.name?.message}>
            <Input id={`${id}-name`} maxLength={100} disabled={mutation.isPending} aria-invalid={Boolean(errors.name)} {...register("name")} />
          </Field>
          <Field id={`${id}-city`} label="Città" error={errors.city?.message}>
            <Input id={`${id}-city`} maxLength={80} disabled={mutation.isPending} aria-invalid={Boolean(errors.city)} {...register("city")} />
          </Field>
          <Field id={`${id}-address`} label="Indirizzo" error={errors.address?.message}>
            <Input id={`${id}-address`} maxLength={150} disabled={mutation.isPending} aria-invalid={Boolean(errors.address)} {...register("address")} />
          </Field>
          <div className="flex flex-wrap gap-2">
            <Button type="button" variant="outline" disabled={mutation.isPending} onClick={() => { reset(); onOpenChange(false); }}>Annulla</Button>
            <SubmitButton pending={mutation.isPending} label="Salva e seleziona" />
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
