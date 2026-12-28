export const MOBILE_ERROR_MESSAGE = 'Enter a valid 10-digit mobile number.';

export function isValidIndianMobile(value) {
  return /^[6-9]\d{9}$/.test(String(value ?? ''));
}

export function sanitizePhoneInput(value) {
  return String(value ?? '').replace(/\D/g, '').slice(0, 10);
}

export function normalizeStoredPhone(value) {
  const raw = String(value ?? '').trim();
  const digits = raw.replace(/\D/g, '');

  if ((raw.startsWith('+91') || digits.startsWith('91')) && digits.length === 12) {
    return digits.slice(2);
  }
  if (raw.startsWith('0091') && digits.length === 14) {
    return digits.slice(4);
  }
  if (raw.startsWith('0') && digits.length === 11) {
    return digits.slice(1);
  }
  return digits.length <= 10 ? digits : '';
}

export function isValidOptionalEmail(value) {
  const email = String(value ?? '').trim();
  return email === '' || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

export function normalizeNumericInput(value, { allowDecimal = true, allowNegative = false } = {}) {
  let input = String(value ?? '').replace(/,/g, '');
  if (!allowNegative && input.trim().startsWith('-')) return '';
  const sign = allowNegative && input.startsWith('-') ? '-' : '';
  input = input.replace(/[^\d.]/g, '');

  if (!allowDecimal) {
    return `${sign}${input.replace(/\./g, '')}`.replace(/^(-?)0+(?=\d)/, '$1');
  }

  const [whole = '', ...fractionParts] = input.split('.');
  const fraction = fractionParts.join('');
  const normalizedWhole = whole.replace(/^0+(?=\d)/, '');
  const hasDecimal = input.includes('.');
  const result = `${sign}${normalizedWhole || (hasDecimal ? '0' : '')}${hasDecimal ? `.${fraction}` : ''}`;

  return result === '-0' ? '-0' : result;
}

export function toNumberOrNull(value) {
  if (value === '' || value === null || value === undefined) return null;
  const number = Number(value);
  return Number.isFinite(number) ? number : null;
}

export function validateDateRange(startDate, endDate) {
  if (!startDate || !endDate) return '';
  const start = new Date(startDate);
  const end = new Date(endDate);
  if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) return 'Enter valid dates.';
  if (end < start) return 'End date must be on or after start date.';
  return '';
}

export function normalizeNumericRequestData(value) {
  if (Array.isArray(value)) return value.map(normalizeNumericRequestData);
  if (
    !value ||
    typeof value !== 'object' ||
    value instanceof Date ||
    (typeof FormData !== 'undefined' && value instanceof FormData) ||
    (typeof Blob !== 'undefined' && value instanceof Blob) ||
    (typeof URLSearchParams !== 'undefined' && value instanceof URLSearchParams)
  ) return value;

  return Object.fromEntries(
    Object.entries(value).map(([key, fieldValue]) => {
      if (typeof fieldValue === 'string' && /email/i.test(key)) {
        return [key, fieldValue.trim()];
      }

      const fieldName = key.replace(/([a-z0-9])([A-Z])/g, '$1_$2').toLowerCase();
      const isNumericField = /(?:amount|fee|budget|price|salary|discount|tax|balance|paid|quantity|rate|commission|cost|hours|days_count|percentage|percent|duration|progress|expected_value|contract_value|amc_value|service_value|project_value)$/.test(fieldName);
      if (isNumericField && typeof fieldValue === 'string') {
        return [key, toNumberOrNull(fieldValue.trim()) ?? (fieldValue.trim() === '' ? null : fieldValue)];
      }
      return [key, normalizeNumericRequestData(fieldValue)];
    })
  );
}
