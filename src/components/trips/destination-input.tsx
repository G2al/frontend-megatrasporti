"use client";

import { useId, useState, type Ref } from "react";
import { AlertTriangle, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Combobox, ComboboxContent, ComboboxEmpty, ComboboxInput, ComboboxItem, ComboboxList } from "@/components/ui/combobox";
import { CreateDestinationDialog } from "@/components/trips/create-destination-dialog";
import { useDestinations } from "@/hooks/use-data";
import type { Destination } from "@/types";

export function DestinationInput({ value, onChange, onBlur, name, label, invalid, disabled, ref }: {
  value: string;
  onChange: (value: string) => void;
  onBlur: () => void;
  name: string;
  label: string;
  invalid?: boolean;
  disabled?: boolean;
  ref?: Ref<HTMLInputElement>;
}) {
  const id = useId();
  const [creating, setCreating] = useState(false);
  const { data: destinations = [], isPending, isError } = useDestinations();
  const selected = destinations.find((item) => item.full_address === value) ?? null;

  return (
    <div className="min-w-0 flex-1 space-y-1.5">
      <Combobox
        items={destinations}
        value={selected}
        inputValue={value}
        onValueChange={(item) => { if (item) onChange(item.full_address); }}
        itemToStringLabel={(item) => item.full_address}
        isItemEqualToValue={(a, b) => a.id === b.id}
        filter={(item, query) => `${item.label} ${item.name} ${item.city} ${item.full_address}`.toLocaleLowerCase("it").includes(query.trim().toLocaleLowerCase("it"))}
        disabled={disabled}
      >
        <ComboboxInput
          id={id}
          name={name}
          ref={ref}
          aria-label={label}
          aria-describedby={`${id}-help${selected?.needs_review ? ` ${id}-review` : ""}`}
          placeholder={`${label}: cerca o scrivi un indirizzo`}
          maxLength={255}
          aria-invalid={invalid || undefined}
          disabled={disabled}
          onChange={(event) => onChange(event.target.value)}
          onBlur={onBlur}
          className="h-11 w-full text-base [&_input]:h-11 [&_input]:text-base"
        />
        <ComboboxContent>
          <ComboboxList>
            {(item: Destination) => (
              <ComboboxItem key={item.id} value={item} className="min-h-11 py-2.5">
                <div className="min-w-0 whitespace-normal break-words">
                  <div>{item.label}</div>
                  {item.needs_review && (
                    <div className="mt-1 text-xs text-amber-700 dark:text-amber-400">
                      <AlertTriangle className="mr-1 inline size-3.5" aria-hidden />
                      Da verificare{item.notes ? `: ${item.notes}` : "."}
                    </div>
                  )}
                </div>
              </ComboboxItem>
            )}
          </ComboboxList>
          <ComboboxEmpty>
            {isPending ? "Caricamento destinazioni..." : isError ? "Anagrafica non disponibile. Puoi scrivere un indirizzo libero." : "Nessun risultato. Puoi usare l'indirizzo scritto."}
          </ComboboxEmpty>
        </ComboboxContent>
      </Combobox>
      <p id={`${id}-help`} className="text-xs text-muted-foreground">
        {isError ? "Anagrafica non disponibile. Puoi continuare con un indirizzo libero." : "Seleziona un suggerimento o scrivi un indirizzo libero."}
      </p>
      {selected?.needs_review && (
        <p id={`${id}-review`} role="status" className="text-xs font-medium text-amber-700 dark:text-amber-400">
          <AlertTriangle className="mr-1 inline size-3.5" aria-hidden />
          Indirizzo da verificare{selected.notes ? `: ${selected.notes}` : "."}
        </p>
      )}
      <Button type="button" variant="ghost" className="min-h-9 gap-1 px-1 text-xs" disabled={disabled} onClick={() => setCreating(true)}>
        <Plus className="size-3.5" /> Salva nuova destinazione in anagrafica
      </Button>
      <CreateDestinationDialog open={creating} onOpenChange={setCreating} onCreated={(item) => onChange(item.full_address)} />
    </div>
  );
}
