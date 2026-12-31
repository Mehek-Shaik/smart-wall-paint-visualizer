import { ColorCollection, ColorPalette } from '../types';
import { ROOM_IMAGES } from './roomImages';

export const PALETTE_CATEGORIES = [
  'Modern Neutrals',
  'Warm Earth Tones',
  'Minimalist Whites',
  'Coastal Blues',
  'Nature Inspired Greens',
  'Luxury Dark Tones',
  'Soft Pastels',
  'Contemporary Combinations',
  'Scandinavian Interiors',
  'Warm and Cozy Interiors',
] as const;

export const CURATED_PALETTES: ColorPalette[] = [
  {
    id: 'modern-neutrals',
    name: 'Architectural Greige & Stone',
    category: 'Modern Neutrals',
    description:
      'Balanced limestone, warm greige, and charcoal accents crafted for calm, light-filled open-plan living spaces.',
    roomImage: ROOM_IMAGES.heroLivingRoom,
    swatches: [
      { name: 'Gallery Alabaster', code: 'SWP-OW01', hex: '#F3EFE7', rgb: '243, 239, 231', family: 'Off Whites', role: 'Ceiling & Trim' },
      { name: 'Morning Linen', code: 'SWP-NE01', hex: '#DDD5C8', rgb: '221, 213, 200', family: 'Neutrals', role: 'Primary Wall' },
      { name: 'Limestone Veil', code: 'SWP-GR02', hex: '#B9B5AC', rgb: '185, 181, 172', family: 'Grays', role: 'Secondary Wall' },
      { name: 'Warm Driftwood', code: 'SWP-NE05', hex: '#8F8476', rgb: '143, 132, 118', family: 'Neutrals', role: 'Feature Wall' },
      { name: 'Charcoal Slate', code: 'SWP-BL02', hex: '#373A3E', rgb: '55, 58, 62', family: 'Blacks', role: 'Accent / Trim' },
    ],
  },
  {
    id: 'warm-earth-tones',
    name: 'Sunbaked Clay & Timber',
    category: 'Warm Earth Tones',
    description:
      'Grounded terracotta, ochre, and toasted walnut shades that bring tactile warmth to dining rooms and lounges.',
    roomImage: ROOM_IMAGES.dining,
    swatches: [
      { name: 'Soft Ivory', code: 'SWP-OW02', hex: '#F5F0E6', rgb: '245, 240, 230', family: 'Off Whites', role: 'Ceiling & Trim' },
      { name: 'Oatmeal Bisque', code: 'SWP-BE02', hex: '#DFD2BE', rgb: '223, 210, 190', family: 'Beiges', role: 'Main Wall' },
      { name: 'Terracotta', code: 'SWP-OR04', hex: '#C66B4F', rgb: '198, 107, 79', family: 'Oranges', role: 'Accent Wall' },
      { name: 'Saddle Clay', code: 'SWP-BR03', hex: '#996D51', rgb: '153, 109, 81', family: 'Browns', role: 'Dining Alcove' },
      { name: 'Espresso Bark', code: 'SWP-BR07', hex: '#4A362B', rgb: '74, 54, 43', family: 'Browns', role: 'Deep Accent' },
    ],
  },
  {
    id: 'minimalist-whites',
    name: 'Pure Gallery Whites',
    category: 'Minimalist Whites',
    description:
      'Subtle layered whites ranging from crisp cotton to warm chalk, designed to amplify natural daylight without harshness.',
    roomImage: ROOM_IMAGES.smallRoom,
    swatches: [
      { name: 'Pure Gallery White', code: 'SWP-WH01', hex: '#F8F9F7', rgb: '248, 249, 247', family: 'Whites', role: 'Ceiling' },
      { name: 'Crisp Cotton', code: 'SWP-WH02', hex: '#F4F3EE', rgb: '244, 243, 238', family: 'Whites', role: 'Primary Wall' },
      { name: 'Porcelain Chalk', code: 'SWP-WH04', hex: '#ECEAE3', rgb: '236, 234, 227', family: 'Whites', role: 'Millwork' },
      { name: 'Pearl Linen', code: 'SWP-OW04', hex: '#E5DFD3', rgb: '229, 223, 211', family: 'Off Whites', role: 'Adjacent Wall' },
    ],
  },
  {
    id: 'coastal-blues',
    name: 'Harbor Mist & Slate',
    category: 'Coastal Blues',
    description:
      'Airy sea-glass blues anchored by crisp linen white and stormy indigo for restorative bedrooms and coastal retreats.',
    roomImage: ROOM_IMAGES.bedroom,
    swatches: [
      { name: 'Sea Salt White', code: 'SWP-WH06', hex: '#F0F3F2', rgb: '240, 243, 242', family: 'Whites', role: 'Ceiling & Trim' },
      { name: 'Mist Horizon', code: 'SWP-BU01', hex: '#CFDCE3', rgb: '207, 220, 227', family: 'Blues', role: 'Upper Wall' },
      { name: 'Ocean Breeze Blue', code: 'SWP-BU03', hex: '#7FA3B8', rgb: '127, 163, 184', family: 'Blues', role: 'Main Wall' },
      { name: 'Coastal Slate', code: 'SWP-BU05', hex: '#547388', rgb: '84, 115, 136', family: 'Blues', role: 'Feature Wall' },
      { name: 'Deep Harbor', code: 'SWP-BU07', hex: '#2D485E', rgb: '45, 72, 94', family: 'Blues', role: 'Lower Accent' },
    ],
  },
  {
    id: 'nature-inspired-greens',
    name: 'Botanical Sage & Cedar',
    category: 'Nature Inspired Greens',
    description:
      'Organic sage, eucalyptus, and muted moss tones paired with alabaster trim for kitchens, studies, and garden rooms.',
    roomImage: ROOM_IMAGES.kitchen,
    swatches: [
      { name: 'Warm Chalk', code: 'SWP-OW03', hex: '#F0EBDF', rgb: '240, 235, 223', family: 'Off Whites', role: 'Upper Walls' },
      { name: 'Soft Eucalyptus', code: 'SWP-GN02', hex: '#BCC8B9', rgb: '188, 200, 185', family: 'Greens', role: 'Hallway / Trim' },
      { name: 'Sage Green', code: 'SWP-GN03', hex: '#8FA38A', rgb: '143, 163, 138', family: 'Greens', role: 'Primary Wall' },
      { name: 'Olive Canopy', code: 'SWP-GN05', hex: '#63755A', rgb: '99, 117, 90', family: 'Greens', role: 'Cabinetry' },
      { name: 'Forest Moss', code: 'SWP-GN07', hex: '#3E503C', rgb: '62, 80, 60', family: 'Greens', role: 'Island / Accent' },
    ],
  },
  {
    id: 'luxury-dark-tones',
    name: 'Evening Library Velvet',
    category: 'Luxury Dark Tones',
    description:
      'Dramatic obsidian, midnight navy, and smoky plum balanced by muted brass-gold and soft parchment neutrals.',
    roomImage: ROOM_IMAGES.dining,
    swatches: [
      { name: 'Antique Parchment', code: 'SWP-BE01', hex: '#E8DEC8', rgb: '232, 222, 200', family: 'Beiges', role: 'Ceiling Contrast' },
      { name: 'Smoky Mauve', code: 'SWP-PU05', hex: '#6C5E6B', rgb: '108, 94, 107', family: 'Purples', role: 'Secondary Wall' },
      { name: 'Merlot Velvet', code: 'SWP-RD06', hex: '#633339', rgb: '99, 51, 57', family: 'Reds', role: 'Dining Feature' },
      { name: 'Midnight Ink', code: 'SWP-BU08', hex: '#233447', rgb: '35, 52, 71', family: 'Blues', role: 'Study Wall' },
      { name: 'Obsidian Matte', code: 'SWP-BL01', hex: '#232527', rgb: '35, 37, 39', family: 'Blacks', role: 'Doors & Trim' },
    ],
  },
  {
    id: 'soft-pastels',
    name: 'Atelier Blush & Mist',
    category: 'Soft Pastels',
    description:
      'Dusty rose, pale buttercream, and whisper lavender tones softened with grey undertones for serene nurseries and bedrooms.',
    roomImage: ROOM_IMAGES.bedroom,
    swatches: [
      { name: 'Whisper White', code: 'SWP-WH03', hex: '#F6F4F0', rgb: '246, 244, 240', family: 'Whites', role: 'Ceiling' },
      { name: 'Dusty Rose', code: 'SWP-PK03', hex: '#D9A8AC', rgb: '217, 168, 172', family: 'Pinks', role: 'Feature Wall' },
      { name: 'Pale Lavender', code: 'SWP-PU02', hex: '#CBC3D4', rgb: '203, 195, 212', family: 'Purples', role: 'Adjacent Wall' },
      { name: 'Buttercream Light', code: 'SWP-YL01', hex: '#F2E5BC', rgb: '242, 229, 188', family: 'Yellows', role: 'Reading Nook' },
      { name: 'Dewdrop Mist', code: 'SWP-GN01', hex: '#D8E0D4', rgb: '216, 224, 212', family: 'Greens', role: 'Trim / Closet' },
    ],
  },
  {
    id: 'contemporary-combinations',
    name: 'Urban Contrast Studio',
    category: 'Contemporary Combinations',
    description:
      'Architectural pairing of crisp pewter, deep slate teal, and warm amber ochre for modern loft and living spaces.',
    roomImage: ROOM_IMAGES.livingRoom,
    swatches: [
      { name: 'Studio White', code: 'SWP-WH05', hex: '#EFEFE9', rgb: '239, 239, 233', family: 'Whites', role: 'Main Wall' },
      { name: 'Urban Pewter', code: 'SWP-GR04', hex: '#888E93', rgb: '136, 142, 147', family: 'Grays', role: 'Fireplace Wall' },
      { name: 'Slate Teal', code: 'SWP-BU06', hex: '#3D5F6E', rgb: '61, 95, 110', family: 'Blues', role: 'Statement Wall' },
      { name: 'Warm Ochre', code: 'SWP-YL05', hex: '#C79F4B', rgb: '199, 159, 75', family: 'Yellows', role: 'Accent Niche' },
      { name: 'Graphite Core', code: 'SWP-BL04', hex: '#2F3338', rgb: '47, 51, 56', family: 'Blacks', role: 'Steel Trim' },
    ],
  },
  {
    id: 'scandinavian-interiors',
    name: 'Nordic Birch & Frost',
    category: 'Scandinavian Interiors',
    description:
      'Pale birch neutrals, cool fog grey, and quiet blue-green accents designed for bright, uncluttered minimalist homes.',
    roomImage: ROOM_IMAGES.smallRoom,
    swatches: [
      { name: 'Nordic Frost', code: 'SWP-WH07', hex: '#EFF1F2', rgb: '239, 241, 242', family: 'Whites', role: 'Ceiling & Walls' },
      { name: 'Birch Cream', code: 'SWP-OW06', hex: '#EDE6D8', rgb: '237, 230, 216', family: 'Off Whites', role: 'Warm Zone' },
      { name: 'Fog Gray', code: 'SWP-GR01', hex: '#D1D4D6', rgb: '209, 212, 214', family: 'Grays', role: 'Bedroom Wall' },
      { name: 'Quiet Taupe', code: 'SWP-NE03', hex: '#C2B7A7', rgb: '194, 183, 167', family: 'Neutrals', role: 'Built-ins' },
      { name: 'Fjord Slate', code: 'SWP-BU04', hex: '#637C8C', rgb: '99, 124, 140', family: 'Blues', role: 'Accent Wall' },
    ],
  },
  {
    id: 'warm-and-cozy-interiors',
    name: 'Hearthside Taupe & Brick',
    category: 'Warm and Cozy Interiors',
    description:
      'Inviting sand beige, soft rose clay, and deep roasted umber layers tailored for cozy family rooms and evenings in.',
    roomImage: ROOM_IMAGES.heroLivingRoom,
    swatches: [
      { name: 'Cream Silk', code: 'SWP-OW05', hex: '#F3ECE0', rgb: '243, 236, 224', family: 'Off Whites', role: 'Ceiling' },
      { name: 'Warm Beige', code: 'SWP-BE03', hex: '#D5C3AA', rgb: '213, 195, 170', family: 'Beiges', role: 'Primary Wall' },
      { name: 'Cinnamon Sand', code: 'SWP-OR02', hex: '#D2A184', rgb: '210, 161, 132', family: 'Oranges', role: 'Reading Corner' },
      { name: 'Heritage Brick', code: 'SWP-RD04', hex: '#944C45', rgb: '148, 76, 69', family: 'Reds', role: 'Fireplace Wall' },
      { name: 'Roasted Umber', code: 'SWP-BR06', hex: '#5E4434', rgb: '94, 68, 52', family: 'Browns', role: 'Library Millwork' },
    ],
  },
];

export const CURATED_COLLECTIONS: ColorCollection[] = [
  {
    id: 'best-neutral-paint-colors',
    title: 'Best Neutral Paint Colors',
    subtitle: 'Timeless architectural foundations',
    roomType: 'Whole Home',
    description:
      'Our most versatile whites, warm greiges, and limestone neutrals calibrated to hold balanced undertones from morning sun through evening lamplight.',
    bannerImage: ROOM_IMAGES.heroLivingRoom,
    swatches: [
      { name: 'Gallery Alabaster', code: 'SWP-OW01', hex: '#F3EFE7', rgb: '243, 239, 231', family: 'Off Whites' },
      { name: 'Warm Beige', code: 'SWP-BE03', hex: '#D5C3AA', rgb: '213, 195, 170', family: 'Beiges' },
      { name: 'Morning Linen', code: 'SWP-NE01', hex: '#DDD5C8', rgb: '221, 213, 200', family: 'Neutrals' },
      { name: 'Limestone Veil', code: 'SWP-GR02', hex: '#B9B5AC', rgb: '185, 181, 172', family: 'Grays' },
      { name: 'Quiet Taupe', code: 'SWP-NE03', hex: '#C2B7A7', rgb: '194, 183, 167', family: 'Neutrals' },
      { name: 'Warm Driftwood', code: 'SWP-NE05', hex: '#8F8476', rgb: '143, 132, 118', family: 'Neutrals' },
    ],
  },
  {
    id: 'modern-living-room-colors',
    title: 'Modern Living Room Colors',
    subtitle: 'Elevated warmth for gathering spaces',
    roomType: 'Living Room',
    description:
      'Architectural neutrals paired with deep slate accents and grounded clay tones to anchor sofas, timber flooring, and open sightlines.',
    bannerImage: ROOM_IMAGES.livingRoom,
    swatches: [
      { name: 'Crisp Cotton', code: 'SWP-WH02', hex: '#F4F3EE', rgb: '244, 243, 238', family: 'Whites' },
      { name: 'Stone Greige', code: 'SWP-NE04', hex: '#ACA396', rgb: '172, 163, 150', family: 'Neutrals' },
      { name: 'Urban Pewter', code: 'SWP-GR04', hex: '#888E93', rgb: '136, 142, 147', family: 'Grays' },
      { name: 'Slate Teal', code: 'SWP-BU06', hex: '#3D5F6E', rgb: '61, 95, 110', family: 'Blues' },
      { name: 'Charcoal Grey', code: 'SWP-GR07', hex: '#494E52', rgb: '73, 78, 82', family: 'Grays' },
      { name: 'Obsidian Matte', code: 'SWP-BL01', hex: '#232527', rgb: '35, 37, 39', family: 'Blacks' },
    ],
  },
  {
    id: 'bedroom-color-inspiration',
    title: 'Bedroom Color Inspiration',
    subtitle: 'Quiet palettes built for rest',
    roomType: 'Bedroom',
    description:
      'Muted coastal blues, whispered blush, and soft dove grays with low-contrast harmony to create a calm sanctuary at any hour.',
    bannerImage: ROOM_IMAGES.bedroom,
    swatches: [
      { name: 'Mist Horizon', code: 'SWP-BU01', hex: '#CFDCE3', rgb: '207, 220, 227', family: 'Blues' },
      { name: 'Ocean Breeze Blue', code: 'SWP-BU03', hex: '#7FA3B8', rgb: '127, 163, 184', family: 'Blues' },
      { name: 'Coastal Slate', code: 'SWP-BU05', hex: '#547388', rgb: '84, 115, 136', family: 'Blues' },
      { name: 'Dusty Rose', code: 'SWP-PK03', hex: '#D9A8AC', rgb: '217, 168, 172', family: 'Pinks' },
      { name: 'Pale Lavender', code: 'SWP-PU02', hex: '#CBC3D4', rgb: '203, 195, 212', family: 'Purples' },
      { name: 'Sea Salt White', code: 'SWP-WH06', hex: '#F0F3F2', rgb: '240, 243, 242', family: 'Whites' },
    ],
  },
  {
    id: 'kitchen-color-ideas',
    title: 'Kitchen Color Ideas',
    subtitle: 'Crisp walls & botanical cabinetry',
    roomType: 'Kitchen',
    description:
      'Luminous warm whites engineered to keep countertops bright, paired with rich sage, olive canopy, and deep navy cabinetry hues.',
    bannerImage: ROOM_IMAGES.kitchen,
    swatches: [
      { name: 'Warm Chalk', code: 'SWP-OW03', hex: '#F0EBDF', rgb: '240, 235, 223', family: 'Off Whites' },
      { name: 'Soft Eucalyptus', code: 'SWP-GN02', hex: '#BCC8B9', rgb: '188, 200, 185', family: 'Greens' },
      { name: 'Sage Green', code: 'SWP-GN03', hex: '#8FA38A', rgb: '143, 163, 138', family: 'Greens' },
      { name: 'Olive Canopy', code: 'SWP-GN05', hex: '#63755A', rgb: '99, 117, 90', family: 'Greens' },
      { name: 'Forest Moss', code: 'SWP-GN07', hex: '#3E503C', rgb: '62, 80, 60', family: 'Greens' },
      { name: 'Deep Harbor', code: 'SWP-BU07', hex: '#2D485E', rgb: '45, 72, 94', family: 'Blues' },
    ],
  },
  {
    id: 'small-room-color-ideas',
    title: 'Small Room Color Ideas',
    subtitle: 'Reflective tones that expand space',
    roomType: 'Study & Compact Spaces',
    description:
      'High-LRV whites, airy sand tones, and sheer mineral tints that bounce available light to make studios, hallways, and offices feel larger.',
    bannerImage: ROOM_IMAGES.smallRoom,
    swatches: [
      { name: 'Pure Gallery White', code: 'SWP-WH01', hex: '#F8F9F7', rgb: '248, 249, 247', family: 'Whites' },
      { name: 'Soft Ivory', code: 'SWP-OW02', hex: '#F5F0E6', rgb: '245, 240, 230', family: 'Off Whites' },
      { name: 'Nordic Frost', code: 'SWP-WH07', hex: '#EFF1F2', rgb: '239, 241, 242', family: 'Whites' },
      { name: 'Fog Gray', code: 'SWP-GR01', hex: '#D1D4D6', rgb: '209, 212, 214', family: 'Grays' },
      { name: 'Oatmeal Bisque', code: 'SWP-BE02', hex: '#DFD2BE', rgb: '223, 210, 190', family: 'Beiges' },
      { name: 'Dewdrop Mist', code: 'SWP-GN01', hex: '#D8E0D4', rgb: '216, 224, 212', family: 'Greens' },
    ],
  },
  {
    id: 'elegant-interior-colors',
    title: 'Elegant Interior Colors',
    subtitle: 'Rich depth for formal rooms',
    roomType: 'Dining Room',
    description:
      'Velvety taupe, heritage brick, merlot, and slate obsidian selected to add architectural gravitas to dining rooms, entryways, and salons.',
    bannerImage: ROOM_IMAGES.dining,
    swatches: [
      { name: 'Antique Parchment', code: 'SWP-BE01', hex: '#E8DEC8', rgb: '232, 222, 200', family: 'Beiges' },
      { name: 'Saddle Clay', code: 'SWP-BR03', hex: '#996D51', rgb: '153, 109, 81', family: 'Browns' },
      { name: 'Merlot Velvet', code: 'SWP-RD06', hex: '#633339', rgb: '99, 51, 57', family: 'Reds' },
      { name: 'Smoky Mauve', code: 'SWP-PU05', hex: '#6C5E6B', rgb: '108, 94, 107', family: 'Purples' },
      { name: 'Midnight Ink', code: 'SWP-BU08', hex: '#233447', rgb: '35, 52, 71', family: 'Blues' },
      { name: 'Charcoal Slate', code: 'SWP-BL02', hex: '#373A3E', rgb: '55, 58, 62', family: 'Blacks' },
    ],
  },
  {
    id: 'nature-inspired-collection',
    title: 'Nature Inspired Collection',
    subtitle: 'Botanical pigments & mineral earths',
    roomType: 'Indoor–Outdoor',
    description:
      'Directly inspired by coastal grass, terracotta clay, weathered cedar, and misty horizons for organic harmony throughout the home.',
    bannerImage: ROOM_IMAGES.kitchen,
    swatches: [
      { name: 'Sage Green', code: 'SWP-GN03', hex: '#8FA38A', rgb: '143, 163, 138', family: 'Greens' },
      { name: 'Moss Meadow', code: 'SWP-GN04', hex: '#768B6E', rgb: '118, 139, 110', family: 'Greens' },
      { name: 'Terracotta', code: 'SWP-OR04', hex: '#C66B4F', rgb: '198, 107, 79', family: 'Oranges' },
      { name: 'Warm Ochre', code: 'SWP-YL05', hex: '#C79F4B', rgb: '199, 159, 75', family: 'Yellows' },
      { name: 'Sandstone Trail', code: 'SWP-BE05', hex: '#BFA789', rgb: '191, 167, 137', family: 'Beiges' },
      { name: 'Cedar Bark', code: 'SWP-BR04', hex: '#805E47', rgb: '128, 94, 71', family: 'Browns' },
    ],
  },
  {
    id: 'trending-home-colors',
    title: 'Trending Home Colors',
    subtitle: 'Curated shades for contemporary living',
    roomType: 'Featured Edit',
    description:
      'Designer-favored plaster pinks, moody greens, warm putty neutrals, and heritage terracotta defining current residential interiors.',
    bannerImage: ROOM_IMAGES.dining,
    swatches: [
      { name: 'Putty Linen', code: 'SWP-NE02', hex: '#CEC4B4', rgb: '206, 196, 180', family: 'Neutrals' },
      { name: 'Terracotta', code: 'SWP-OR04', hex: '#C66B4F', rgb: '198, 107, 79', family: 'Oranges' },
      { name: 'Heritage Brick', code: 'SWP-RD04', hex: '#944C45', rgb: '148, 76, 69', family: 'Reds' },
      { name: 'Muted Blush', code: 'SWP-PK02', hex: '#E3C2C3', rgb: '227, 194, 195', family: 'Pinks' },
      { name: 'Olive Canopy', code: 'SWP-GN05', hex: '#63755A', rgb: '99, 117, 90', family: 'Greens' },
      { name: 'Coastal Slate', code: 'SWP-BU05', hex: '#547388', rgb: '84, 115, 136', family: 'Blues' },
    ],
  },
];
