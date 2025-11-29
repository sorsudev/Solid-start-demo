import { PrismaClient } from '@prisma/client';
const globalPrisma = new PrismaClient();
const cache = new Map();
export async function getPrismaForSubdomain(subdomain){
  if(!subdomain || subdomain==='api') return globalPrisma;
  if(cache.has(subdomain)) return cache.get(subdomain);
  const schema = subdomain.replace(/[^a-z0-9_]/g,'_');
  try{ await globalPrisma.$executeRawUnsafe(`CREATE SCHEMA IF NOT EXISTS "${schema}"`); }catch(e){ console.error(e) }
  const url = process.env.DATABASE_URL + `?schema=${schema}`;
  const { PrismaClient } = await import('@prisma/client');
  const prisma = new PrismaClient({ datasources:{ db:{ url } } });
  cache.set(subdomain, prisma);
  return prisma;
}
