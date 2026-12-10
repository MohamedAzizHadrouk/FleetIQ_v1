import type { FleetEquipment, Pack, SimCard, SimOffer } from '../../../state/mock/types';

export function mount(root: HTMLElement, opts?: {
  view?: string;
  role?: string;
  search?: string;
  navigate?: (href: string) => void;
  after?: (api: { setView: ((v: string) => void) | null }) => void;
  data?: {
    equipments: FleetEquipment[];
    packs: Pack[];
    simCards: SimCard[];
    simOffers: SimOffer[];
    now: Date;
    connectionHours: number;
  };
}): () => void;
