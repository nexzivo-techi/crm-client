import React, { useEffect, useId, useRef, useState } from 'react';
import { normalizeNumericInput } from '../../utils/formValidation';
import FormError from './FormError';

const NumberInput = React.forwardRef(function NumberInput(
  {
    value,
    defaultValue = '',
    onChange,
    onBlur,
    allowDecimal = true,
    allowNegative = false,
    min,
    max,
    step,
    className = '',
    id,
    ...props
  },
  ref
) {
  const [uncontrolledValue, setUncontrolledValue] = useState(
    normalizeNumericInput(defaultValue, { allowDecimal, allowNegative })
  );
  const inputRef = useRef(null);
  const generatedId = useId();
  const isControlled = value !== undefined;
  const inputValue = normalizeNumericInput(isControlled ? value : uncontrolledValue, { allowDecimal, allowNegative });
  void step;
  const getRangeError = (candidate) => {
    const candidateNumber = candidate === '' || candidate === '-' || candidate === '.' ? null : Number(candidate);
    if (candidateNumber === null || !Number.isFinite(candidateNumber)) return '';
    return (
      (min !== undefined && min !== '' && candidateNumber < Number(min)) ||
      (max !== undefined && max !== '' && candidateNumber > Number(max))
    ) ? `Enter a value between ${min ?? 'any'} and ${max ?? 'any'}.` : '';
  };
  const rangeError = getRangeError(inputValue);
  const errorId = `${id || generatedId}-error`;

  useEffect(() => {
    inputRef.current?.setCustomValidity(rangeError);
  }, [rangeError]);

  const setInputRef = (node) => {
    inputRef.current = node;
    if (typeof ref === 'function') ref(node);
    else if (ref) ref.current = node;
  };

  const handleChange = (event) => {
    const nextValue = normalizeNumericInput(event.target.value, { allowDecimal, allowNegative });
    if (!isControlled) setUncontrolledValue(nextValue);
    const nextRangeError = getRangeError(nextValue);
    event.target.setCustomValidity(nextRangeError);
    event.target.value = nextValue;
    onChange?.(event);
  };

  const handleBlur = (event) => {
    event.target.setCustomValidity(rangeError);
    onBlur?.(event);
  };

  return (
    <>
      <input
        {...props}
        ref={setInputRef}
        id={id}
        type="text"
        inputMode={allowDecimal ? 'decimal' : 'numeric'}
        autoComplete="off"
        value={inputValue}
        aria-invalid={Boolean(rangeError)}
        aria-describedby={rangeError ? [props['aria-describedby'], errorId].filter(Boolean).join(' ') : props['aria-describedby']}
        onChange={handleChange}
        onBlur={handleBlur}
        className={`w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm text-text placeholder:text-text-muted focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 ${rangeError ? 'border-danger' : ''} ${className}`}
      />
      <FormError id={errorId}>{rangeError}</FormError>
    </>
  );
});

export default NumberInput;
