import { isTunavPackClient } from '../../../state/mock/clientPacks';
import type { ClientInfo } from '../../../utils/clientsKpis';

export type ClientScope = 'all' | 'resellers' | 'tunav';

export function inClientScope({ client }: ClientInfo, scope: ClientScope): boolean {
  if (scope === 'all') return true;
  if (scope === 'tunav') return isTunavPackClient(client);
  const network = (client.type === 'Revendeur' ? client.name : client.reseller).trim().toLowerCase();
  return network !== '' && network !== 'tunav';
}

/** Un compte revendeur est rattaché à son réseau sans changer son propriétaire Tunav. */
export function clientGroup(info: ClientInfo, byReseller: boolean): string {
  if (!byReseller) return info.owner;
  return info.client.type === 'Revendeur' ? info.client.name : info.client.reseller;
}
