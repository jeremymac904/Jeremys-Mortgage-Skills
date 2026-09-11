export const escapeHtml=value=>String(value).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export const encodeJsonForHtml=value=>JSON.stringify(value).replace(/</g,String.fromCharCode(92)+'u003c');
