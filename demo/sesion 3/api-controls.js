'use strict';

class ControlPendingError extends Error {}

function parseInvoiceId(value) {
  if (typeof value !== 'string') {
    return null;
  }

  if (!/^[1-9][0-9]{0,3}$/.test(value)) {
    return null;
  }

  return Number(value);
}

function findInvoice(db, id, principal) {
  const sql = `
    SELECT id, amount_cents AS amountCents
    FROM invoices
    WHERE id = ? AND owner = ?
  `;

  return db.prepare(sql).get(id, principal);
}

function parseProfileUpdate(body) {  
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    return null;
  }

  if (Object.keys(body).length !== 1 ||
      !Object.hasOwn(body, 'nombre')) {
    return null;
  }

  if (typeof body.nombre !== 'string') {
    return null;
  }

  const nombre = body.nombre.trim();

  if ([...nombre].length < 1 || [...nombre].length > 60) {
    return null;
  }

  if (!/^\p{L}+(?:[ '’-]\p{L}+)*$/u.test(nombre)) {
    return null;
  }

  return { nombre };
  
}

function logUnexpectedError(logError, ref, operation, error) {
   const allowedCodes = [
    'SQLITE_BUSY',
    'SQLITE_LOCKED',
    'SQLITE_CONSTRAINT'
  ];

  const code = allowedCodes.includes(error?.code)
    ? error.code
    : 'UNEXPECTED_ERROR';

  logError({
    ref,
    operation,
    code
  });
}
module.exports = {
  ControlPendingError,
  parseInvoiceId,
  findInvoice,
  parseProfileUpdate,
  logUnexpectedError,
};

// Skills framework by: INDESAP SAS V1.0.0
