import type { FleetClient, FleetEquipment, OfferChange, Pack } from './types';
import { parseDate, daysBetween } from './dates';

/** Les statistiques de Gestion des packs concernent les clients finaux directs de Tunav. */
export const isTunavPackClient = (client: FleetClient) =>
  client.type === 'Simple' && client.reseller === 'Tunav' && !client.name.endsWith('_Stock');

export function packSales(clients: FleetClient[], history: OfferChange[]) {
  const ids = new Set(clients.map((client) => client.id));
  const sales = new Map<string, { clientId: number; packId: number; date: string }>();
  const add = (clientId: number, packId: number, date?: string) => {
    if (date) sales.set(`${clientId}:${packId}:${date}`, { clientId, packId, date });
  };
  for (const client of clients) for (const pack of client.packs) add(client.id, pack.packId, pack.assignedAt);
  for (const event of history) if (ids.has(event.clientId)) add(event.clientId, event.toPackId, event.date);
  return [...sales.values()];
}

export function packRenewalOffset(client: FleetClient, asOf: Date, max = 30, min = -max): number | undefined {
  const offsets = client.packs.flatMap((assignment) => {
    const date = parseDate(assignment.expiresAt ?? client.expiry);
    if (!date) return [];
    const offset = Math.round(daysBetween(asOf, date));
    return offset >= min && offset <= max ? [offset] : [];
  });
  return offsets.length ? Math.min(...offsets) : undefined;
}

/** Un équipement est compté dans un seul pack compatible acheté par son propriétaire. */
export function resolveEquipmentPack(
  equipment: FleetEquipment,
  client: FleetClient | undefined,
  packs: ReadonlyMap<number, Pack>
): number | undefined {
  if (!client || equipment.client.endsWith('_Stock')) return undefined;
  const assigned = client.packs.map(({ packId }) => packs.get(packId)).filter((pack): pack is Pack => !!pack);
  const type = equipment.equipmentType;
  const current = assigned.find((pack) => pack.id === equipment.packId);
  if (current && (!type || current.supportedEquipments.includes(type))) return current.id;
  return type ? assigned.find((pack) => pack.supportedEquipments.includes(type))?.id : undefined;
}
