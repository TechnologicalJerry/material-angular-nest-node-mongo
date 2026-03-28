import { AbstractControl, ValidationErrors, ValidatorFn } from '@angular/forms';

export const matchFieldsValidator = (
	sourceField: string,
	targetField: string
): ValidatorFn => {
	return (control: AbstractControl): ValidationErrors | null => {
		const source = control.get(sourceField)?.value;
		const target = control.get(targetField)?.value;

		if (source === target) {
			return null;
		}

		return { fieldsDoNotMatch: true };
	};
};
