import { Check, ChevronDown } from 'lucide-react';
import { Select } from 'radix-ui';

type LoginSelectProps = {
  id: string;
  label: string;
  placeholder: string;
  value: string;
  options: { value: string; label: string }[];
  onValueChange: (value: string) => void;
};

function LoginSelect({ id, label, placeholder, value, options, onValueChange }: LoginSelectProps) {
  return (
    <div>
      <label id={`${id}-label`} className="mb-2 block text-sm font-extrabold text-slate-800">{label}</label>
      <Select.Root value={value} onValueChange={onValueChange} required>
        <Select.Trigger
          id={id}
          aria-labelledby={`${id}-label`}
          className="flex min-h-14 w-full cursor-pointer items-center justify-between gap-3 rounded-lg border border-slate-400 bg-white px-4 py-2 text-left text-base text-slate-900 outline-none hover:border-amber-600 focus-visible:ring-2 focus-visible:ring-amber-600 focus-visible:ring-offset-2 data-[placeholder]:text-slate-500"
        >
          <Select.Value placeholder={placeholder} />
          <Select.Icon className="shrink-0 text-amber-800"><ChevronDown className="h-5 w-5" aria-hidden="true" /></Select.Icon>
        </Select.Trigger>
        <Select.Portal>
          <Select.Content
            position="popper"
            sideOffset={6}
            collisionPadding={12}
            className="z-50 max-h-64 w-[var(--radix-select-trigger-width)] overflow-hidden rounded-xl border border-amber-200 bg-white p-1 shadow-xl"
          >
            <Select.Viewport className="max-h-60 overflow-y-auto">
              {options.map((option) => (
                <Select.Item
                  key={option.value}
                  value={option.value}
                  className="relative flex min-h-12 cursor-pointer items-center rounded-lg py-2 pr-10 pl-3 text-base text-slate-800 outline-none data-[highlighted]:bg-amber-50 data-[highlighted]:text-amber-950 data-[state=checked]:font-bold"
                >
                  <Select.ItemText>{option.label}</Select.ItemText>
                  <Select.ItemIndicator className="absolute right-3 text-amber-700"><Check className="h-5 w-5" aria-hidden="true" /></Select.ItemIndicator>
                </Select.Item>
              ))}
            </Select.Viewport>
          </Select.Content>
        </Select.Portal>
      </Select.Root>
    </div>
  );
}

export default LoginSelect;
