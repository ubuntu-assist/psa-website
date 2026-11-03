import { error } from '@sveltejs/kit';

// Unknown addresses land here so they get the site's navbar and error page.
export const prerender = false;
export function load() {
  error(404);
}
