export function passwordChecks(password) {
  return [
    { label: 'At least 8 characters', passed: password.length >= 8 },
    { label: 'Contains a letter', passed: /[a-z]/i.test(password) },
    { label: 'Contains a number', passed: /\d/.test(password) }
  ];
}

export function registrationErrors({ name, email, password, confirmPassword }) {
  const errors = {};
  if (name.trim().length < 2) errors.name = 'Name must be at least 2 characters';
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.trim())) errors.email = 'Enter a valid email address';
  if (!password.trim() || !passwordChecks(password).every((check) => check.passed)) {
    errors.password = 'Password does not meet the requirements';
  }
  if (password !== confirmPassword) errors.confirmPassword = 'Passwords do not match';
  return errors;
}
