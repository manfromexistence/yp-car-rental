'use client';

import { createFormHook } from '@tanstack/react-form';
import { fieldContext, formContext } from '@admin2/lib/form-context';
import { TextField } from '@admin2/components/forms/fields/text-field';
import { TextareaField } from '@admin2/components/forms/fields/textarea-field';
import { SelectField } from '@admin2/components/forms/fields/select-field';
import { CheckboxField } from '@admin2/components/forms/fields/checkbox-field';
import { SwitchField } from '@admin2/components/forms/fields/switch-field';
import { RadioGroupField } from '@admin2/components/forms/fields/radio-group-field';
import { SliderField } from '@admin2/components/forms/fields/slider-field';
import { ComboboxField } from '@admin2/components/forms/fields/combobox-field';
import { DatePickerField, DateRangeField } from '@admin2/components/forms/fields/date-picker-field';
import { OtpField } from '@admin2/components/forms/fields/otp-field';
import { ColorField } from '@admin2/components/forms/fields/color-field';
import { FileUploadField } from '@admin2/components/forms/fields/file-upload-field';
import { CheckboxGroupField } from '@admin2/components/forms/fields/checkbox-group-field';
import { TagsField } from '@admin2/components/forms/fields/tags-field';
import { ToggleGroupField } from '@admin2/components/forms/fields/toggle-group-field';
import { SubmitButton } from '@admin2/components/forms/submit-button';

/**
 * App-wide form hook — TanStack's createFormHook with the field components
 * registered. Fields render inside `form.AppField`:
 *
 * ```tsx
 * const form = useAppForm({ defaultValues, validators: { onSubmit: schema }, onSubmit });
 *
 * <form.AppField name='email'
 *   children={(field) => <field.TextField label='Email' type='email' />} />
 * ```
 *
 * Every component's markup is the shadcn TanStack Form doc anatomy — for
 * one-off custom fields, drop down to the raw `form.Field` render prop and
 * compose the `Field` primitives directly (see docs/forms.md).
 */
export const { useAppForm, withForm } = createFormHook({
  fieldContext,
  formContext,
  fieldComponents: {
    TextField,
    TextareaField,
    SelectField,
    CheckboxField,
    SwitchField,
    RadioGroupField,
    SliderField,
    ComboboxField,
    DatePickerField,
    DateRangeField,
    OtpField,
    ColorField,
    FileUploadField,
    CheckboxGroupField,
    TagsField,
    ToggleGroupField
  },
  formComponents: {
    SubmitButton
  }
});
