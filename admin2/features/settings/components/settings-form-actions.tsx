'use client';

import { SubmitButton } from '@admin2/components/forms/submit-button';
import { Button } from '@admin2/components/ui/button';
import { useFormContext } from '@admin2/lib/form-context';

/** Save + discard for a settings form. Render inside `form.AppForm`. */
export function SettingsFormActions({ label = 'Save changes' }: { label?: string }) {
  const form = useFormContext();

  return (
    <form.Subscribe selector={(state) => state.isDirty}>
      {(isDirty) => (
        <div className='flex flex-wrap items-center gap-2'>
          <SubmitButton disabled={!isDirty}>{label}</SubmitButton>
          {isDirty && (
            <Button type='button' variant='ghost' onClick={() => form.reset()}>
              Discard
            </Button>
          )}
        </div>
      )}
    </form.Subscribe>
  );
}
