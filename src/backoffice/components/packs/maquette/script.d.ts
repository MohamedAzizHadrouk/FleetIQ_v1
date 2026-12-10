import type { FleetClient, FleetEquipment, OfferChange, Pack } from '../../../state/mock/types';

export function mount(root: HTMLElement, opts?: {
  view?: string;
  role?: string;
  search?: string;
  navigate?: (href: string) => void;
  after?: (api: { setView: ((v: string) => void) | null }) => void;
  data?: {
    clients: FleetClient[];
    equipments: FleetEquipment[];
    packs: Pack[];
    offerChanges: OfferChange[];
    now: Date;
    connectionHours: number;
  };
  onSavePack?: (pack: Pack) => void;
  onAssignPacks?: (clientId: number, assignments: Array<[number, string]>) => void;
  onPayment?: (clientId: number, expiry: string | null) => void;
}): () => void;
