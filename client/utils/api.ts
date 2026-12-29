export const API_URL =
  window.location.protocol === 'file:' || window.location.port === '5173'
    ? 'http://localhost:3000'
    : window.location.origin;
