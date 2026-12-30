import type { APIRoute } from 'astro';
import parts from '../data/rte-llms.json';
import releases from '../data/releases.json';
import { llmsText } from '../lib/llms';

export const GET: APIRoute = () =>
  new Response(llmsText(releases.rte.version, parts, releases.pack.version), { headers: { 'content-type': 'text/plain; charset=utf-8' } });
