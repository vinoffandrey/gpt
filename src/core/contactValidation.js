/** Проверка контакта с учётом выбранного способа связи. */
export function validateContact(value, method) {
  const contact = value.trim();
  const digits = contact.replace(/\D/g, '');
  const phone = /^\+?[\d\s()-]+$/.test(contact) && digits.length >= 10 && digits.length <= 15;
  const telegram = /^@?[a-zA-Z][a-zA-Z0-9_]{4,31}$/.test(contact);
  return method === 'Telegram' ? telegram || phone : phone;
}
