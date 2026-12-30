
import { json } from '../lib/http.js';

export async function onRequestPost() {
  return json(
    {
      error: 'Resume uploads are temporarily disabled. You can continue using SmartApply AI without cloud resume storage.'
    },
    503
  );
}
