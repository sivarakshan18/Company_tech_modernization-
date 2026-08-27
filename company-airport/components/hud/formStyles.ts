// The repo's only form-field styling, shared by EmployeeForm and ProjectForm so the two
// cannot drift. Native controls on purpose — there is no input/select primitive in
// components/ui/ops, and inventing one for two consumers would be chrome for its own sake.
export const FIELD =
  'h-7 w-full rounded-md bg-white/[0.04] px-2 text-[11.5px] text-text-primary ring-1 ring-inset ring-chrome-border-strong outline-none focus:ring-brand-accent/60';
export const LABEL = 'mb-1 block text-[10px] uppercase-none tracking-normal text-text-muted';
/** Native <option> needs an explicit dark background or the dropdown renders white-on-white. */
export const OPTION_BG = 'bg-[#11161b]';
