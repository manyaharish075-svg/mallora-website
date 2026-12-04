import React, { useState, useMemo, useEffect, useRef } from 'react';
import {
  Search,
  Navigation,
  MapPin,
  ArrowRight,
  ArrowUpDown,
  Clock,
  Footprints,
  ShoppingBag,
  ZoomIn,
  ZoomOut,
  RotateCcw,
  Maximize2,
  Minimize2,
  Coffee,
  Sparkles,
  Layers,
  Store as StoreIcon,
  X,
} from 'lucide-react';
import {
  MALL_STORES,
  MAP_AMENITIES,
  GENERATED_IMAGES,
  Store,
  StoreSector,
  FloorNumber,
  MapAmenity,
  formatINR,
} from '../data/mallData';
import { MALL_PRODUCTS, Product } from '../data/productsData';
import { ProductVisual } from './ProductVisual';
import { StoreBrandLogo } from './BrandLogo';

interface MallMapViewProps {
  focusedStoreId?: string | null;
  focusedFloor?: FloorNumber | null;
  focusedProductId?: string | null;
  onClearFocusedProduct?: () => void;
  onSelectProduct: (product: Product) => void;
  onFilterStoreInFinder: (storeId: string) => void;
}

const FLOOR_META: Record<
  FloorNumber,
  { code: string; name: string; subtitle: string; countLabel: string }
> = {
  1: {
    code: 'F1',
    name: 'Grand Atrium',
    subtitle: 'Fashion Outlets, Ethnic Wear, Titan Watches & Tanishq Jewellery',
    countLabel: '14 Stores',
  },
  2: {
    code: 'F2',
    name: 'Tech & Lifestyle',
    subtitle: 'Croma, Smartphones, Footwear, Decathlon, Home Centre, Hamleys & Crossword',
    countLabel: '14 Stores',
  },
  3: {
    code: 'F3',
    name: 'SkyDeck & Cinema',
    subtitle: 'PVR Cinemas, Starbucks, Food Court, Nykaa, Sephora, Miniso & Smart Bazaar',
    countLabel: '14 Venues & Stores',
  },
};

const SECTORS: ('All' | StoreSector)[] = [
  'All',
  'Fashion Outlets',
  'Electronics & Mobile',
  'Footwear & Sports',
  'Beauty & Fragrance',
  'Watches & Jewellery',
  'Home & Kitchen',
  'Books, Toys & Gifts',
  'Supermarket',
  'Restaurants & Cafes',
  'Cinema & Entertainment',
];

const SECTOR_STYLE: Record<
  StoreSector,
  { roof: string; wallLeft: string; wallRight: string; stroke: string; badge: string; photo: string }
> = {
  'Fashion Outlets': {
    roof: '#EEF2FF',
    wallLeft: '#C7D2FE',
    wallRight: '#A5B4FC',
    stroke: '#4F46E5',
    badge: '#3730A3',
    photo: GENERATED_IMAGES.fashion,
  },
  'Electronics & Mobile': {
    roof: '#ECFEFF',
    wallLeft: '#A5F3FC',
    wallRight: '#67E8F9',
    stroke: '#0891B2',
    badge: '#0E7490',
    photo: GENERATED_IMAGES.smartphones,
  },
  'Footwear & Sports': {
    roof: '#ECFDF5',
    wallLeft: '#A7F3D0',
    wallRight: '#6EE7B7',
    stroke: '#059669',
    badge: '#047857',
    photo: GENERATED_IMAGES.sneakers,
  },
  'Beauty & Fragrance': {
    roof: '#FAF5FF',
    wallLeft: '#E9D5FF',
    wallRight: '#D8B4FE',
    stroke: '#9333EA',
    badge: '#7E22CE',
    photo: GENERATED_IMAGES.skincare,
  },
  'Watches & Jewellery': {
    roof: '#FFFBEB',
    wallLeft: '#FDE68A',
    wallRight: '#FCD34D',
    stroke: '#D97706',
    badge: '#B45309',
    photo: GENERATED_IMAGES.watch,
  },
  'Home & Kitchen': {
    roof: '#FFF7ED',
    wallLeft: '#FED7AA',
    wallRight: '#FDBA74',
    stroke: '#EA580C',
    badge: '#C2410C',
    photo: GENERATED_IMAGES.homeKitchen,
  },
  'Books, Toys & Gifts': {
    roof: '#F0F9FF',
    wallLeft: '#BAE6FD',
    wallRight: '#7DD3FC',
    stroke: '#0284C7',
    badge: '#0369A1',
    photo: GENERATED_IMAGES.lifestyleBooks,
  },
  Supermarket: {
    roof: '#F0FDF4',
    wallLeft: '#BBF7D0',
    wallRight: '#86EFAC',
    stroke: '#16A34A',
    badge: '#15803D',
    photo: GENERATED_IMAGES.homeKitchen,
  },
  'Restaurants & Cafes': {
    roof: '#FFF1F2',
    wallLeft: '#FECDD3',
    wallRight: '#FDA4AF',
    stroke: '#E11D48',
    badge: '#BE123C',
    photo: GENERATED_IMAGES.dining,
  },
  'Cinema & Entertainment': {
    roof: '#F5F3FF',
    wallLeft: '#DDD6FE',
    wallRight: '#C4B5FD',
    stroke: '#7C3AED',
    badge: '#6D28D9',
    photo: GENERATED_IMAGES.headphones,
  },
};

type Point = { x: number; y: number };
type TransferMode = 'auto' | 'elevator' | 'escalator' | 'stairs';

// 2.5D Architectural Isometric Projection from world 1100x660 space into 1280x760 canvas
const ISO_ORIGIN_X = 495;
const ISO_ORIGIN_Y = 72;
const ISO_SCALE_X = 0.65;
const ISO_SCALE_Y = 0.35;

function iso(wx: number, wy: number, z = 0): Point {
  return {
    x: ISO_ORIGIN_X + (wx - wy) * ISO_SCALE_X,
    y: ISO_ORIGIN_Y + (wx + wy) * ISO_SCALE_Y - z,
  };
}

function ptsAttr(pts: Point[]): string {
  return pts.map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ');
}

function getRoundedRectWorldPts(x: number, y: number, w: number, h: number, r = 9): Point[] {
  const c = Math.min(r, w / 4, h / 4);
  return [
    { x: x + c, y }, // 0: NW-top
    { x: x + w - c, y }, // 1: NE-top
    { x: x + w, y: y + c }, // 2: NE-right
    { x: x + w, y: y + h - c }, // 3: SE-right
    { x: x + w - c, y: y + h }, // 4: SE-bottom
    { x: x + c, y: y + h }, // 5: SW-bottom
    { x, y: y + h - c }, // 6: SW-left
    { x, y: y + c }, // 7: NW-left
  ];
}

// Orthogonal promenade routing around Central Atrium (top=198, bottom=458, left=282, right=818)
function getCorridorRingPoint(pt: Point): Point {
  if (pt.y <= 210) return { x: pt.x, y: 198 };
  if (pt.y >= 450) return { x: pt.x, y: 458 };
  if (pt.x <= 320) return { x: 282, y: pt.y };
  if (pt.x >= 780) return { x: 818, y: pt.y };
  return pt;
}

function buildCorridorPath(from: Point, to: Point): Point[] {
  const fRing = getCorridorRingPoint(from);
  const tRing = getCorridorRingPoint(to);

  if (Math.hypot(fRing.x - tRing.x, fRing.y - tRing.y) < 35) {
    return [from, to];
  }
  if (Math.abs(fRing.y - tRing.y) < 25 || Math.abs(fRing.x - tRing.x) < 25) {
    return [from, fRing, tRing, to];
  }
  const viaX = fRing.x + tRing.x <= 1100 ? 282 : 818;
  return [from, fRing, { x: viaX, y: fRing.y }, { x: viaX, y: tRing.y }, tRing, to];
}

function pathLengthMeters(points: Point[]): number {
  let px = 0;
  for (let i = 1; i < points.length; i++) {
    px += Math.hypot(points[i].x - points[i - 1].x, points[i].y - points[i - 1].y);
  }
  return Math.max(12, Math.round(px * 0.13));
}

function renderSectorSvgIcon(sector: StoreSector, cx: number, cy: number, color: string) {
  const x = cx - 8;
  const y = cy - 8;
  switch (sector) {
    case 'Fashion Outlets':
      return (
        <path
          d={`M${x + 4} ${y + 3}H${x + 12}L${x + 14} ${y + 13}H${x + 2}L${x + 4} ${y + 3}Z`}
          fill="none"
          stroke={color}
          strokeWidth="1.5"
        />
      );
    case 'Electronics & Mobile':
      return (
        <rect
          x={x + 4}
          y={y + 2}
          width="8"
          height="12"
          rx="1.5"
          fill="none"
          stroke={color}
          strokeWidth="1.5"
        />
      );
    case 'Footwear & Sports':
      return (
        <path
          d={`M${x + 2} ${y + 11}H${x + 14}L${x + 11} ${y + 5}H${x + 5}L${x + 2} ${y + 11}Z`}
          fill="none"
          stroke={color}
          strokeWidth="1.5"
        />
      );
    case 'Beauty & Fragrance':
    case 'Watches & Jewellery':
      return (
        <polygon
          points={`${x + 8},${y + 2} ${x + 14},${y + 7} ${x + 8},${y + 14} ${x + 2},${y + 7}`}
          fill="none"
          stroke={color}
          strokeWidth="1.5"
        />
      );
    case 'Restaurants & Cafes':
      return <circle cx={cx} cy={cy} r="5.5" fill="none" stroke={color} strokeWidth="1.5" />;
    case 'Cinema & Entertainment':
      return <polygon points={`${x + 4},${y + 3} ${x + 13},${y + 8} ${x + 4},${y + 13}`} fill={color} />;
    default:
      return (
        <rect
          x={x + 3}
          y={y + 3}
          width="10"
          height="10"
          rx="2"
          fill="none"
          stroke={color}
          strokeWidth="1.5"
        />
      );
  }
}

export const MallMapView: React.FC<MallMapViewProps> = ({
  focusedStoreId,
  focusedFloor,
  focusedProductId,
  onClearFocusedProduct,
  onSelectProduct,
  onFilterStoreInFinder,
}) => {
  const [activeFloor, setActiveFloor] = useState<FloorNumber>(focusedFloor || 1);
  const [selectedStoreId, setSelectedStoreId] = useState<string>(focusedStoreId || 'max-fashion');
  const [storeSearch, setStoreSearch] = useState('');
  const [sectorFilter, setSectorFilter] = useState<'All' | StoreSector>('All');
  const [hoveredStoreId, setHoveredStoreId] = useState<string | null>(null);

  const [zoom, setZoom] = useState<number>(1);
  const [pan, setPan] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [dragging, setDragging] = useState(false);
  const [dragOrigin, setDragOrigin] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [isFullscreen, setIsFullscreen] = useState(false);
  const mapCardRef = useRef<HTMLDivElement>(null);

  // Smart Routing States
  const [startLocationId, setStartLocationId] = useState<string>('main-entrance');
  const [destinationId, setDestinationId] = useState<string>(focusedStoreId || 'croma');
  const [transferMode, setTransferMode] = useState<TransferMode>('auto');

  // Live GPS & Navigation HUD States
  const [isLiveGpsActive, setIsLiveGpsActive] = useState(false);
  const [gpsStatus, setGpsStatus] = useState<'idle' | 'locating' | 'active' | 'denied' | 'error'>('idle');
  const [gpsMessage, setGpsMessage] = useState<string | null>(null);
  const [gpsCoords, setGpsCoords] = useState<{ lat: number; lng: number; accuracy: number } | null>(null);
  const [isNavigatingHUDActive, setIsNavigatingHUDActive] = useState(false);
  const [navStatus, setNavStatus] = useState<'navigating' | 'paused' | 'arrived'>('navigating');
  const watchIdRef = useRef<number | null>(null);

  const startLiveGps = () => {
    if (!navigator.geolocation) {
      setGpsStatus('error');
      setGpsMessage('Geolocation is not supported by your browser.');
      return;
    }
    setGpsStatus('locating');
    setGpsMessage('Acquiring satellite & indoor Wi-Fi/Bluetooth beacon fix...');

    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const { latitude, longitude, accuracy } = pos.coords;
        setGpsCoords({ lat: latitude, lng: longitude, accuracy });
        setGpsStatus('active');
        setIsLiveGpsActive(true);
        setGpsMessage(`Live GPS Fix acquired (Accuracy: ±${Math.round(accuracy)}m). Mapped to Grand Atrium.`);
        setStartLocationId('main-entrance');

        if (watchIdRef.current) navigator.geolocation.clearWatch(watchIdRef.current);
        watchIdRef.current = navigator.geolocation.watchPosition(
          (p) => {
            setGpsCoords({ lat: p.coords.latitude, lng: p.coords.longitude, accuracy: p.coords.accuracy });
          },
          () => {},
          { enableHighAccuracy: true, maximumAge: 5000, timeout: 10000 }
        );
      },
      () => {
        setGpsStatus('denied');
        setIsLiveGpsActive(true);
        setGpsMessage('GPS signal unavailable indoors / permission denied. Using mapped mall corridor positioning & Bluetooth beacon simulation.');
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  };

  const stopLiveGps = () => {
    if (watchIdRef.current !== null) {
      navigator.geolocation.clearWatch(watchIdRef.current);
      watchIdRef.current = null;
    }
    setIsLiveGpsActive(false);
    setGpsStatus('idle');
    setGpsMessage(null);
  };

  useEffect(() => {
    return () => {
      if (watchIdRef.current !== null) {
        navigator.geolocation.clearWatch(watchIdRef.current);
      }
    };
  }, []);

  useEffect(() => {
    if (focusedStoreId) {
      const store = MALL_STORES.find((s) => s.id === focusedStoreId);
      if (store) {
        setActiveFloor(store.floor);
        setSelectedStoreId(store.id);
        setDestinationId(store.id);
      } else {
        const amenity = MAP_AMENITIES.find((a) => a.id === focusedStoreId);
        if (amenity) {
          if (amenity.floor !== 'all') {
            setActiveFloor(amenity.floor);
          } else if (focusedFloor) {
            setActiveFloor(focusedFloor);
          }
          setDestinationId(amenity.id);
        }
      }
    } else if (focusedFloor) {
      setActiveFloor(focusedFloor);
    }
  }, [focusedStoreId, focusedFloor]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isFullscreen) {
        setIsFullscreen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isFullscreen]);

  const focusedProduct = useMemo(
    () => (focusedProductId ? MALL_PRODUCTS.find((p) => p.id === focusedProductId) ?? null : null),
    [focusedProductId]
  );

  const floorStores = useMemo(
    () => MALL_STORES.filter((s) => s.floor === activeFloor),
    [activeFloor]
  );

  const floorAmenities = useMemo(
    () => MAP_AMENITIES.filter((a) => a.floor === 'all' || a.floor === activeFloor),
    [activeFloor]
  );

  const filteredDirectory = useMemo(() => {
    const q = storeSearch.trim().toLowerCase();
    return MALL_STORES.filter((s) => {
      if (sectorFilter !== 'All' && s.sector !== sectorFilter) return false;
      if (!q) return true;
      return (
        s.name.toLowerCase().includes(q) ||
        s.sector.toLowerCase().includes(q) ||
        s.unit.toLowerCase().includes(q) ||
        s.categories.some((c) => c.toLowerCase().includes(q))
      );
    });
  }, [storeSearch, sectorFilter]);

  const matchingStoreIds = useMemo(
    () => new Set(filteredDirectory.map((s) => s.id)),
    [filteredDirectory]
  );

  const hasActiveFilter = sectorFilter !== 'All' || storeSearch.trim().length > 0;

  const selectedStore: Store =
    MALL_STORES.find((s) => s.id === selectedStoreId) ?? floorStores[0];

  const storeProducts = useMemo(
    () => MALL_PRODUCTS.filter((p) => p.storeId === selectedStore.id),
    [selectedStore.id]
  );

  // Smart Multi-Floor Routing Engine
  const routePlan = useMemo(() => {
    const destStore = MALL_STORES.find((s) => s.id === destinationId);
    const destAmenity = MAP_AMENITIES.find((a) => a.id === destinationId);
    if (!destStore && !destAmenity) return null;

    const destFloor: FloorNumber = destStore
      ? destStore.floor
      : destAmenity!.floor === 'all'
      ? activeFloor
      : destAmenity!.floor;
    const destPoint: Point = destStore ? destStore.entryPoint : destAmenity!.entryPoint;
    const destLabel = destStore ? `${destStore.name} (${destStore.unit})` : destAmenity!.label;

    let originFloor: FloorNumber = 1;
    let originPoint: Point = MAP_AMENITIES.find((a) => a.id === 'main-entrance')!.entryPoint;
    let originLabel = 'Main Boulevard Entrance (Floor 1)';

    const startAmenity = MAP_AMENITIES.find((a) => a.id === startLocationId);
    const startStore = MALL_STORES.find((s) => s.id === startLocationId);

    if (startAmenity) {
      originFloor = startAmenity.floor === 'all' ? activeFloor : startAmenity.floor;
      originPoint = startAmenity.entryPoint;
      originLabel = `${startAmenity.label} (Floor ${originFloor})`;
    } else if (startStore) {
      originFloor = startStore.floor;
      originPoint = startStore.entryPoint;
      originLabel = `${startStore.name} (Floor ${startStore.floor})`;
    }

    const prependMainThreshold = (pts: Point[], isOriginMain: boolean, isDestMain: boolean) => {
      const threshold = { x: 448, y: 604 };
      let out = [...pts];
      if (isOriginMain) out = [threshold, ...out];
      if (isDestMain) out = [...out, threshold];
      return out;
    };

    if (originFloor === destFloor) {
      const rawPoints = buildCorridorPath(originPoint, destPoint);
      const legPoints = prependMainThreshold(
        rawPoints,
        startLocationId === 'main-entrance',
        destinationId === 'main-entrance'
      );
      const meters = pathLengthMeters(legPoints);
      const mins = Math.max(1, Math.round(meters / 60));
      return {
        multiFloor: false,
        originFloor,
        destFloor,
        originLabel,
        destLabel,
        meters,
        mins,
        hubLabel: '',
        leg1: { floor: originFloor, points: legPoints },
        leg2: null as { floor: FloorNumber; points: Point[] } | null,
        steps: [
          `Start at ${originLabel}.`,
          `Follow the highlighted corridor along Level ${originFloor} (~${meters} m, demo estimate).`,
          `Arrive at ${destLabel}.`,
        ],
      };
    }

    // Choose vertical hub based on preference (Elevator, Escalator, Stairs, or Auto nearest)
    const useWest = originPoint.x + destPoint.x < 1100;
    let hubId = useWest ? 'esc-west' : 'esc-east';
    if (transferMode === 'elevator') {
      hubId = 'elev-central';
    } else if (transferMode === 'stairs') {
      hubId = useWest ? 'stairs-west' : 'stairs-east';
    } else if (transferMode === 'escalator') {
      hubId = useWest ? 'esc-west' : 'esc-east';
    } else if (Math.abs(originPoint.x - 550) < 160 && Math.abs(destPoint.x - 550) < 160) {
      hubId = 'elev-central';
    }

    const hub = MAP_AMENITIES.find((a) => a.id === hubId)!;
    const leg1Raw = buildCorridorPath(originPoint, hub.entryPoint);
    const leg1Points = prependMainThreshold(leg1Raw, startLocationId === 'main-entrance', false);
    const leg2Raw = buildCorridorPath(hub.entryPoint, destPoint);
    const leg2Points = prependMainThreshold(leg2Raw, false, destinationId === 'main-entrance');

    const floorDiff = Math.abs(destFloor - originFloor);
    const meters = pathLengthMeters(leg1Points) + pathLengthMeters(leg2Points) + floorDiff * 24;
    const mins = Math.max(2, Math.round(meters / 55));

    const transferAction =
      hub.type === 'elevator'
        ? `Take Central Panoramic Elevators ${destFloor > originFloor ? 'up' : 'down'} to Floor ${destFloor}.`
        : hub.type === 'stairs'
        ? `Use ${hub.label} ${destFloor > originFloor ? 'up' : 'down'} to Floor ${destFloor}.`
        : `Take ${hub.label} ${destFloor > originFloor ? 'up' : 'down'} to Floor ${destFloor}.`;

    return {
      multiFloor: true,
      originFloor,
      destFloor,
      originLabel,
      destLabel,
      meters,
      mins,
      hubLabel: hub.label,
      leg1: { floor: originFloor, points: leg1Points },
      leg2: { floor: destFloor, points: leg2Points },
      steps: [
        `Start at ${originLabel}.`,
        `Walk to ${hub.label} on Floor ${originFloor}.`,
        transferAction,
        `Continue along promenade to ${destLabel}.`,
      ],
    };
  }, [startLocationId, destinationId, activeFloor, transferMode]);

  const activeWorldPoints = useMemo(() => {
    if (!routePlan) return null;
    if (routePlan.leg1.floor === activeFloor) return routePlan.leg1.points;
    if (routePlan.leg2 && routePlan.leg2.floor === activeFloor) return routePlan.leg2.points;
    return null;
  }, [routePlan, activeFloor]);

  const activeIsoRoutePoints = useMemo(() => {
    if (!activeWorldPoints) return null;
    return activeWorldPoints.map((pt) => iso(pt.x, pt.y, 4));
  }, [activeWorldPoints]);

  // Painter's Sort: Combine stores + amenities on active floor and sort back-to-front by (centerX + centerY)
  type DrawItem =
    | { kind: 'store'; depth: number; store: Store }
    | { kind: 'amenity'; depth: number; amenity: MapAmenity };

  const sortedDrawList = useMemo(() => {
    const items: DrawItem[] = [];
    for (const st of floorStores) {
      const cx = st.mapRect.x + st.mapRect.w / 2;
      const cy = st.mapRect.y + st.mapRect.h / 2;
      items.push({ kind: 'store', depth: cx + cy, store: st });
    }
    for (const am of floorAmenities) {
      const cx = am.x + am.w / 2;
      const cy = am.y + am.h / 2;
      items.push({ kind: 'amenity', depth: cx + cy, amenity: am });
    }
    return items.sort((a, b) => a.depth - b.depth);
  }, [floorStores, floorAmenities]);

  const handleZoom = (delta: number) => {
    setZoom((prev) => {
      const next = Math.min(2.3, Math.max(0.9, Number((prev + delta).toFixed(2))));
      if (next <= 1) setPan({ x: 0, y: 0 });
      return next;
    });
  };

  const resetView = () => {
    setZoom(1);
    setPan({ x: 0, y: 0 });
  };

  const handleSwapRoute = () => {
    const oldStart = startLocationId;
    const oldDest = destinationId;
    setStartLocationId(oldDest);
    setDestinationId(oldStart);
    const newDestStore = MALL_STORES.find((s) => s.id === oldStart);
    if (newDestStore) {
      setSelectedStoreId(newDestStore.id);
      setActiveFloor(newDestStore.floor);
    }
  };

  const selectedStyle = SECTOR_STYLE[selectedStore.sector];

  // Helper to render a crisp 3D rounded prism in isometric projection
  const renderIsoPrism = (
    x: number,
    y: number,
    w: number,
    h: number,
    zBase: number,
    height: number,
    roofFill: string,
    wallLeftFill: string,
    wallRightFill: string,
    strokeColor: string,
    strokeWidth: number,
    radius = 9
  ) => {
    const worldCorners = getRoundedRectWorldPts(x, y, w, h, radius);
    const topPts = worldCorners.map((p) => iso(p.x, p.y, zBase + height));
    const botPts = worldCorners.map((p) => iso(p.x, p.y, zBase));

    // Visible front walls in SE-looking isometric projection:
    // Segment 2->3 (East face), 3->4 (SE corner bevel), 4->5 (South face), 5->6 (SW corner bevel)
    const eastWall = [topPts[2], topPts[3], botPts[3], botPts[2]];
    const seCornerWall = [topPts[3], topPts[4], botPts[4], botPts[3]];
    const southWall = [topPts[4], topPts[5], botPts[5], botPts[4]];
    const swCornerWall = [topPts[5], topPts[6], botPts[6], botPts[5]];

    return (
      <>
        {/* Soft ground ambient shadow */}
        <polygon
          points={ptsAttr(worldCorners.map((p) => iso(p.x + 8, p.y + 8, zBase)))}
          fill="#0F172A"
          fillOpacity="0.10"
        />
        {/* Visible 3D Extruded Facades */}
        <polygon points={ptsAttr(eastWall)} fill={wallRightFill} stroke={strokeColor} strokeWidth={0.8} strokeLinejoin="round" />
        <polygon points={ptsAttr(seCornerWall)} fill={wallRightFill} stroke={strokeColor} strokeWidth={0.7} strokeLinejoin="round" />
        <polygon points={ptsAttr(southWall)} fill={wallLeftFill} stroke={strokeColor} strokeWidth={0.8} strokeLinejoin="round" />
        <polygon points={ptsAttr(swCornerWall)} fill={wallLeftFill} stroke={strokeColor} strokeWidth={0.7} strokeLinejoin="round" />
        {/* Top Roof Face */}
        <polygon
          points={ptsAttr(topPts)}
          fill={roofFill}
          stroke={strokeColor}
          strokeWidth={strokeWidth}
          strokeLinejoin="round"
        />
      </>
    );
  };

  return (
    <div
      ref={mapCardRef}
      className={
        isFullscreen
          ? 'fixed inset-0 z-50 flex flex-col overflow-y-auto bg-[#F8FAFC] p-4 sm:p-6'
          : 'space-y-6 pb-16 pt-2'
      }
    >
      {/* Top Header + Stacked Floor Switcher */}
      <div className="flex flex-col justify-between gap-4 rounded-3xl border border-[#B9C9FF]/70 bg-gradient-to-r from-[#DDF3FF] via-[#F3F0FF] to-[#FFE0EC] p-5 shadow-xs lg:flex-row lg:items-end">
        <div>
          <p className="inline-block rounded-full bg-white/90 px-3 py-0.5 text-xs font-bold text-[#3B267D] border border-[#C6BAFF]">
            MALLORA 2.5D Indoor Wayfinding · Demo Blueprint
          </p>
          <h1 className="mt-1.5 font-display text-2xl font-extrabold tracking-tight text-[#243B70] sm:text-3xl">
            Interactive Isometric Mall Navigation
          </h1>
          <p className="mt-1 text-sm text-[#243B70]/80">
            Explore 42 stores across Levels F1–F3, inspect storefronts, and preview multi-floor walking routes.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {/* Interactive Floor Selector (F1, F2, F3 matching dataset) */}
          <div
            className="flex items-center gap-1.5 rounded-2xl border border-[#C6BAFF] bg-white/95 p-1.5 shadow-xs"
            role="tablist"
            aria-label="Mall Floor Selector"
          >
            {([1, 2, 3] as FloorNumber[]).map((fl) => {
              const meta = FLOOR_META[fl];
              const isActive = activeFloor === fl;
              const hasRouteLeg =
                routePlan && (routePlan.leg1.floor === fl || routePlan.leg2?.floor === fl);
              return (
                <button
                  key={fl}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => setActiveFloor(fl)}
                  className={`flex items-center gap-2 rounded-xl px-3.5 py-2 text-left transition-all whitespace-nowrap ${
                    isActive
                      ? 'bg-[#243B70] text-white shadow-sm'
                      : hasRouteLeg
                      ? 'bg-[#DDF3FF] text-[#164E8A] ring-1 ring-[#6CC4FA]'
                      : 'text-[#243B70] hover:bg-[#F3F0FF]'
                  }`}
                >
                  <span
                    className={`font-mono-tabular text-xs font-bold ${
                      isActive ? 'text-[#DDF3FF]' : 'text-[#4F46E5]'
                    }`}
                  >
                    {meta.code}
                  </span>
                  <span className="hidden text-xs font-semibold sm:inline">{meta.name}</span>
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={() => setIsFullscreen((f) => !f)}
            className="flex h-[42px] items-center gap-1.5 rounded-2xl border border-[#C6BAFF] bg-white/95 px-3.5 text-xs font-bold text-[#243B70] shadow-xs hover:bg-[#DCD5FF] whitespace-nowrap"
            aria-label={isFullscreen ? 'Exit fullscreen map' : 'Open fullscreen map'}
          >
            {isFullscreen ? (
              <>
                <Minimize2 className="h-4 w-4 text-[#4F46E5]" />
                <span>Exit Fullscreen</span>
              </>
            ) : (
              <>
                <Maximize2 className="h-4 w-4 text-[#4F46E5]" />
                <span>Fullscreen</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Product-to-Store Banner when navigated via "Find in Mall" */}
      {focusedProduct && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-cyan-300 bg-gradient-to-r from-cyan-50 via-white to-violet-50 px-4 py-3 shadow-xs">
          <div className="flex items-center gap-3">
            <ProductVisual
              image={focusedProduct.image}
              artworkType={focusedProduct.artworkType}
              colorHex={focusedProduct.colorHex}
              secondaryHex={focusedProduct.secondaryHex}
              alt={focusedProduct.name}
              className="h-12 w-12 shrink-0 rounded-xl border border-slate-200"
            />
            <div>
              <p className="text-[11px] font-bold text-violet-700">
                Finding Product in Mall · Floor {focusedProduct.floor}
              </p>
              <p className="text-xs font-bold text-[#243B70]">
                {focusedProduct.name} ({formatINR(focusedProduct.price)}) — Available at{' '}
                <span className="text-cyan-800">{focusedProduct.storeName}</span>
              </p>
            </div>
          </div>
          {onClearFocusedProduct && (
            <button
              type="button"
              onClick={onClearFocusedProduct}
              className="flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-600 hover:text-[#243B70]"
            >
              <X className="h-3.5 w-3.5" /> Dismiss
            </button>
          )}
        </div>
      )}

      {/* Search & Category Filter Strip */}
      <div className="space-y-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
        <div className="flex flex-col gap-3 md:flex-row md:items-center">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={storeSearch}
              onChange={(e) => setStoreSearch(e.target.value)}
              placeholder="Search any of 42 stores, unit code (F2-205), or category..."
              className="h-10 w-full rounded-xl border border-slate-200 bg-slate-50 pl-10 pr-4 text-xs font-medium text-[#243B70] placeholder:text-slate-400 focus:border-violet-500 focus:outline-none"
            />
          </div>

          <div className="flex items-center gap-2 text-xs text-slate-500">
            <span className="font-mono-tabular font-semibold text-[#243B70]">
              {filteredDirectory.length}/{MALL_STORES.length} stores
            </span>
            {hasActiveFilter && (
              <button
                type="button"
                onClick={() => {
                  setStoreSearch('');
                  setSectorFilter('All');
                }}
                className="font-semibold text-violet-700 hover:underline"
              >
                Clear filters
              </button>
            )}
          </div>
        </div>

        <div className="no-scrollbar flex gap-1.5 overflow-x-auto border-t border-[#EEF2FF] pt-2.5 pb-0.5">
          {SECTORS.map((sec) => (
            <button
              key={sec}
              type="button"
              onClick={() => setSectorFilter(sec)}
              className={`shrink-0 rounded-xl px-3 py-1.5 text-xs font-bold transition-colors whitespace-nowrap ${
                sectorFilter === sec
                  ? 'bg-[#243B70] text-white shadow-2xs'
                  : 'bg-[#F0F9FF] text-[#243B70] hover:bg-[#DDF3FF]'
              }`}
            >
              {sec}
            </button>
          ))}
        </div>
      </div>

      {/* Main Split: 2.5D Isometric Viewport (8 cols) + Store Inspector & Directory (4 cols) */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="space-y-4 lg:col-span-8">
          {/* Smart Multi-Floor Route Planner & Live GPS Navigation */}
          <div className="rounded-2xl border border-[#B9C9FF] bg-white p-4 shadow-xs sm:p-5">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-3">
              <div className="flex items-center gap-2 text-xs font-bold text-[#243B70]">
                <Navigation className="h-4 w-4 text-[#4F46E5]" />
                <span>Live Indoor Wayfinding &amp; GPS Navigation</span>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={isLiveGpsActive ? stopLiveGps : startLiveGps}
                  className={`flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-bold transition-colors ${
                    isLiveGpsActive
                      ? 'bg-[#0F5D42] text-white'
                      : 'border border-[#9EE7C6] bg-[#EEFCF5] text-[#0F5D42] hover:bg-[#D7F7E8]'
                  }`}
                >
                  <MapPin className="h-3.5 w-3.5" />
                  <span>{isLiveGpsActive ? 'Live GPS Active' : 'Use Live GPS'}</span>
                </button>

                {routePlan && !isNavigatingHUDActive && (
                  <button
                    type="button"
                    onClick={() => {
                      setIsNavigatingHUDActive(true);
                      setNavStatus('navigating');
                    }}
                    className="flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#3B82F6] to-[#6366F1] px-3.5 py-1.5 text-xs font-bold text-white shadow-sm hover:opacity-95"
                  >
                    <span>▶ Start Navigation</span>
                  </button>
                )}

                {isNavigatingHUDActive && (
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => setNavStatus(navStatus === 'navigating' ? 'paused' : 'navigating')}
                      className="rounded-xl border border-[#F7DA82] bg-[#FFF0C2] px-2.5 py-1.5 text-xs font-bold text-[#7A4B00]"
                    >
                      {navStatus === 'navigating' ? '⏸ Pause' : '▶ Resume'}
                    </button>
                    <button
                      type="button"
                      onClick={() => setIsNavigatingHUDActive(false)}
                      className="rounded-xl border border-[#FFC0D8] bg-[#FFE0EC] px-2.5 py-1.5 text-xs font-bold text-[#8F1D4E]"
                    >
                      ⏹ End
                    </button>
                  </div>
                )}
              </div>
            </div>

            {gpsMessage && (
              <div className="mb-3 rounded-xl border border-[#A9DCFF] bg-[#DDF3FF]/70 p-2.5 text-xs font-medium text-[#164E8A]">
                {gpsMessage}
              </div>
            )}

            {/* Luminous Pastel Navigation HUD Overlay Banner */}
            {isNavigatingHUDActive && routePlan && (
              <div className="mb-4 rounded-2xl border-2 border-[#6366F1] bg-gradient-to-r from-[#DDF3FF] via-[#DCD5FF] to-[#FFE0EC] p-4 text-[#243B70] shadow-md">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#243B70] font-display text-lg font-extrabold text-white shadow-sm">
                      ↑
                    </div>
                    <div>
                      <p className="text-[11px] font-bold text-[#3B267D]">
                        Heading towards {routePlan.destLabel}
                      </p>
                      <h3 className="font-display text-sm font-extrabold text-[#243B70]">
                        {routePlan.steps[0]}
                      </h3>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="font-mono-tabular text-lg font-extrabold text-[#243B70]">
                      ~{routePlan.meters} m
                    </p>
                    <p className="text-[11px] font-semibold text-[#243B70]/75">
                      ~{routePlan.mins} min walk ({navStatus})
                    </p>
                  </div>
                </div>
              </div>
            )}

            <div className="grid grid-cols-1 items-end gap-2.5 md:grid-cols-12">
              <div className="md:col-span-5">
                <label htmlFor="map-start" className="block text-[11px] font-semibold text-slate-500">
                  Starting Point
                </label>
                <select
                  id="map-start"
                  value={startLocationId}
                  onChange={(e) => setStartLocationId(e.target.value)}
                  className="mt-1 h-10 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-xs font-semibold text-[#243B70] focus:border-violet-500 focus:outline-none"
                >
                  <optgroup label="Entrances & Vertical Hubs">
                    <option value="main-entrance">Main Boulevard Entrance (F1)</option>
                    <option value="west-entrance">West Plaza Entrance (F1)</option>
                    <option value="info-desk">MALLORA Concierge Desk (F1)</option>
                    <option value="elev-central">Central Panoramic Elevators</option>
                    <option value="esc-west">West Atrium Escalators</option>
                    <option value="esc-east">East Atrium Escalators</option>
                    <option value="stairs-west">West Atrium Stairs</option>
                    <option value="food-court">SkyDeck Food Court (F3)</option>
                  </optgroup>
                  <optgroup label="All 42 Stores">
                    {MALL_STORES.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.name} (F{s.floor} · {s.unit})
                      </option>
                    ))}
                  </optgroup>
                </select>
              </div>

              <div className="flex justify-center md:col-span-1">
                <button
                  type="button"
                  onClick={handleSwapRoute}
                  className="flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 bg-slate-50 text-slate-600 hover:border-violet-400 hover:text-[#243B70]"
                  aria-label="Swap starting point and destination"
                  title="Swap origin & destination"
                >
                  <ArrowUpDown className="h-4 w-4" />
                </button>
              </div>

              <div className="md:col-span-4">
                <label htmlFor="map-dest" className="block text-[11px] font-semibold text-slate-500">
                  Destination
                </label>
                <select
                  id="map-dest"
                  value={destinationId}
                  onChange={(e) => {
                    const id = e.target.value;
                    setDestinationId(id);
                    const targetStore = MALL_STORES.find((s) => s.id === id);
                    if (targetStore) {
                      setSelectedStoreId(targetStore.id);
                      setActiveFloor(targetStore.floor);
                    }
                    const targetAmenity = MAP_AMENITIES.find((a) => a.id === id);
                    if (targetAmenity && targetAmenity.floor !== 'all') {
                      setActiveFloor(targetAmenity.floor);
                    }
                  }}
                  className="mt-1 h-10 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-xs font-semibold text-[#243B70] focus:border-violet-500 focus:outline-none"
                >
                  <optgroup label="All 42 Stores">
                    {MALL_STORES.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.name} (F{s.floor} · {s.unit})
                      </option>
                    ))}
                  </optgroup>
                  <optgroup label="Amenities & Facilities">
                    {MAP_AMENITIES.map((a) => (
                      <option key={a.id} value={a.id}>
                        {a.label}
                      </option>
                    ))}
                  </optgroup>
                </select>
              </div>

              <div className="md:col-span-2">
                <label htmlFor="transfer-mode" className="block text-[11px] font-semibold text-slate-500">
                  Via Floor Hub
                </label>
                <select
                  id="transfer-mode"
                  value={transferMode}
                  onChange={(e) => setTransferMode(e.target.value as TransferMode)}
                  className="mt-1 h-10 w-full rounded-xl border border-slate-200 bg-slate-50 px-2.5 text-xs font-semibold text-[#243B70] focus:border-violet-500 focus:outline-none"
                >
                  <option value="auto">Auto Best</option>
                  <option value="elevator">Elevator</option>
                  <option value="escalator">Escalator</option>
                  <option value="stairs">Stairs</option>
                </select>
              </div>
            </div>

            {routePlan && (
              <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1.5 border-t border-slate-100 pt-3 text-xs text-slate-600">
                {routePlan.steps.map((step, i) => (
                  <span key={step} className="flex items-center gap-1.5">
                    <span className="font-mono-tabular font-bold text-violet-700">{i + 1}.</span>
                    <span>{step}</span>
                    {i < routePlan.steps.length - 1 && (
                      <ArrowRight className="ml-0.5 h-3 w-3 text-slate-400" />
                    )}
                  </span>
                ))}
              </div>
            )}
          </div>

          {/* 2.5D Isometric Interactive Canvas */}
          <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-mono-tabular text-xs font-bold text-violet-700">
                    {FLOOR_META[activeFloor].code}
                  </span>
                  <h2 className="font-display text-base font-bold text-[#243B70]">
                    {FLOOR_META[activeFloor].name}
                  </h2>
                  <span className="text-xs text-slate-400">· {FLOOR_META[activeFloor].countLabel}</span>
                </div>
                <p className="text-xs text-slate-500">{FLOOR_META[activeFloor].subtitle}</p>
              </div>

              <div className="flex flex-wrap items-center gap-1.5">
                {routePlan?.multiFloor && (
                  <button
                    type="button"
                    onClick={() =>
                      setActiveFloor(
                        activeFloor === routePlan.originFloor
                          ? routePlan.destFloor
                          : routePlan.originFloor
                      )
                    }
                    className="mr-1 rounded-lg border border-cyan-300 bg-cyan-50 px-3 py-1.5 text-xs font-bold text-cyan-900 hover:bg-cyan-100"
                  >
                    Switch to{' '}
                    {activeFloor === routePlan.originFloor
                      ? `F${routePlan.destFloor} Leg`
                      : `F${routePlan.originFloor} Leg`}
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => handleZoom(0.25)}
                  className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-100"
                  aria-label="Zoom in map"
                >
                  <ZoomIn className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => handleZoom(-0.25)}
                  className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-100"
                  aria-label="Zoom out map"
                >
                  <ZoomOut className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={resetView}
                  className="flex h-8 items-center gap-1 rounded-lg border border-slate-200 px-2.5 text-xs font-semibold text-slate-700 hover:bg-slate-100"
                  aria-label="Reset map zoom and position"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  {Math.round(zoom * 100)}%
                </button>
              </div>
            </div>

            {/* Viewport Container */}
            <div
              className={`relative w-full overflow-hidden rounded-xl border border-slate-200 bg-gradient-to-b from-[#F8FAFC] via-[#F1F5F9] to-[#E2E8F0] ${
                zoom > 1 ? 'cursor-grab active:cursor-grabbing' : ''
              }`}
              onMouseDown={(e) => {
                if (zoom <= 1) return;
                setDragging(true);
                setDragOrigin({ x: e.clientX - pan.x, y: e.clientY - pan.y });
              }}
              onMouseMove={(e) => {
                if (!dragging) return;
                setPan({ x: e.clientX - dragOrigin.x, y: e.clientY - dragOrigin.y });
              }}
              onMouseUp={() => setDragging(false)}
              onMouseLeave={() => setDragging(false)}
            >
              {/* Floating Isometric 3-Floor Mini Stack Switcher (Top-Left Overlay) */}
              <div className="absolute left-3 top-3 z-20 hidden flex-col gap-1 rounded-xl border border-slate-200/90 bg-white/95 p-1.5 shadow-sm backdrop-blur-sm sm:flex">
                <span className="flex items-center gap-1 px-1.5 py-0.5 text-[10px] font-bold text-slate-500">
                  <Layers className="h-3 w-3 text-violet-600" />
                  Levels
                </span>
                {([3, 2, 1] as FloorNumber[]).map((fl) => (
                  <button
                    key={fl}
                    type="button"
                    onClick={() => setActiveFloor(fl)}
                    className={`rounded-md px-2.5 py-1 font-mono-tabular text-[11px] font-bold transition-colors ${
                      activeFloor === fl
                        ? 'bg-[#243B70] text-[#DDF3FF]'
                        : 'text-slate-600 hover:bg-slate-100'
                    }`}
                  >
                    F{fl}
                  </button>
                ))}
              </div>

              <div
                key={`floor-deck-${activeFloor}`}
                className="animate-floor-enter"
                style={{
                  transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom})`,
                  transformOrigin: 'center center',
                  transition: dragging ? 'none' : 'transform 180ms ease-out',
                }}
              >
                <svg
                  viewBox="0 0 1280 760"
                  className="h-auto w-full select-none"
                  role="img"
                  aria-label={`MALLORA 2.5D Isometric Floor ${activeFloor} Wayfinding Map`}
                >
                  <defs>
                    <linearGradient id="iso-route-grad" x1="0%" y1="0%" x2="100%" y2="0%">
                      <stop offset="0%" stopColor="#06B6D4" />
                      <stop offset="55%" stopColor="#3B82F6" />
                      <stop offset="100%" stopColor="#7C3AED" />
                    </linearGradient>
                    <linearGradient id="atrium-glass" x1="0%" y1="0%" x2="100%" y2="100%">
                      <stop offset="0%" stopColor={activeFloor === 3 ? '#FEF3C7' : '#E0F2FE'} stopOpacity="0.95" />
                      <stop offset="100%" stopColor={activeFloor === 3 ? '#FDE68A' : '#EDE9FE'} stopOpacity="0.85" />
                    </linearGradient>
                    <pattern id="terrazzo-iso" width="40" height="40" patternUnits="userSpaceOnUse">
                      <path d="M 0 20 L 20 10 L 40 20 L 20 30 Z" fill="none" stroke="#CBD5E1" strokeWidth="0.6" strokeOpacity="0.45" />
                    </pattern>
                    <filter id="slab-shadow" x="-10%" y="-10%" width="120%" height="130%">
                      <feDropShadow dx="0" dy="14" stdDeviation="10" floodColor="#243B70" floodOpacity="0.16" />
                    </filter>
                  </defs>

                  {/* 1. Architectural Floor Slab Plinth (3D Base) */}
                  <g filter="url(#slab-shadow)">
                    {renderIsoPrism(
                      24,
                      20,
                      1052,
                      616,
                      -18,
                      18,
                      '#FFFFFF',
                      '#CBD5E1',
                      '#94A3B8',
                      '#243B70',
                      2.2,
                      22
                    )}
                    {/* Marble Terrazzo Concourse Surface */}
                    <polygon
                      points={ptsAttr(
                        getRoundedRectWorldPts(34, 30, 1032, 596, 18).map((p) => iso(p.x, p.y, 0))
                      )}
                      fill="#F8FAFC"
                      stroke="#CBD5E1"
                      strokeWidth="1"
                    />
                    <polygon
                      points={ptsAttr(
                        getRoundedRectWorldPts(44, 162, 1012, 332, 14).map((p) => iso(p.x, p.y, 0.2))
                      )}
                      fill="url(#terrazzo-iso)"
                    />
                  </g>

                  {/* 2. Central Skylight Atrium Void / SkyDeck Courtyard */}
                  <g>
                    <polygon
                      points={ptsAttr(
                        getRoundedRectWorldPts(316, 224, 468, 208, 22).map((p) => iso(p.x, p.y, 0.5))
                      )}
                      fill="url(#atrium-glass)"
                      stroke="#94A3B8"
                      strokeWidth="1.5"
                      strokeDasharray="6 4"
                    />
                    {/* Decorative Indoor Planter Ring / Skylight Geometry */}
                    <polygon
                      points={ptsAttr(
                        getRoundedRectWorldPts(465, 290, 170, 74, 18).map((p) => iso(p.x, p.y, 1))
                      )}
                      fill="#FFFFFF"
                      fillOpacity="0.65"
                      stroke="#CBD5E1"
                      strokeWidth="1"
                    />
                    {activeFloor !== 3 && (
                      <text
                        x={iso(550, 326, 2).x}
                        y={iso(550, 326, 2).y}
                        textAnchor="middle"
                        fill="#475569"
                        fontSize="11"
                        fontWeight="700"
                        letterSpacing="1.6"
                      >
                        GRAND SKYLIGHT ATRIUM · {FLOOR_META[activeFloor].code}
                      </text>
                    )}
                  </g>

                  {/* Wing & Concourse Architectural Wayfinding Markings */}
                  <g opacity="0.65">
                    <text
                      x={iso(550, 182, 1).x}
                      y={iso(550, 182, 1).y}
                      textAnchor="middle"
                      fill="#64748B"
                      fontSize="9.5"
                      fontWeight="700"
                      letterSpacing="1.5"
                    >
                      NORTH PROMENADE
                    </text>
                    <text
                      x={iso(550, 480, 1).x}
                      y={iso(550, 480, 1).y}
                      textAnchor="middle"
                      fill="#64748B"
                      fontSize="9.5"
                      fontWeight="700"
                      letterSpacing="1.5"
                    >
                      SOUTH PROMENADE
                    </text>
                  </g>

                  {/* 3. Painter's-Sorted 2.5D Stores & Amenities */}
                  {sortedDrawList.map((entry) => {
                    if (entry.kind === 'amenity') {
                      const am = entry.amenity;
                      const height =
                        am.type === 'elevator'
                          ? 34
                          : am.type === 'foodcourt'
                          ? 14
                          : am.type === 'escalator' || am.type === 'stairs'
                          ? 16
                          : am.type === 'entrance'
                          ? 18
                          : 20;

                      const colors =
                        am.type === 'foodcourt'
                          ? { roof: '#FEF3C7', wl: '#FDE68A', wr: '#F59E0B', stroke: '#B45309', txt: '#78350F' }
                          : am.type === 'entrance'
                          ? { roof: '#243B70', wl: '#334E8E', wr: '#4765AD', stroke: '#06B6D4', txt: '#FFFFFF' }
                          : am.type === 'escalator'
                          ? { roof: '#E0F2FE', wl: '#BAE6FD', wr: '#7DD3FC', stroke: '#0284C7', txt: '#0369A1' }
                          : am.type === 'elevator'
                          ? { roof: '#EDE9FE', wl: '#DDD6FE', wr: '#C4B5FD', stroke: '#7C3AED', txt: '#5B21B6' }
                          : am.type === 'stairs'
                          ? { roof: '#F1F5F9', wl: '#CBD5E1', wr: '#94A3B8', stroke: '#475569', txt: '#1E293B' }
                          : am.type === 'atm'
                          ? { roof: '#DCFCE7', wl: '#BBF7D0', wr: '#86EFAC', stroke: '#16A34A', txt: '#166534' }
                          : am.type === 'infodesk'
                          ? { roof: '#ECFEFF', wl: '#A5F3FC', wr: '#67E8F9', stroke: '#0891B2', txt: '#155E75' }
                          : { roof: '#F1F5F9', wl: '#E2E8F0', wr: '#CBD5E1', stroke: '#64748B', txt: '#334155' };

                      const centerTop = iso(am.x + am.w / 2, am.y + am.h / 2, height + 1);
                      const isAmenityDest = destinationId === am.id;

                      return (
                        <g
                          key={am.id}
                          onClick={() => setDestinationId(am.id)}
                          className="cursor-pointer"
                        >
                          {renderIsoPrism(
                            am.x,
                            am.y,
                            am.w,
                            am.h,
                            1,
                            height,
                            colors.roof,
                            colors.wl,
                            colors.wr,
                            isAmenityDest ? '#7C3AED' : colors.stroke,
                            isAmenityDest ? 2.5 : 1.4,
                            7
                          )}

                          {/* Stepped treads visual for Escalators & Stairs */}
                          {(am.type === 'escalator' || am.type === 'stairs') &&
                            [0.25, 0.45, 0.65, 0.85].map((t) => {
                              const p1 = iso(am.x + am.w * t, am.y + 5, 1 + height);
                              const p2 = iso(am.x + am.w * t, am.y + am.h - 5, 1 + height);
                              return (
                                <line
                                  key={t}
                                  x1={p1.x}
                                  y1={p1.y}
                                  x2={p2.x}
                                  y2={p2.y}
                                  stroke={colors.stroke}
                                  strokeOpacity="0.45"
                                  strokeWidth="1.2"
                                />
                              );
                            })}

                          {/* Glass Canopy highlight for Food Court & Elevators */}
                          {am.type === 'elevator' && (
                            <circle
                              cx={centerTop.x}
                              cy={centerTop.y - 10}
                              r="4"
                              fill="#7C3AED"
                              stroke="#FFFFFF"
                              strokeWidth="1.2"
                            />
                          )}

                          <text
                            x={centerTop.x}
                            y={centerTop.y + 3}
                            textAnchor="middle"
                            fill={colors.txt}
                            fontSize={am.type === 'foodcourt' ? '11.5' : '9.5'}
                            fontWeight="700"
                            style={{
                              paintOrder: 'stroke',
                              stroke: am.type === 'entrance' ? '#243B70' : '#FFFFFF',
                              strokeWidth: am.type === 'entrance' ? '2px' : '2.5px',
                            }}
                          >
                            {am.shortLabel}
                          </text>
                        </g>
                      );
                    }

                    // Store Building 2.5D Isometric Render
                    const store = entry.store;
                    const { x, y, w, h } = store.mapRect;
                    const isSelected = store.id === selectedStore.id;
                    const isDest = store.id === destinationId;
                    const isHovered = store.id === hoveredStoreId;
                    const matchesFilter = !hasActiveFilter || matchingStoreIds.has(store.id);
                    const palette = SECTOR_STYLE[store.sector];

                    const height = isSelected || isDest ? 38 : isHovered ? 32 : 26;
                    const roofFill = isSelected
                      ? '#243B70'
                      : isDest
                      ? '#1E1B4B'
                      : palette.roof;
                    const wallLeft = isSelected || isDest ? '#1E293B' : palette.wallLeft;
                    const wallRight = isSelected || isDest ? '#334155' : palette.wallRight;
                    const strokeCol = isSelected
                      ? '#06B6D4'
                      : isDest
                      ? '#7C3AED'
                      : isHovered
                      ? '#243B70'
                      : palette.stroke;

                    const centerTop = iso(x + w / 2, y + h / 2, 1 + height);
                    const iconPt = iso(x + w * 0.25, y + h * 0.34, 1 + height);
                    const unitPt = iso(x + w * 0.72, y + h * 0.3, 1 + height);

                    // Illuminated Shopfront Window Glazing on South-facing Promenade Stores (North Promenade) or East-facing Wing Stores (West Wing)
                    const hasSouthGlazing = y < 180;
                    const hasEastGlazing = x < 240 && y >= 180 && y < 480;

                    return (
                      <g
                        key={store.id}
                        onClick={() => {
                          setSelectedStoreId(store.id);
                          setDestinationId(store.id);
                        }}
                        onMouseEnter={() => setHoveredStoreId(store.id)}
                        onMouseLeave={() => setHoveredStoreId(null)}
                        className="cursor-pointer transition-opacity duration-200"
                        opacity={matchesFilter ? 1 : 0.34}
                      >
                        {renderIsoPrism(
                          x,
                          y,
                          w,
                          h,
                          1,
                          height,
                          roofFill,
                          wallLeft,
                          wallRight,
                          strokeCol,
                          isSelected || isDest ? 2.4 : 1.3,
                          10
                        )}

                        {/* Architectural Shopfront Glazing & Doorways */}
                        {hasSouthGlazing &&
                          [0.22, 0.5, 0.78].map((pos, idx) => {
                            const g1 = iso(x + w * (pos - 0.08), y + h, 5);
                            const g2 = iso(x + w * (pos + 0.08), y + h, 5);
                            const g3 = iso(x + w * (pos + 0.08), y + h, 16);
                            const g4 = iso(x + w * (pos - 0.08), y + h, 16);
                            return (
                              <polygon
                                key={idx}
                                points={ptsAttr([g1, g2, g3, g4])}
                                fill={idx === 1 ? '#22D3EE' : '#FFFFFF'}
                                fillOpacity={idx === 1 ? 0.55 : 0.6}
                              />
                            );
                          })}

                        {hasEastGlazing &&
                          [0.25, 0.52, 0.78].map((pos, idx) => {
                            const g1 = iso(x + w, y + h * (pos - 0.08), 5);
                            const g2 = iso(x + w, y + h * (pos + 0.08), 5);
                            const g3 = iso(x + w, y + h * (pos + 0.08), 16);
                            const g4 = iso(x + w, y + h * (pos - 0.08), 16);
                            return (
                              <polygon
                                key={idx}
                                points={ptsAttr([g1, g2, g3, g4])}
                                fill={idx === 1 ? '#22D3EE' : '#FFFFFF'}
                                fillOpacity={idx === 1 ? 0.55 : 0.6}
                              />
                            );
                          })}

                        {/* Category Mini Vector Icon */}
                        <g>
                          {renderSectorSvgIcon(
                            store.sector,
                            iconPt.x,
                            iconPt.y,
                            isSelected || isDest ? '#22D3EE' : palette.badge
                          )}
                        </g>

                        {/* Unit Code */}
                        <text
                          x={unitPt.x}
                          y={unitPt.y + 3}
                          textAnchor="middle"
                          fill={isSelected || isDest ? '#94A3B8' : '#64748B'}
                          fontSize="8.5"
                          fontFamily="monospace"
                          fontWeight="700"
                        >
                          {store.unit}
                        </text>

                        {/* Crisp Store Name Label */}
                        <text
                          x={centerTop.x}
                          y={centerTop.y + 8}
                          textAnchor="middle"
                          fill={isSelected || isDest ? '#FFFFFF' : '#243B70'}
                          fontSize="11"
                          fontWeight="700"
                          style={{
                            paintOrder: 'stroke',
                            stroke: isSelected || isDest ? '#243B70' : '#FFFFFF',
                            strokeWidth: '3px',
                            strokeLinejoin: 'round',
                          }}
                        >
                          {store.name.length > 18 ? `${store.name.slice(0, 17)}…` : store.name}
                        </text>

                        {/* Storefront Entry Node */}
                        <circle
                          cx={iso(store.entryPoint.x, store.entryPoint.y, 1.5).x}
                          cy={iso(store.entryPoint.x, store.entryPoint.y, 1.5).y}
                          r="3.8"
                          fill={isSelected ? '#06B6D4' : palette.stroke}
                          stroke="#FFFFFF"
                          strokeWidth="1.3"
                        />

                        {/* Active Offer Star / Beacon */}
                        {store.featuredOffer && (
                          <circle
                            cx={iso(x + w - 16, y + 16, 1 + height).x}
                            cy={iso(x + w - 16, y + 16, 1 + height).y}
                            r="3.2"
                            fill="#06B6D4"
                            stroke="#FFFFFF"
                            strokeWidth="1"
                          />
                        )}
                      </g>
                    );
                  })}

                  {/* 4. 2.5D Illuminated Wayfinding Route & Direction Arrows */}
                  {activeIsoRoutePoints && activeIsoRoutePoints.length >= 2 && (
                    <g>
                      {/* Outer Glow Halo */}
                      <polyline
                        points={ptsAttr(activeIsoRoutePoints)}
                        fill="none"
                        stroke="#FFFFFF"
                        strokeWidth="10"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeOpacity="0.92"
                      />
                      {/* Animated Path */}
                      <polyline
                        points={ptsAttr(activeIsoRoutePoints)}
                        fill="none"
                        stroke="url(#iso-route-grad)"
                        strokeWidth="5.5"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeDasharray="12 6"
                        className="animate-route-flow"
                      />

                      {/* Directional Arrow Chevrons along each leg segment */}
                      {activeIsoRoutePoints.slice(0, -1).map((p1, idx) => {
                        const p2 = activeIsoRoutePoints[idx + 1];
                        const dist = Math.hypot(p2.x - p1.x, p2.y - p1.y);
                        if (dist < 32) return null;
                        const mx = (p1.x + p2.x) / 2;
                        const my = (p1.y + p2.y) / 2;
                        const deg = (Math.atan2(p2.y - p1.y, p2.x - p1.x) * 180) / Math.PI;
                        return (
                          <g
                            key={`arrow-${idx}`}
                            transform={`translate(${mx}, ${my}) rotate(${deg})`}
                          >
                            <circle r="9" fill="#243B70" stroke="#FFFFFF" strokeWidth="1.5" />
                            <polygon points="-3,-4 5,0 -3,4 -1,0" fill="#22D3EE" />
                          </g>
                        );
                      })}

                      {/* Origin Pin */}
                      <g
                        transform={`translate(${activeIsoRoutePoints[0].x}, ${activeIsoRoutePoints[0].y})`}
                      >
                        <circle r="8" fill="#06B6D4" stroke="#FFFFFF" strokeWidth="2.5" />
                        <rect x="-22" y="-26" width="44" height="16" rx="6" fill="#243B70" />
                        <text
                          x="0"
                          y="-15"
                          textAnchor="middle"
                          fill="#67E8F9"
                          fontSize="8.5"
                          fontWeight="800"
                        >
                          START
                        </text>
                      </g>

                      {/* Destination Animated Beacon Pin */}
                      <g
                        transform={`translate(${
                          activeIsoRoutePoints[activeIsoRoutePoints.length - 1].x
                        }, ${activeIsoRoutePoints[activeIsoRoutePoints.length - 1].y})`}
                      >
                        <circle
                          r="16"
                          fill="#7C3AED"
                          fillOpacity="0.28"
                          className="animate-beacon-pulse"
                        />
                        <circle r="8.5" fill="#7C3AED" stroke="#FFFFFF" strokeWidth="2.5" />
                        <path
                          d="M 0 -8 L 0 -30"
                          stroke="#7C3AED"
                          strokeWidth="2.5"
                          strokeLinecap="round"
                        />
                        <rect x="-22" y="-44" width="44" height="17" rx="6" fill="#7C3AED" />
                        <text
                          x="0"
                          y="-32.5"
                          textAnchor="middle"
                          fill="#FFFFFF"
                          fontSize="8.5"
                          fontWeight="800"
                        >
                          DEST
                        </text>
                      </g>
                    </g>
                  )}
                </svg>
              </div>
            </div>

            {/* Clean Architectural Legend Strip */}
            <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-slate-100 pt-3 text-[11px] font-medium text-slate-600">
              <span className="flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full bg-cyan-500" /> Start Pin
              </span>
              <span className="flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full bg-violet-600" /> Destination Pin
              </span>
              <span className="flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded bg-sky-200 ring-1 ring-sky-600" /> Escalators
              </span>
              <span className="flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded bg-violet-200 ring-1 ring-violet-600" /> Elevators
              </span>
              <span className="flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded bg-slate-200 ring-1 ring-slate-600" /> Stairs & WC
              </span>
              <span className="flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded bg-emerald-100 ring-1 ring-emerald-600" /> ATM
              </span>
              <span className="flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded bg-[#243B70]" /> Entrances
              </span>
              <span className="flex items-center gap-1.5">
                <Coffee className="h-3.5 w-3.5 text-amber-600" /> SkyDeck Food Court (F3)
              </span>
            </div>
          </div>
        </div>

        {/* Right Column: Rich Store Information Panel + Searchable 42-Store Directory */}
        <div className="space-y-4 lg:col-span-4">
          <div className="overflow-hidden rounded-2xl border border-[#B9C9FF]/70 bg-white shadow-sm">
            {/* Storefront Visual Banner */}
            <div className="relative h-32 w-full bg-[#243B70]">
              <img
                src={selectedStyle.photo}
                alt={selectedStore.name}
                referrerPolicy="no-referrer"
                className="h-full w-full object-cover opacity-90"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#243B70]/95 via-[#243B70]/45 to-transparent" />
              <div className="absolute bottom-3 left-4 right-4 flex items-end justify-between gap-3">
                <div className="flex items-center gap-3">
                  <StoreBrandLogo
                    storeId={selectedStore.id}
                    name={selectedStore.name}
                    accentColor={selectedStore.accentColor}
                    size="md"
                    className="shadow-md ring-2 ring-white/90"
                  />
                  <div className="min-w-0 text-white">
                    <p className="text-[11px] font-semibold text-[#DDF3FF]">
                      Floor {selectedStore.floor} · {selectedStore.wing} · {selectedStore.unit}
                    </p>
                    <h2 className="truncate font-display text-lg font-bold leading-tight">
                      {selectedStore.name}
                    </h2>
                  </div>
                </div>
                <span className="shrink-0 font-mono-tabular text-xs font-bold text-[#FFF0C2]">
                  ★ {selectedStore.rating.toFixed(1)}
                </span>
              </div>
            </div>

            <div className="p-5">
              <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
                <span>{selectedStore.sector}</span>
                <span>{selectedStore.hours}</span>
              </div>

              <p className="mt-2.5 text-xs leading-relaxed text-[#243B70]/85">{selectedStore.description}</p>

              {selectedStore.featuredOffer && (
                <div className="mt-3 flex items-center gap-1.5 rounded-xl border border-[#B9C9FF] bg-[#DDF3FF]/50 px-3 py-2 text-xs font-semibold text-[#243B70]">
                  <Sparkles className="h-3.5 w-3.5 shrink-0 text-[#4F46E5]" />
                  <span>{selectedStore.featuredOffer}</span>
                </div>
              )}

              <div className="mt-4 flex gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setDestinationId(selectedStore.id);
                    setActiveFloor(selectedStore.floor);
                  }}
                  className="flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-gradient-to-r from-[#DDF3FF] via-[#DCD5FF] to-[#FFE0EC] border border-[#B9C9FF] px-3 py-2.5 text-xs font-bold text-[#243B70] shadow-xs transition-all hover:brightness-95 whitespace-nowrap"
                >
                  <Navigation className="h-3.5 w-3.5" />
                  Find Route
                </button>
                <button
                  type="button"
                  onClick={() => onFilterStoreInFinder(selectedStore.id)}
                  className="flex items-center justify-center gap-1.5 rounded-xl bg-[#243B70] px-3.5 py-2.5 text-xs font-semibold text-white hover:bg-[#1b2d56] whitespace-nowrap"
                >
                  <ShoppingBag className="h-3.5 w-3.5 text-[#DDF3FF]" />
                  Products ({storeProducts.length})
                </button>
              </div>

              {storeProducts.length > 0 && (
                <div className="mt-4 border-t border-slate-100 pt-3">
                  <p className="text-[11px] font-bold text-slate-500">
                    In-Store Demo Items ({storeProducts.length})
                  </p>
                  <div className="mt-2 space-y-1.5">
                    {storeProducts.slice(0, 4).map((p) => (
                      <button
                        key={p.id}
                        type="button"
                        onClick={() => onSelectProduct(p)}
                        className="flex w-full items-center justify-between rounded-xl border border-slate-200/80 bg-slate-50 px-3 py-2 text-left transition-colors hover:border-violet-400 hover:bg-white"
                      >
                        <span className="truncate pr-2 text-xs font-medium text-[#243B70]">{p.name}</span>
                        <span className="font-mono-tabular text-xs font-bold text-violet-700 whitespace-nowrap">
                          {formatINR(p.price)}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Searchable Directory List */}
          <div className="rounded-2xl border border-[#B9C9FF] bg-white p-5 shadow-xs">
            <div className="flex items-center justify-between">
              <h3 className="flex items-center gap-1.5 font-display text-sm font-bold text-[#243B70]">
                <StoreIcon className="h-4 w-4 text-[#4F46E5]" />
                Directory ({filteredDirectory.length})
              </h3>
              <span className="font-mono-tabular text-[11px] font-semibold text-[#243B70]/60">
                F1 · F2 · F3
              </span>
            </div>

            <div className="mt-3 max-h-[260px] space-y-1 overflow-y-auto pr-1">
              {filteredDirectory.map((store) => (
                <button
                  key={store.id}
                  type="button"
                  onClick={() => {
                    setActiveFloor(store.floor);
                    setSelectedStoreId(store.id);
                    setDestinationId(store.id);
                  }}
                  className={`flex w-full items-center justify-between rounded-xl px-3 py-2 text-left text-xs transition-colors ${
                    store.id === selectedStore.id
                      ? 'bg-[#243B70] font-bold text-white'
                      : 'text-[#243B70] hover:bg-[#F0F9FF]'
                  }`}
                >
                  <div className="flex min-w-0 items-center gap-2.5">
                    <StoreBrandLogo
                      storeId={store.id}
                      name={store.name}
                      accentColor={store.accentColor}
                      size="xs"
                    />
                    <span className="truncate">{store.name}</span>
                  </div>
                  <span
                    className={`ml-2 shrink-0 font-mono-tabular text-[11px] ${
                      store.id === selectedStore.id ? 'text-[#DDF3FF]' : 'text-[#243B70]/60'
                    }`}
                  >
                    F{store.floor} · {store.unit}
                  </span>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
