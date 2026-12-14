import { setVehicleIconOverride } from '@/features/parc/vehicle-icon-overrides';
import React, { useEffect, useState } from 'react';
import {
  Users,
  Car,
  Wrench,
  FileText,
  AlertCircle,
  MapPin,
  Calendar,
  Ticket,
  Gauge,
  ShoppingCart,
  CreditCard,
  Server,
  Package,
  Receipt,
  Plus,
  Search,
  Edit,
  Trash2,
  Download,
  Filter,
  Phone,
  Mail,
  CheckCircle,
  XCircle,
  Clock,
  Euro,
  Settings,
  ArrowUp,
  ChevronDown,
  PanelLeftClose,
  PanelLeftOpen,
} from 'lucide-react';
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from './ui/sheet';
import { useFilterManager } from '../hooks/useFilterManager';
import { FilterManager } from './FilterManager';
import { SaveFilterModal } from './SaveFilterModal';
import { GeneralExpensesContent } from '@/features/general-expenses';
import { GestionSinistresContent } from './GestionSinistres';
import { AddEditVehicleModal } from './AddEditVehicleModal';
import {
  getVehicleIconOption,
  type FleetVehicle,
} from '@/features/parc/vehicle-types';
import { vehicleIcon3dMarkup } from '@/features/parc/vehicle-icons-3d';
import { GestionArticlesStock } from './GestionArticlesStock';
import { AddEditChauffeurModal, ChauffeurData } from './AddEditChauffeurModal';
import { SuppliersContent } from './GestionFournisseurs';
import { ClientsContent } from './GestionClients';
import { TableFooter } from './TableFooter';
import { GestionPneus } from './GestionPneus';
import { GestionDocuments } from './GestionDocuments';
import { GestionMaintenance } from './GestionMaintenance';
import { GestionCoupons } from './GestionCoupons';
import { GestionMissions } from './GestionMissions';
import { GestionFactures } from './GestionFactures';
import { GestionLocations } from './GestionLocations';
import { AnimatePresence, motion } from 'framer-motion';
import { ModalHeader } from '@/components/ui/modal-header';
function FloatingLabelInput({
  label,
  value,
  onChange,
  type = 'text',
  required = false,
  className = '',
  disabled = false








}: {label: string;value: string | number;onChange: (v: string) => void;type?: string;required?: boolean;className?: string;disabled?: boolean;}) {
  return (
    <div className={`relative ${className}`}>
      <label className="absolute -top-2.5 left-3 bg-white px-1 text-[11px] text-slate-500 font-medium z-10">
        {label}
        {required && <span className="text-rose-500 ml-0.5">*</span>}
      </label>
      <input
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        disabled={disabled}
        className={`w-full px-4 py-3 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-sky-500 focus:border-transparent text-slate-700 bg-white ${disabled ? 'bg-slate-50 text-slate-400 cursor-not-allowed' : ''}`}
        required={required} />
      
    </div>);

}
function FuelPriceSettingsModal({
  isOpen,
  onClose,
  currentPrice,
  onSave





}: {isOpen: boolean;onClose: () => void;currentPrice: number;onSave: (price: number) => void;}) {
  const [price, setPrice] = useState(currentPrice.toString());
  useEffect(() => {
    if (isOpen) {
      setPrice(currentPrice.toString());
    }
  }, [isOpen, currentPrice]);
  if (!isOpen) return null;
  return (
    <AnimatePresence>
      <motion.div
        initial={{
          opacity: 0
        }}
        animate={{
          opacity: 1
        }}
        exit={{
          opacity: 0
        }}
        className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4"
        onClick={onClose}>
        
        <motion.div
          initial={{
            scale: 0.95,
            opacity: 0,
            y: 20
          }}
          animate={{
            scale: 1,
            opacity: 1,
            y: 0
          }}
          exit={{
            scale: 0.95,
            opacity: 0,
            y: 20
          }}
          onClick={(e) => e.stopPropagation()}
          className="bg-white rounded-xl shadow-2xl w-full max-w-md overflow-hidden flex flex-col">
          
          <ModalHeader
            title="Configuration"
            icon={<Settings className="w-5 h-5 text-primary-foreground shrink-0" />}
            onClose={onClose}
          />

          <div className="p-6">
            <FloatingLabelInput
              label="Prix carburant par litre (TND)"
              type="number"
              value={price}
              onChange={setPrice}
              required />
            
          </div>

          <div className="px-6 py-4 border-t border-slate-200 bg-slate-50 flex justify-end gap-3">
            <button
              onClick={onClose}
              className="px-4 py-2 text-slate-600 hover:bg-slate-200 rounded-lg text-sm font-medium transition-colors">
              
              Annuler
            </button>
            <button
              onClick={() => {
                const parsed = parseFloat(price);
                if (!isNaN(parsed) && parsed > 0) {
                  onSave(parsed);
                  onClose();
                }
              }}
              className="px-6 py-2 bg-[#0ea5e9] hover:bg-sky-600 text-white rounded-lg text-sm font-bold transition-colors shadow-sm">
              
              Enregistrer
            </button>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>);

}
export function ParcContent({
  initialMenu = null,
}: {
  /** Open directly on a sub-module (e.g. 'maintenance', 'documents') */
  initialMenu?: string | null;
} = {}) {
  const [selectedMenu, setSelectedMenu] = useState(initialMenu ?? 'vehicles');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [dateDebut, setDateDebut] = useState('');
  const [dateFin, setDateFin] = useState('');
  const [fuelPricePerLiter, setFuelPricePerLiter] = useState(2.525);
  const [isSettingsModalOpen, setIsSettingsModalOpen] = useState(false);
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [expandedGroups, setExpandedGroups] = useState<Set<string>>(
    new Set(['exploitation', 'suivi', 'stocks', 'statistique'])
  );
  const filterManager = useFilterManager(
    `parc_filters_${selectedMenu || 'default'}`
  );
  useEffect(() => {
    if (selectedMenu) {
      const defaultFilter = filterManager.getDefaultFilter();
      if (defaultFilter) {
        setSearchTerm(defaultFilter.vehicles[0] || '');
        setDateDebut(defaultFilter.dateDebut);
        setDateFin(defaultFilter.dateFin);
      }
    }
  }, [selectedMenu]);
  const handleSaveFilter = () => {
    filterManager.saveFilter({
      vehicles: searchTerm ? [searchTerm] : [],
      dateDebut,
      dateFin
    });
  };
  const handleApplyFilter = (filter: any) => {
    setSearchTerm(filter.vehicles[0] || '');
    setDateDebut(filter.dateDebut);
    setDateFin(filter.dateFin);
  };
  const toggleGroup = (groupId: string) => {
    setExpandedGroups((prev) => {
      const newSet = new Set(prev);
      if (newSet.has(groupId)) {
        newSet.delete(groupId);
      } else {
        newSet.add(groupId);
      }
      return newSet;
    });
  };
  const parcMenuGroups = [
  {
    id: 'exploitation',
    label: 'Exploitation du parc',
    items: [
    {
      id: 'clients',
      icon: CreditCard,
      label: 'Clients'
    },
    {
      id: 'drivers',
      icon: Users,
      label: 'Chauffeurs'
    },
    {
      id: 'vehicles',
      icon: Car,
      label: 'Véhicules'
    },
    {
      id: 'rental',
      icon: MapPin,
      label: 'Emprunt et location'
    }]

  },
  {
    id: 'suivi',
    label: 'Suivi opérationnel',
    items: [
    {
      id: 'maintenance',
      icon: Wrench,
      label: 'Maintenance'
    },
    {
      id: 'tires',
      icon: Gauge,
      label: 'Pneus'
    },
    {
      id: 'incidents',
      icon: AlertCircle,
      label: 'Sinistres'
    },
    {
      id: 'missions',
      icon: Calendar,
      label: 'Visites et missions'
    },
    {
      id: 'coupons',
      icon: Ticket,
      label: 'Coupons'
    },
    {
      id: 'documents',
      icon: FileText,
      label: 'Documents'
    }]

  },
  {
    id: 'stocks',
    label: 'Stocks et achats',
    items: [
    {
      id: 'suppliers',
      icon: ShoppingCart,
      label: 'Fournisseurs'
    },
    {
      id: 'inventory',
      icon: Server,
      label: 'Articles et stock'
    },
    {
      id: 'invoices',
      icon: Package,
      label: 'Pièces commerciales'
    }]

  },
  {
    id: 'statistique',
    label: 'Statistiques',
    items: [
    {
      id: 'expenses',
      icon: Receipt,
      label: 'Dépenses générales'
    }]

  }];
  const renderMenuContent = (menuId: string) => {
    switch (menuId) {
      case 'drivers':
        return <DriversContent />;
      case 'vehicles':
        return <VehiclesContent />;
      case 'maintenance':
        return <GestionMaintenance />;
      case 'documents':
        return <GestionDocuments />;
      case 'expenses':
        return <GeneralExpensesContent />;
      case 'incidents':
        return <GestionSinistresContent />;
      case 'inventory':
        return <GestionArticlesStock />;
      case 'suppliers':
        return <SuppliersContent />;
      case 'clients':
        return <ClientsContent />;
      case 'tires':
        return <GestionPneus />;
      case 'coupons':
        return <GestionCoupons />;
      case 'missions':
        return <GestionMissions fuelPricePerLiter={fuelPricePerLiter} />;
      case 'invoices':
        return <GestionFactures />;
      case 'rental':
        return <GestionLocations />;
      default:
        return (
          <PlaceholderContent
            icon={
            parcMenuGroups.
            find((group) => group.items.find((item) => item.id === menuId))?.
            items.find((item) => item.id === menuId)?.icon || Car
            }
            title={
            parcMenuGroups.
            find((group) => group.items.find((item) => item.id === menuId))?.
            items.find((item) => item.id === menuId)?.label || ''
            }
            description="Contenu à venir" />);


    }
  };
  const currentItem = parcMenuGroups.flatMap(group => group.items).find(item => item.id === selectedMenu);
  const menu = (
    <nav aria-label="Rubriques du parc" className="flex min-h-0 flex-1 flex-col text-text [&_button:focus-visible]:outline [&_button:focus-visible]:outline-2 [&_button:focus-visible]:-outline-offset-2 [&_button:focus-visible]:outline-primary">
      <div className="flex-1 overflow-y-auto px-2 pb-2">
        {parcMenuGroups.map(group => {
          const expanded = expandedGroups.has(group.id);
          return (
            <div key={group.id} className="pt-1">
              <button type="button" aria-expanded={expanded} onClick={() => toggleGroup(group.id)}
                className="flex min-h-11 w-full items-center justify-between rounded-control px-2.5 text-overline uppercase text-text-muted hover:bg-primary-50 hover:text-primary lg:min-h-8">
                {group.label}
                <ChevronDown aria-hidden size={15} className={expanded ? '' : '-rotate-90'} />
              </button>
              {expanded && group.items.map(({ id, label, icon: Icon }) => {
                const active = selectedMenu === id;
                return (
                  <button key={id} type="button" aria-current={active ? 'page' : undefined}
                    onClick={() => {
                      setSelectedMenu(id);
                      setMobileMenuOpen(false);
                    }}
                    className={`flex min-h-11 w-full items-center gap-3 rounded-control px-3 text-start text-small transition-colors lg:min-h-9 ${
                      active ? 'bg-primary-50 font-semibold text-primary' : 'hover:bg-primary-50 hover:text-primary'
                    }`}>
                    <Icon size={17} aria-hidden className="shrink-0" />
                    {label}
                    {active && <span className="ms-auto size-1.5 shrink-0 rounded-full bg-primary" />}
                  </button>
                );
              })}
            </div>
          );
        })}
      </div>
      <div className="border-t border-neutral-200 p-2">
        <button type="button" onClick={() => {
          setMobileMenuOpen(false);
          setIsSettingsModalOpen(true);
        }} className="flex min-h-11 w-full items-center gap-3 rounded-control px-3 text-small font-medium hover:bg-primary-50 hover:text-primary">
          <Settings size={17} aria-hidden />Paramètres
        </button>
      </div>
    </nav>
  );

  return (
    <div className="flex h-full min-w-0 bg-surface-page font-sans">
      <aside className="hidden shrink-0 flex-col border-e border-neutral-200 bg-white lg:flex">
        <div className="flex h-12 shrink-0 items-center justify-between border-b border-neutral-200 px-1">
          {isSidebarOpen && <h2 className="ps-4 text-body font-semibold text-text">Mon parc</h2>}
          <button type="button" aria-expanded={isSidebarOpen}
            title={isSidebarOpen ? 'Masquer le menu du parc' : 'Afficher le menu du parc'}
            aria-label={isSidebarOpen ? 'Masquer le menu du parc' : 'Afficher le menu du parc'}
            onClick={() => setIsSidebarOpen(open => !open)}
            className="flex size-10 items-center justify-center rounded-control text-text-muted hover:bg-primary-50 hover:text-primary focus-visible:outline-primary">
            {isSidebarOpen ? <PanelLeftClose size={18} /> : <PanelLeftOpen size={18} />}
          </button>
        </div>
        {isSidebarOpen && <div className="flex min-h-0 w-[242px] flex-1 flex-col">{menu}</div>}
      </aside>
      <div className="flex min-w-0 flex-1 flex-col">
        <Sheet open={mobileMenuOpen} onOpenChange={setMobileMenuOpen}>
          <SheetTrigger asChild>
            <button type="button" aria-label="Afficher le menu du parc"
              className="flex h-11 shrink-0 items-center gap-2 border-b border-neutral-200 bg-white px-4 text-small font-medium text-primary focus-visible:outline-primary lg:hidden">
              <PanelLeftOpen size={18} aria-hidden />Mon parc
              <span className="ms-auto truncate text-text">{currentItem?.label}</span>
              <ChevronDown size={16} aria-hidden />
            </button>
          </SheetTrigger>
          <SheetContent side="left" aria-describedby={undefined}
            className="w-[min(300px,90vw)] bg-white [&>button]:right-1 [&>button]:top-1 [&>button]:p-3.5 [&>button]:text-text [&>button]:hover:bg-primary-50">
            <SheetTitle className="border-b border-neutral-200 px-5 py-4 text-body text-text">Mon parc</SheetTitle>
            {menu}
          </SheetContent>
        </Sheet>
        <div className="min-h-0 flex-1 overflow-auto">{renderMenuContent(selectedMenu)}</div>
      </div>

      <FuelPriceSettingsModal
        isOpen={isSettingsModalOpen}
        onClose={() => setIsSettingsModalOpen(false)}
        currentPrice={fuelPricePerLiter}
        onSave={setFuelPricePerLiter} />
      
    </div>);

}
// Drivers Management Content
function DriversContent() {
  const [showModal, setShowModal] = useState(false);
  const [editingChauffeur, setEditingChauffeur] =
  useState<ChauffeurData | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(5);
  const [drivers, setDrivers] = useState<ChauffeurData[]>([
  {
    id: '1',
    nom: 'Dupont',
    prenom: 'Jean',
    etat: 'Actif',
    departement: 'Transport',
    codePersonnel: 'CP-001',
    email: 'jean.dupont@email.com',
    mobile: '06 12 34 56 78',
    numeroCIN: '12345678',
    numeroPermis: 'B123456',
    vehiculeUtil: 'Fleet-001',
    numeroCarteFermeture: '',
    numeroCarteOuverture: '',
    dateNaissance: '1980-05-15',
    lieuNaissance: 'Paris',
    adresse: '123 Rue de la Paix'
  },
  {
    id: '2',
    nom: 'Martin',
    prenom: 'Marie',
    etat: 'Actif',
    departement: 'Logistique',
    codePersonnel: 'CP-002',
    email: 'marie.martin@email.com',
    mobile: '06 23 45 67 89',
    numeroCIN: '87654321',
    numeroPermis: 'B234567',
    vehiculeUtil: 'Fleet-002',
    numeroCarteFermeture: '',
    numeroCarteOuverture: '',
    dateNaissance: '1985-08-22',
    lieuNaissance: 'Lyon',
    adresse: '45 Avenue Jean Jaurès'
  },
  {
    id: '3',
    nom: 'Durand',
    prenom: 'Pierre',
    etat: 'Inactif',
    departement: 'Commercial',
    codePersonnel: 'CP-003',
    email: 'pierre.durand@email.com',
    mobile: '06 34 56 70 90',
    numeroCIN: '11223344',
    numeroPermis: 'B345678',
    vehiculeUtil: 'Aucun',
    numeroCarteFermeture: '',
    numeroCarteOuverture: '',
    dateNaissance: '1990-11-10',
    lieuNaissance: 'Marseille',
    adresse: '78 Boulevard des Anglais'
  },
  {
    id: '4',
    nom: 'Bernard',
    prenom: 'Sophie',
    etat: 'Actif',
    departement: 'Transport',
    codePersonnel: 'CP-004',
    email: 'sophie.bernard@email.com',
    mobile: '06 45 67 89 01',
    numeroCIN: '44332211',
    numeroPermis: 'B456789',
    vehiculeUtil: 'Fleet-003',
    numeroCarteFermeture: '',
    numeroCarteOuverture: '',
    dateNaissance: '1988-03-05',
    lieuNaissance: 'Bordeaux',
    adresse: '12 Place de la Bourse'
  }]
  );
  const departments = [
  'Transport',
  'Logistique',
  'Commercial',
  'Direction',
  'Technique'];

  const filteredDrivers = drivers.filter((driver) => {
    if (!searchTerm) return true;
    const term = searchTerm.toLowerCase();
    return (
      driver.nom.toLowerCase().includes(term) ||
      driver.prenom.toLowerCase().includes(term) ||
      driver.email.toLowerCase().includes(term) ||
      driver.departement.toLowerCase().includes(term) ||
      driver.codePersonnel.toLowerCase().includes(term) ||
      driver.numeroCIN.toLowerCase().includes(term) ||
      driver.numeroPermis.toLowerCase().includes(term));

  });
  const totalItems = filteredDrivers.length;
  const totalPages = Math.ceil(totalItems / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const paginatedDrivers = filteredDrivers.slice(
    startIndex,
    startIndex + itemsPerPage
  );
  const handleSaveChauffeur = (data: ChauffeurData) => {
    if (editingChauffeur) {
      setDrivers(drivers.map((d) => d.id === data.id ? data : d));
    } else {
      setDrivers([
      ...drivers,
      {
        ...data,
        id: Date.now().toString()
      }]
      );
    }
    setShowModal(false);
    setEditingChauffeur(null);
  };
  const handleDeleteChauffeur = (id: string) => {
    if (confirm('Êtes-vous sûr de vouloir supprimer ce chauffeur ?')) {
      setDrivers(drivers.filter((d) => d.id !== id));
    }
  };
  return (
    <div className="h-full overflow-y-auto p-4">
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-slate-800">
              Gestion des Chauffeurs
            </h1>
            <p className="text-sm text-slate-500 mt-1">
              Gérez vos chauffeurs et leurs informations
            </p>
          </div>
          <button
            onClick={() => {
              setEditingChauffeur(null);
              setShowModal(true);
            }}
            className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-sm font-medium transition-colors">
            
            <Plus className="w-4 h-4" />
            Ajouter un chauffeur
          </button>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-white rounded-xl p-5 shadow-sm border border-slate-200">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-slate-500">
                  Total Chauffeurs
                </p>
                <p className="text-3xl font-bold text-slate-800 mt-2">
                  {drivers.length}
                </p>
              </div>
              <Users className="w-10 h-10 text-blue-600" />
            </div>
          </div>
          <div className="bg-white rounded-xl p-5 shadow-sm border border-slate-200">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-slate-500">Actifs</p>
                <p className="text-3xl font-bold text-emerald-600 mt-2">
                  {drivers.filter((d) => d.etat === 'Actif').length}
                </p>
              </div>
              <CheckCircle className="w-10 h-10 text-emerald-600" />
            </div>
          </div>
          <div className="bg-white rounded-xl p-5 shadow-sm border border-slate-200">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-slate-500">Inactifs</p>
                <p className="text-3xl font-bold text-slate-600 mt-2">
                  {drivers.filter((d) => d.etat === 'Inactif').length}
                </p>
              </div>
              <XCircle className="w-10 h-10 text-slate-400" />
            </div>
          </div>
        </div>
        <div className="bg-white rounded-xl shadow-sm border border-slate-200">
          <div className="p-4 border-b border-slate-200 flex items-center justify-between">
            <div className="relative flex-1 max-w-md">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => {
                  setSearchTerm(e.target.value);
                  setCurrentPage(1);
                }}
                placeholder="Rechercher un chauffeur..."
                className="w-full pl-10 pr-4 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
              
            </div>
            <button className="flex items-center gap-2 px-3 py-2 text-slate-600 hover:bg-slate-50 border border-slate-200 rounded-lg text-sm">
              <Filter className="w-4 h-4" />
              Filtrer
            </button>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full whitespace-nowrap">
              <thead className="bg-slate-50 border-b border-slate-200">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-slate-600 uppercase">
                    Nom
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-slate-600 uppercase">
                    Prénom
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-slate-600 uppercase">
                    Etat
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-slate-600 uppercase">
                    Département
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-slate-600 uppercase">
                    Code Personnel
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-slate-600 uppercase">
                    E-mail
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-slate-600 uppercase">
                    N° de mobile
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-slate-600 uppercase">
                    N° de CIN
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-slate-600 uppercase">
                    <div className="flex items-center gap-1">
                      N° de permis
                      <ArrowUp className="w-3 h-3 text-slate-400" />
                    </div>
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-slate-600 uppercase">
                    Véhicule util
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-slate-600 uppercase sticky right-0 bg-slate-50 shadow-[-4px_0_6px_-1px_rgba(0,0,0,0.05)]">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {paginatedDrivers.map((driver) =>
                <tr key={driver.id} className="hover:bg-slate-50">
                    <td className="px-6 py-4 text-sm font-medium text-slate-800">
                      {driver.nom}
                    </td>
                    <td className="px-6 py-4 text-sm text-slate-600">
                      {driver.prenom}
                    </td>
                    <td className="px-6 py-4">
                      <span
                      className={`inline-flex px-2 py-1 rounded-full text-xs font-medium ${driver.etat === 'Actif' ? 'bg-emerald-100 text-emerald-700' : 'bg-rose-100 text-rose-700'}`}>
                      
                        {driver.etat}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-sm text-slate-600">
                      {driver.departement}
                    </td>
                    <td className="px-6 py-4 text-sm text-slate-600">
                      {driver.codePersonnel}
                    </td>
                    <td className="px-6 py-4 text-sm text-slate-600">
                      {driver.email}
                    </td>
                    <td className="px-6 py-4 text-sm text-slate-600">
                      {driver.mobile}
                    </td>
                    <td className="px-6 py-4 text-sm text-slate-600 font-mono">
                      {driver.numeroCIN}
                    </td>
                    <td className="px-6 py-4 text-sm text-slate-600 font-mono">
                      {driver.numeroPermis}
                    </td>
                    <td className="px-6 py-4 text-sm text-slate-600">
                      {driver.vehiculeUtil}
                    </td>
                    <td className="px-6 py-4 sticky right-0 bg-white group-hover:bg-slate-50 shadow-[-4px_0_6px_-1px_rgba(0,0,0,0.05)]">
                      <div className="flex items-center gap-2">
                        <button
                        onClick={() => {
                          setEditingChauffeur(driver);
                          setShowModal(true);
                        }}
                        className="p-1 hover:bg-blue-50 rounded text-blue-600 transition-colors"
                        title="Modifier">
                        
                          <Edit className="w-4 h-4" />
                        </button>
                        <button
                        onClick={() =>
                        driver.id && handleDeleteChauffeur(driver.id)
                        }
                        className="p-1 hover:bg-rose-50 rounded text-rose-600 transition-colors"
                        title="Supprimer">
                        
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
          <TableFooter
            currentPage={currentPage}
            totalItems={totalItems}
            itemsPerPage={itemsPerPage}
            onPageChange={setCurrentPage}
            onItemsPerPageChange={setItemsPerPage}
            onExportPdf={() => console.log('Export PDF Drivers')}
            onExportExcel={() => console.log('Export Excel Drivers')} />
          
        </div>
      </div>
      <AddEditChauffeurModal
        isOpen={showModal}
        onClose={() => {
          setShowModal(false);
          setEditingChauffeur(null);
        }}
        onSave={handleSaveChauffeur}
        chauffeur={editingChauffeur}
        departments={departments} />
      
    </div>);

}
// Vehicles Management Content
const SEED_FLEET_VEHICLES: FleetVehicle[] = [
  {
    id: 'v-1000',
    matricule: 'TN-SEED-CAR-1000',
    departmentId: 'dept-tunav',
    departmentName: 'TUNAV',
    driverId: 'drv-2',
    driverName: 'Driver0002 Tunisia0002',
    speciality: 'Livraison',
    brand: 'BRAND-SEED-001',
    model: 'MODEL-SEED-001',
    year: 2021,
    commissioningDate: '2022-02-17',
    retirementDate: '',
    chassisNumber: 'CHS-TN-001000',
    fuelType: 'Diesel',
    seats: 2,
    fiscalPower: 8,
    realPower: 130,
    displacement: 2300,
    tankCapacity: 120,
    fuelEstimate: 8.4,
    iconType: 'camion',
    mileage: 45230,
    status: 'active',
  },
  {
    id: 'v-1001',
    matricule: '8125 TU 226',
    departmentId: 'dept-latrace',
    departmentName: 'LATRACE',
    driverId: 'drv-1',
    driverName: 'Jean Dupont',
    speciality: 'Transport',
    brand: 'Renault',
    model: 'Master',
    year: 2022,
    commissioningDate: '2022-06-01',
    retirementDate: '',
    chassisNumber: 'CHS-TN-001001',
    fuelType: 'Diesel',
    seats: 3,
    fiscalPower: 9,
    realPower: 150,
    displacement: 2300,
    tankCapacity: 100,
    fuelEstimate: 9.1,
    iconType: 'voiture',
    mileage: 67890,
    status: 'maintenance',
  },
  {
    id: 'v-1002',
    matricule: 'AB-123-CD',
    departmentId: 'dept-demo',
    departmentName: 'DEmo2025',
    driverId: 'drv-3',
    driverName: 'Marie Martin',
    speciality: 'Frigo',
    brand: 'Peugeot',
    model: 'Partner',
    year: 2023,
    commissioningDate: '2023-01-10',
    retirementDate: '',
    chassisNumber: 'CHS-TN-001002',
    fuelType: 'Essence',
    seats: 5,
    fiscalPower: 6,
    realPower: 110,
    displacement: 1600,
    tankCapacity: 60,
    fuelEstimate: 7.2,
    iconType: 'fourgon',
    mileage: 12450,
    status: 'active',
  },
  {
    id: 'v-1003',
    matricule: 'MN-012-OP',
    departmentId: 'dept-test',
    departmentName: 'test',
    driverId: '',
    driverName: '',
    speciality: '',
    brand: 'Mercedes',
    model: 'Sprinter',
    year: 2020,
    commissioningDate: '2020-09-15',
    retirementDate: '',
    chassisNumber: 'CHS-TN-001003',
    fuelType: 'Diesel',
    seats: 3,
    fiscalPower: 10,
    realPower: 170,
    displacement: 2200,
    tankCapacity: 90,
    fuelEstimate: 10.5,
    iconType: 'bus',
    mileage: 98340,
    status: 'inactive',
  },
];

const PARC_DEPARTMENTS = [
  { id: 'dept-demo', name: 'DEmo2025' },
  { id: 'dept-latrace', name: 'LATRACE' },
  { id: 'dept-test', name: 'test' },
  { id: 'dept-tunav', name: 'TUNAV' },
];

const PARC_DRIVERS = [
  { id: 'drv-1', name: 'Jean Dupont' },
  { id: 'drv-2', name: 'Driver0002 Tunisia0002' },
  { id: 'drv-3', name: 'Marie Martin' },
  { id: 'drv-4', name: 'Sophie Bernard' },
];

const PARC_SPECIALITIES = ['Livraison', 'Transport', 'Frigo', 'Benne'];

function VehiclesContent() {
  const [searchTerm, setSearchTerm] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(5);
  const [vehicles, setVehicles] = useState<FleetVehicle[]>(SEED_FLEET_VEHICLES);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<FleetVehicle | null>(null);

  const filteredVehicles = vehicles.filter((vehicle) => {
    if (!searchTerm) return true;
    const term = searchTerm.toLowerCase();
    return (
      vehicle.id.toLowerCase().includes(term) ||
      vehicle.matricule.toLowerCase().includes(term) ||
      vehicle.brand.toLowerCase().includes(term) ||
      vehicle.model.toLowerCase().includes(term) ||
      vehicle.driverName.toLowerCase().includes(term) ||
      vehicle.departmentName.toLowerCase().includes(term)
    );
  });
  const totalItems = filteredVehicles.length;
  const startIndex = (currentPage - 1) * itemsPerPage;
  const paginatedVehicles = filteredVehicles.slice(
    startIndex,
    startIndex + itemsPerPage
  );

  const handleSave = (data: FleetVehicle) => {
    // The tracking module (table + map) shows the icon chosen here
    if (data.matricule && data.iconType) setVehicleIconOverride(data.matricule, data.iconType);
    if (editing) {
      setVehicles((prev) =>
        prev.map((v) => (v.id === editing.id ? { ...data, id: editing.id } : v))
      );
    } else {
      const id = `v-${Date.now()}`;
      setVehicles((prev) => [...prev, { ...data, id }]);
    }
    setModalOpen(false);
    setEditing(null);
  };

  const handleDelete = (id: string) => {
    setVehicles((prev) => prev.filter((v) => v.id !== id));
  };

  return (
    <div className="h-full overflow-y-auto p-3 sm:p-5">
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <h2 className="text-h3 font-semibold text-text">Véhicules</h2>
            <span className="rounded-control bg-primary-100 px-2 py-0.5 text-small font-semibold tabular-nums text-primary-active">
              {totalItems}
            </span>
          </div>
          <button
            type="button"
            onClick={() => {
              setEditing(null);
              setModalOpen(true);
            }}
            className="flex min-h-11 items-center gap-2 rounded-control bg-primary px-3 text-small font-medium text-white hover:bg-primary-hover sm:min-h-10"
          >
            <Plus className="w-4 h-4" />
            Ajouter un véhicule
          </button>
        </div>
        <div className="rounded-card border border-neutral-200 bg-white shadow-card">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-neutral-200 p-3">
            <div className="relative min-w-0 basis-full sm:max-w-md sm:flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => {
                  setSearchTerm(e.target.value);
                  setCurrentPage(1);
                }}
                aria-label="Rechercher un véhicule"
                placeholder="Rechercher un véhicule…"
                className="h-11 w-full rounded-control border border-border-strong pl-10 pr-4 text-small focus:outline-primary sm:h-10"
              />
            </div>
            <div className="flex gap-2">
              <button
                type="button"
                className="flex min-h-11 items-center gap-2 rounded-control border border-neutral-200 px-3 text-small text-text hover:bg-primary-50 sm:min-h-10"
              >
                <Filter className="w-4 h-4" />
                Filtrer
              </button>
              <button
                type="button"
                className="flex min-h-11 items-center gap-2 rounded-control border border-neutral-200 px-3 text-small text-text hover:bg-primary-50 sm:min-h-10"
              >
                <Download className="w-4 h-4" />
                Exporter
              </button>
            </div>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full whitespace-nowrap [&_td]:px-3 [&_td]:py-3 [&_td]:text-small [&_th]:px-3 [&_th]:text-[11px]">
              <thead className="bg-slate-50 border-b border-slate-200">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-slate-600 uppercase">
                    Matricule
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-slate-600 uppercase">
                    Icône
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-slate-600 uppercase">
                    Marque/Modèle
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-slate-600 uppercase">
                    Année
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-slate-600 uppercase">
                    Département
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-slate-600 uppercase">
                    Chauffeur
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-slate-600 uppercase">
                    Statut
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-slate-600 uppercase">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {paginatedVehicles.map((vehicle) => {
                  const icon = getVehicleIconOption(vehicle.iconType);
                  return (
                    <tr key={vehicle.id} className="hover:bg-slate-50">
                      <td className="px-6 py-4 text-sm font-medium text-primary tabular-nums">
                        {vehicle.matricule}
                      </td>
                      <td className="px-6 py-4">
                        <span
                          className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-gradient-to-b from-slate-50 to-slate-100 overflow-hidden shadow-sm"
                          title={icon.label}
                          dangerouslySetInnerHTML={{
                            __html: vehicleIcon3dMarkup(vehicle.iconType, 32),
                          }}
                        />
                      </td>
                      <td className="px-6 py-4">
                        <div>
                          <p className="text-sm font-medium text-slate-800">
                            {vehicle.brand || '—'}
                          </p>
                          <p className="text-xs text-slate-500">
                            {vehicle.model || '—'}
                          </p>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-sm text-slate-600">
                        {vehicle.year || '—'}
                      </td>
                      <td className="px-6 py-4 text-sm text-slate-600">
                        {vehicle.departmentName || '—'}
                      </td>
                      <td className="px-6 py-4 text-sm text-slate-600">
                        {vehicle.driverName || '—'}
                      </td>
                      <td className="px-6 py-4">
                        <span
                          className={`inline-flex px-2 py-1 rounded-full text-xs font-medium ${
                            vehicle.status === 'active'
                              ? 'bg-emerald-100 text-emerald-700'
                              : vehicle.status === 'maintenance'
                                ? 'bg-amber-100 text-amber-700'
                                : 'bg-slate-100 text-slate-600'
                          }`}
                        >
                          {vehicle.status === 'active'
                            ? 'Actif'
                            : vehicle.status === 'maintenance'
                              ? 'Maintenance'
                              : 'Inactif'}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => {
                              setEditing(vehicle);
                              setModalOpen(true);
                            }}
                            aria-label={`Modifier ${vehicle.matricule}`}
                            className="rounded-control p-3.5 text-primary hover:bg-primary-50 lg:p-2"
                          >
                            <Edit className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDelete(vehicle.id)}
                            aria-label={`Supprimer ${vehicle.matricule}`}
                            className="rounded-control p-3.5 text-danger hover:bg-danger-50 lg:p-2"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
            {totalItems === 0 && <p role="status" className="p-5 text-small text-text-muted">Aucun véhicule trouvé.</p>}
          </div>
          <TableFooter
            className="flex-wrap gap-2 px-3 [&>div]:flex-wrap [&>div]:gap-2"
            currentPage={currentPage}
            totalItems={totalItems}
            itemsPerPage={itemsPerPage}
            onPageChange={setCurrentPage}
            onItemsPerPageChange={setItemsPerPage}
            onExportPdf={() => console.log('Export PDF Vehicles')}
            onExportExcel={() => console.log('Export Excel Vehicles')}
          />
        </div>
      </div>
      <AddEditVehicleModal
        isOpen={modalOpen}
        onClose={() => {
          setModalOpen(false);
          setEditing(null);
        }}
        onSave={handleSave}
        vehicle={editing}
        departments={PARC_DEPARTMENTS}
        drivers={PARC_DRIVERS}
        specialities={PARC_SPECIALITIES}
      />
    </div>
  );
}
// Maintenance Content
function MaintenanceContent() {
  const [searchTerm, setSearchTerm] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(5);
  const maintenances = [
  {
    id: 1,
    vehicle: 'Fleet-002',
    type: 'Révision complète',
    date: '2024-01-15',
    status: 'en_cours',
    cost: 450
  },
  {
    id: 2,
    vehicle: 'Fleet-001',
    type: 'Changement pneus',
    date: '2024-01-20',
    status: 'planifie',
    cost: 320
  },
  {
    id: 3,
    vehicle: 'Fleet-004',
    type: 'Vidange',
    date: '2024-01-10',
    status: 'termine',
    cost: 85
  },
  {
    id: 4,
    vehicle: 'Fleet-003',
    type: 'Contrôle technique',
    date: '2024-01-25',
    status: 'planifie',
    cost: 70
  }];

  const filteredMaintenances = maintenances.filter((maintenance) => {
    if (!searchTerm) return true;
    const term = searchTerm.toLowerCase();
    return (
      maintenance.vehicle.toLowerCase().includes(term) ||
      maintenance.type.toLowerCase().includes(term) ||
      maintenance.date.toLowerCase().includes(term));

  });
  const totalItems = filteredMaintenances.length;
  const totalPages = Math.ceil(totalItems / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const paginatedMaintenances = filteredMaintenances.slice(
    startIndex,
    startIndex + itemsPerPage
  );
  return (
    <div className="h-full overflow-y-auto p-4">
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-slate-800">
              Gestion de Maintenance
            </h1>
            <p className="text-sm text-slate-500 mt-1">
              Planifiez et suivez les maintenances
            </p>
          </div>
          <button className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-sm font-medium transition-colors">
            <Plus className="w-4 h-4" />
            Planifier maintenance
          </button>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-white rounded-xl p-5 shadow-sm border border-slate-200">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-slate-500">En cours</p>
                <p className="text-3xl font-bold text-amber-600 mt-2">
                  {maintenances.filter((m) => m.status === 'en_cours').length}
                </p>
              </div>
              <Wrench className="w-10 h-10 text-amber-600" />
            </div>
          </div>
          <div className="bg-white rounded-xl p-5 shadow-sm border border-slate-200">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-slate-500">Planifiées</p>
                <p className="text-3xl font-bold text-blue-600 mt-2">
                  {maintenances.filter((m) => m.status === 'planifie').length}
                </p>
              </div>
              <Clock className="w-10 h-10 text-blue-600" />
            </div>
          </div>
          <div className="bg-white rounded-xl p-5 shadow-sm border border-slate-200">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-slate-500">Coût total</p>
                <p className="text-3xl font-bold text-slate-800 mt-2">
                  {maintenances.reduce((sum, m) => sum + m.cost, 0)}€
                </p>
              </div>
              <Euro className="w-10 h-10 text-slate-600" />
            </div>
          </div>
        </div>
        <div className="bg-white rounded-xl shadow-sm border border-slate-200">
          <div className="p-4 border-b border-slate-200">
            <h3 className="text-lg font-semibold text-slate-800">
              Planning de maintenance
            </h3>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-slate-50 border-b border-slate-200">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-slate-600 uppercase">
                    Véhicule
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-slate-600 uppercase">
                    Type
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-slate-600 uppercase">
                    Date
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-slate-600 uppercase">
                    Coût
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-slate-600 uppercase">
                    Statut
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-slate-600 uppercase">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {paginatedMaintenances.map((maintenance) =>
                <tr key={maintenance.id} className="hover:bg-slate-50">
                    <td className="px-6 py-4 text-sm font-medium text-blue-600">
                      {maintenance.vehicle}
                    </td>
                    <td className="px-6 py-4 text-sm text-slate-800">
                      {maintenance.type}
                    </td>
                    <td className="px-6 py-4 text-sm text-slate-600">
                      {maintenance.date}
                    </td>
                    <td className="px-6 py-4 text-sm font-medium text-slate-800">
                      {maintenance.cost}€
                    </td>
                    <td className="px-6 py-4">
                      <span
                      className={`inline-flex px-2 py-1 rounded-full text-xs font-medium ${maintenance.status === 'termine' ? 'bg-emerald-100 text-emerald-700' : maintenance.status === 'en_cours' ? 'bg-amber-100 text-amber-700' : 'bg-blue-100 text-blue-700'}`}>
                      
                        {maintenance.status === 'termine' ?
                      'Terminé' :
                      maintenance.status === 'en_cours' ?
                      'En cours' :
                      'Planifié'}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        <button className="p-1 hover:bg-blue-50 rounded text-blue-600">
                          <Edit className="w-4 h-4" />
                        </button>
                        <button className="p-1 hover:bg-rose-50 rounded text-rose-600">
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
          <TableFooter
            currentPage={currentPage}
            totalItems={totalItems}
            itemsPerPage={itemsPerPage}
            onPageChange={setCurrentPage}
            onItemsPerPageChange={setItemsPerPage}
            onExportPdf={() => console.log('Export PDF Maintenance')}
            onExportExcel={() => console.log('Export Excel Maintenance')} />
          
        </div>
      </div>
    </div>);

}
// Placeholder content for sections not yet implemented
function PlaceholderContent({
  icon: Icon,
  title,
  description




}: {icon: any;title: string;description: string;}) {
  return (
    <div className="flex items-center justify-center h-full">
      <div className="text-center">
        <div className="inline-flex items-center justify-center w-24 h-24 bg-blue-100 rounded-2xl mb-6">
          <Icon className="w-12 h-12 text-blue-600" strokeWidth={1.5} />
        </div>
        <h1 className="text-2xl font-semibold text-slate-700 mb-2">{title}</h1>
        <p className="text-slate-500">{description}</p>
        <button className="mt-6 flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-sm font-medium transition-colors mx-auto">
          <Plus className="w-4 h-4" />
          Commencer
        </button>
      </div>
    </div>);

}
