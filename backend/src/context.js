import { getPrismaForSubdomain } from './tenants.js';
export async function context(request, reply){
  const host = request.headers.host || '';
  const subdomain = host.split('.')[0];
  const prisma = await getPrismaForSubdomain(subdomain);
  return { prisma, subdomain };
}
