import React, { useEffect, useId, useRef, useState } from 'react';
import { isValidOptionalEmail } from '../../utils/formValidation';
import FormError from './FormError';

const EMAIL_ERROR_MESSAGE = 'Enter a valid email address.';
const REQUIRED_ERROR_MESSAGE = 'Email is required.';

const EmailInput = React.forwardRef(function EmailInput(
  {
    value,
    defaultValue = '',
    onChange,
    onBlur,
    error,
    className = '',
    id,
    ...props
  },
  ref
) {
  const [uncontrolledValue, setUncontrolledValue] = useState(defaultValue);
  const [touched, setTouched] = useState(false);
  const inputRef = useRef(null);
  const generatedId = useId();
  const isControlled = value !== undefined;
  const inputValue = String(isControlled ? value ?? '' : uncontrolledValue ?? '');
  const hasValue = inputValue.trim() !== '';
  const validationError = error || (
    hasValue && !isValidOptionalEmail(inputValue)
      ? EMAIL_ERROR_MESSAGE
      : touched && props.required && !hasValue
        ? REQUIRED_ERROR_MESSAGE
        : ''
  );
  const errorId = `${id || generatedId}-error`;

  useEffect(() => {
    inputRef.current?.setCustomValidity(validationError);
  }, [validationError]);

  const setInputRef = (node) => {
    inputRef.current = node;
    if (typeof ref === 'function') ref(node);
    else if (ref) ref.current = node;
  };

  const handleChange = (event) => {
    if (!isControlled) setUncontrolledValue(event.target.value);
    onChange?.(event);
  };

  const handleBlur = (event) => {
    const trimmedValue = event.target.value.trim();
    if (trimmedValue !== event.target.value) {
      event.target.value = trimmedValue;
      if (!isControlled) setUncontrolledValue(trimmedValue);
      onChange?.(event);
    }
    setTouched(true);
    onBlur?.(event);
  };

  return (
    <>
      <input
        {...props}
        ref={setInputRef}
        id={id}
        type="email"
        value={inputValue}
        aria-invalid={Boolean(validationError)}
        aria-describedby={validationError ? [props['aria-describedby'], errorId].filter(Boolean).join(' ') : props['aria-describedby']}
        onChange={handleChange}
        onBlur={handleBlur}
        onInvalid={() => setTouched(true)}
        className={`${className} ${validationError ? 'border-danger' : ''}`}
      />
      <FormError id={errorId}>{validationError}</FormError>
    </>
  );
});

export default EmailInput;
