import React, { useId, useState } from 'react';
import { MOBILE_ERROR_MESSAGE, isValidIndianMobile, sanitizePhoneInput } from '../../utils/formValidation';
import FormError from './FormError';

const PhoneInput = React.forwardRef(function PhoneInput(
  { value, defaultValue = '', onChange, onBlur, required = false, error, className = '', id, ...props },
  ref
) {
  const [uncontrolledValue, setUncontrolledValue] = useState(sanitizePhoneInput(defaultValue));
  const [rejectedInput, setRejectedInput] = useState(false);
  const generatedId = useId();
  const isControlled = value !== undefined;
  const inputValue = sanitizePhoneInput(isControlled ? value : uncontrolledValue);
  const hasValue = inputValue !== '';
  const validationError = error || (rejectedInput || ((hasValue || required) && !isValidIndianMobile(inputValue))
    ? MOBILE_ERROR_MESSAGE
    : '');
  const errorId = `${id || generatedId}-error`;

  const handleChange = (event) => {
    const rawValue = event.target.value;
    if (!/^\d{0,10}$/.test(rawValue)) {
      event.target.value = inputValue;
      setRejectedInput(true);
      return;
    }
    const nextValue = rawValue;
    if (!isControlled) setUncontrolledValue(nextValue);
    setRejectedInput(false);
    event.target.value = nextValue;
    onChange?.(event);
  };

  const handleKeyDown = (event) => {
    if (event.key.length === 1 && !/^\d$/.test(event.key) && !(event.ctrlKey || event.metaKey)) {
      event.preventDefault();
      setRejectedInput(true);
    }
  };

  const handlePaste = (event) => {
    const text = event.clipboardData.getData('text');
    if (!/^\d{1,10}$/.test(text)) {
      event.preventDefault();
      setRejectedInput(true);
    }
  };

  const handleBlur = (event) => {
    onBlur?.(event);
  };

  return (
    <>
      <div className="relative">
        <span aria-hidden="true" className="pointer-events-none absolute inset-y-0 left-0 flex items-center border-r border-border px-3 text-sm text-text-muted">
          +91
        </span>
        <input
          {...props}
          ref={ref}
          id={id}
          name={props.name}
          type="tel"
          inputMode="numeric"
          autoComplete="tel-national"
          maxLength={10}
          pattern="[6-9][0-9]{9}"
          title={MOBILE_ERROR_MESSAGE}
          value={inputValue}
          required={required}
          aria-invalid={Boolean(validationError)}
          aria-describedby={validationError ? [props['aria-describedby'], errorId].filter(Boolean).join(' ') : props['aria-describedby']}
          onChange={handleChange}
          onBlur={handleBlur}
          onKeyDown={handleKeyDown}
          onPaste={handlePaste}
          className={`w-full rounded-lg border border-border bg-surface py-2 pl-14 pr-3 text-sm text-text placeholder:text-text-muted focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 ${validationError ? 'border-danger' : ''} ${className}`}
          style={{ paddingLeft: '3.5rem' }}
        />
      </div>
      <FormError id={errorId}>{validationError}</FormError>
    </>
  );
});

export default PhoneInput;
