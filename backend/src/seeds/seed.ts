import bcrypt from 'bcryptjs';
import { colorRepository } from '../repositories/color.repository';
import { patternRepository } from '../repositories/pattern.repository';
import { userRepository } from '../repositories/user.repository';
import { projectRepository } from '../repositories/project.repository';

export async function seedDatabase() {
  console.log('[Seed] Checking and seeding initial data...');

  // 1. Seed Comprehensive Curated Paint Library (14 Colour Families, 112 Shades)
  const hexToRgbStr = (hex: string) => {
    const clean = hex.replace('#', '');
    return `${parseInt(clean.slice(0, 2), 16)}, ${parseInt(clean.slice(2, 4), 16)}, ${parseInt(clean.slice(4, 6), 16)}`;
  };
  const baseFinishes = ['Matte', 'Eggshell', 'Satin', 'Semi-Gloss'];
  const buildColor = (
    code: string,
    name: string,
    hex: string,
    category: string,
    tags: string[],
    finishOptions = baseFinishes
  ) => ({
    code,
    name,
    hex: hex.toUpperCase(),
    rgb: hexToRgbStr(hex),
    brand: 'Smart Paint Co.',
    manufacturer: 'Smart Color Labs',
    finishOptions,
    category,
    tags,
    swatchImage: '',
  });

  const initialColors = [
    // 1. Whites (8)
    buildColor('SWP-W01', 'Pure Gallery White', '#FFFFFF', 'Whites', ['Crisp', 'Ceiling', 'Modern', 'Trim']),
    buildColor('SWP-W02', 'Misty White', '#F4F6F8', 'Whites', ['Clean', 'Minimalist', 'Kitchen', 'Modern']),
    buildColor('SWP-W03', 'Chalkboard Cotton', '#F8F8F5', 'Whites', ['Bright', 'Studio', 'Airy']),
    buildColor('SWP-W04', 'Frost Veil', '#F3F6F9', 'Whites', ['Cool', 'Bathroom', 'Fresh']),
    buildColor('SWP-W05', 'Arctic Porcelain', '#EEF2F5', 'Whites', ['Cool', 'Minimalist', 'Trim']),
    buildColor('SWP-W06', 'Linen Snow', '#FAF9F6', 'Whites', ['Soft', 'Bedroom', 'Bright']),
    buildColor('SWP-W07', 'Nordic Paper', '#F5F4F0', 'Whites', ['Scandinavian', 'Hallway', 'Clean']),
    buildColor('SWP-W08', 'Glacier Plaster', '#EFF1F2', 'Whites', ['Architectural', 'Loft', 'Neutral']),

    // 2. Off Whites (8)
    buildColor('SWP-OW01', 'Soft Ivory', '#FAF7F2', 'Off Whites', ['Warm', 'Timeless', 'Hallway', 'Bright'], ['Matte', 'Eggshell', 'Satin']),
    buildColor('SWP-OW02', 'Alabaster Cream', '#F2ECE1', 'Off Whites', ['Warm', 'Living Room', 'Classic']),
    buildColor('SWP-OW03', 'Warm Parchment', '#EFE8DC', 'Off Whites', ['Cozy', 'Dining Room', 'Traditional']),
    buildColor('SWP-OW04', 'Seashell Whisper', '#F6F1E9', 'Off Whites', ['Coastal', 'Bedroom', 'Airy']),
    buildColor('SWP-OW05', 'Silk Vanilla', '#F5EEDC', 'Off Whites', ['Inviting', 'Kitchen', 'Soft']),
    buildColor('SWP-OW06', 'Oat Milk', '#EDE5D7', 'Off Whites', ['Organic', 'Scandinavian', 'Calm']),
    buildColor('SWP-OW07', 'Chantilly Linen', '#F3EFEA', 'Off Whites', ['Subtle', 'Gallery', 'Elegant']),
    buildColor('SWP-OW08', 'Raw Canvas', '#EBE4D8', 'Off Whites', ['Earthy', 'Modern', 'Minimal']),

    // 3. Grays (8)
    buildColor('SWP-GR01', 'Silver Mist', '#D6D9DC', 'Grays', ['Light', 'Office', 'Balanced']),
    buildColor('SWP-GR02', 'Pebble Drift', '#BCC2C7', 'Grays', ['Cool', 'Hallway', 'Contemporary']),
    buildColor('SWP-GR03', 'Dove Wing', '#A8AEB4', 'Grays', ['Soft', 'Bedroom', 'Versatile']),
    buildColor('SWP-GR04', 'Slate Harbor', '#838C95', 'Grays', ['Balanced', 'Living Room', 'Crisp']),
    buildColor('SWP-GR05', 'Storm Pewter', '#6B747E', 'Grays', ['Dramatic', 'Study', 'Architectural']),
    buildColor('SWP-GR06', 'Graphite Ridge', '#525A63', 'Grays', ['Deep', 'Accent', 'Modern']),
    buildColor('SWP-GR07', 'Charcoal Grey', '#333A42', 'Grays', ['Modern', 'Dramatic', 'Study', 'Accent'], ['Matte', 'Eggshell', 'Semi-Gloss']),
    buildColor('SWP-GR08', 'Ironstone Cloud', '#94999E', 'Grays', ['Industrial', 'Kitchen', 'Refined']),

    // 4. Blacks (8)
    buildColor('SWP-BK01', 'Obsidian Matte', '#1C1F22', 'Blacks', ['Bold', 'Library', 'Luxury']),
    buildColor('SWP-BK02', 'Soot Charcoal', '#282B2E', 'Blacks', ['Cabinetry', 'Accent', 'Dramatic']),
    buildColor('SWP-BK03', 'Midnight Ink', '#1E242B', 'Blacks', ['Cool', 'Office', 'Modern']),
    buildColor('SWP-BK04', 'Cast Iron', '#2F3133', 'Blacks', ['Industrial', 'Exterior', 'Timeless']),
    buildColor('SWP-BK05', 'Caviar Velvet', '#232020', 'Blacks', ['Warm', 'Dining Room', 'Sophisticated']),
    buildColor('SWP-BK06', 'Volcanic Ash', '#383836', 'Blacks', ['Soft Black', 'Bedroom', 'Moody']),
    buildColor('SWP-BK07', 'Raven Slate', '#1A1D21', 'Blacks', ['Contrast', 'Trim', 'Architectural']),
    buildColor('SWP-BK08', 'Smoked Onyx', '#2E2A27', 'Blacks', ['Warm Black', 'Fireplace', 'Rich']),

    // 5. Beiges (8)
    buildColor('SWP-BG01', 'Warm Beige', '#D4C5B9', 'Beiges', ['Cozy', 'Living Room', 'Neutral', 'Classic'], ['Matte', 'Eggshell', 'Satin']),
    buildColor('SWP-BG02', 'Sand Dune', '#DFD3C3', 'Beiges', ['Bright', 'Coastal', 'Open Plan']),
    buildColor('SWP-BG03', 'Almond Bisque', '#D9C8B4', 'Beiges', ['Warm', 'Kitchen', 'Inviting']),
    buildColor('SWP-BG04', 'Travertine Stone', '#CBB9A6', 'Beiges', ['Natural', 'Spa', 'Minimal']),
    buildColor('SWP-BG05', 'Khaki Linen', '#C6B39A', 'Beiges', ['Tailored', 'Study', 'Timeless']),
    buildColor('SWP-BG06', 'Biscuit Clay', '#D2BDA8', 'Beiges', ['Soft', 'Hallway', 'Gentle']),
    buildColor('SWP-BG07', 'Wheatfield', '#D6C4A5', 'Beiges', ['Golden', 'Dining Room', 'Sunny']),
    buildColor('SWP-BG08', 'Driftwood Sand', '#BFA995', 'Beiges', ['Organic', 'Bedroom', 'Earthy']),

    // 6. Browns (8)
    buildColor('SWP-BR01', 'Roasted Almond', '#9E7B62', 'Browns', ['Warm', 'Cozy', 'Study']),
    buildColor('SWP-BR02', 'Saddle Leather', '#7D5A44', 'Browns', ['Heritage', 'Library', 'Rich']),
    buildColor('SWP-BR03', 'Walnut Bark', '#5F4333', 'Browns', ['Deep', 'Dining Room', 'Luxury']),
    buildColor('SWP-BR04', 'Espresso Bean', '#443025', 'Browns', ['Moody', 'Accent', 'Classic']),
    buildColor('SWP-BR05', 'Cinnamon Taupe', '#8F6A56', 'Browns', ['Earthy', 'Living Room', 'Autumn']),
    buildColor('SWP-BR06', 'Cocoa Umber', '#6B4F40', 'Browns', ['Grounded', 'Bedroom', 'Velvet']),
    buildColor('SWP-BR07', 'Chestnut Glow', '#8A563C', 'Browns', ['Inviting', 'Entryway', 'Warm']),
    buildColor('SWP-BR08', 'Pecan Shell', '#AD8A70', 'Browns', ['Organic', 'Kitchen', 'Soft']),

    // 7. Reds (8)
    buildColor('SWP-RD01', 'Crimson Library', '#8B2C32', 'Reds', ['Dramatic', 'Dining Room', 'Classic']),
    buildColor('SWP-RD02', 'Brick Hearth', '#A64638', 'Reds', ['Rustic', 'Fireplace', 'Warm']),
    buildColor('SWP-RD03', 'Garnet Velvet', '#6D232A', 'Reds', ['Luxury', 'Wine Room', 'Bold']),
    buildColor('SWP-RD04', 'Burgundy Estate', '#5B222D', 'Reds', ['Deep', 'Study', 'Formal']),
    buildColor('SWP-RD05', 'Venetian Clay', '#B24F41', 'Reds', ['Mediterranean', 'Accent', 'Artistic']),
    buildColor('SWP-RD06', 'Merlot Reserve', '#742B34', 'Reds', ['Rich', 'Evening', 'Statement']),
    buildColor('SWP-RD07', 'Rustic Paprika', '#9F3C2F', 'Reds', ['Energetic', 'Kitchen', 'Earthy']),
    buildColor('SWP-RD08', 'Rosewood Stain', '#884344', 'Reds', ['Muted', 'Bedroom', 'Refined']),

    // 8. Pinks (8)
    buildColor('SWP-PK01', 'Dusty Rose', '#C58882', 'Pinks', ['Elegant', 'Bedroom', 'Soft', 'Chic'], ['Matte', 'Eggshell', 'Satin']),
    buildColor('SWP-PK02', 'Blush Silk', '#EED6D3', 'Pinks', ['Airy', 'Nursery', 'Romantic']),
    buildColor('SWP-PK03', 'Peony Mist', '#E8C5C3', 'Pinks', ['Gentle', 'Dressing Room', 'Light']),
    buildColor('SWP-PK04', 'Ballet Slipper', '#F1DDD8', 'Pinks', ['Delicate', 'Powder Room', 'Soft']),
    buildColor('SWP-PK05', 'Mauve Quartz', '#C9A2A0', 'Pinks', ['Muted', 'Living Room', 'Sophisticated']),
    buildColor('SWP-PK06', 'Rosewater Clay', '#DCADA4', 'Pinks', ['Warm', 'Hallway', 'Inviting']),
    buildColor('SWP-PK07', 'Coral Petal', '#DF998C', 'Pinks', ['Cheerful', 'Breakfast Nook', 'Fresh']),
    buildColor('SWP-PK08', 'Velvet Fig Pink', '#A96B6D', 'Pinks', ['Grown-Up', 'Accent', 'Statement']),

    // 9. Oranges (8)
    buildColor('SWP-OR01', 'Terracotta', '#C86D51', 'Oranges', ['Bold', 'Dining Room', 'Warm', 'Rustic'], ['Matte', 'Eggshell', 'Satin']),
    buildColor('SWP-OR02', 'Apricot Wash', '#E8B698', 'Oranges', ['Soft', 'Sunroom', 'Welcoming']),
    buildColor('SWP-OR03', 'Spiced Clay', '#BE6E46', 'Oranges', ['Earthy', 'Living Room', 'Organic']),
    buildColor('SWP-OR04', 'Amber Ochre', '#C98249', 'Oranges', ['Artistic', 'Entryway', 'Rich']),
    buildColor('SWP-OR05', 'Burnt Sienna', '#A55132', 'Oranges', ['Heritage', 'Study', 'Bold']),
    buildColor('SWP-OR06', 'Warm Persimmon', '#D97B54', 'Oranges', ['Vibrant', 'Accent', 'Modern']),
    buildColor('SWP-OR07', 'Peach Plaster', '#ECC5AC', 'Oranges', ['Gentle', 'Bedroom', 'Glowing']),
    buildColor('SWP-OR08', 'Copper Canyon', '#B46042', 'Oranges', ['Southwestern', 'Lounge', 'Warm']),

    // 10. Yellows (8)
    buildColor('SWP-YL01', 'Buttercream Light', '#F6E8B8', 'Yellows', ['Sunny', 'Kitchen', 'Cheerful']),
    buildColor('SWP-YL02', 'Honey Linen', '#E5C981', 'Yellows', ['Warm', 'Breakfast Nook', 'Cozy']),
    buildColor('SWP-YL03', 'Golden Ochre', '#C99E46', 'Yellows', ['Heritage', 'Dining Room', 'Bold']),
    buildColor('SWP-YL04', 'Mustard Velvet', '#B88D38', 'Yellows', ['Mid-Century', 'Accent', 'Rich']),
    buildColor('SWP-YL05', 'Pale Chamomile', '#F2E4C2', 'Yellows', ['Soft', 'Hallway', 'Bright']),
    buildColor('SWP-YL06', 'Saffron Mist', '#E0BE73', 'Yellows', ['Inviting', 'Studio', 'Lively']),
    buildColor('SWP-YL07', 'Warm Straw', '#DAC28B', 'Yellows', ['Natural', 'Sunroom', 'Classic']),
    buildColor('SWP-YL08', 'Marigold Glow', '#D6A647', 'Yellows', ['Statement', 'Entryway', 'Warm']),

    // 11. Greens (8)
    buildColor('SWP-GN01', 'Sage Green', '#84A98C', 'Greens', ['Earthy', 'Bedroom', 'Relaxing', 'Nature']),
    buildColor('SWP-GN02', 'Eucalyptus Mist', '#A5B8A8', 'Greens', ['Spa', 'Bathroom', 'Calm']),
    buildColor('SWP-GN03', 'Olive Grove', '#6B7A58', 'Greens', ['Organic', 'Kitchen', 'Grounded']),
    buildColor('SWP-GN04', 'Pine Canopy', '#3F5A4A', 'Greens', ['Deep', 'Cabinetry', 'Luxury']),
    buildColor('SWP-GN05', 'Moss Terrace', '#5B6F52', 'Greens', ['Natural', 'Study', 'Timeless']),
    buildColor('SWP-GN06', 'Celadon Dew', '#C2D1C4', 'Greens', ['Light', 'Living Room', 'Fresh']),
    buildColor('SWP-GN07', 'Forest Retreat', '#2E453B', 'Greens', ['Dramatic', 'Library', 'Rich']),
    buildColor('SWP-GN08', 'Lichen Grey-Green', '#94A194', 'Greens', ['Muted', 'Hallway', 'Balanced']),

    // 12. Blues (8)
    buildColor('SWP-BL01', 'Ocean Breeze Blue', '#2B6CB0', 'Blues', ['Calm', 'Living Room', 'Accent', 'Cool']),
    buildColor('SWP-BL02', 'Coastal Mist', '#C2D4DD', 'Blues', ['Airy', 'Bathroom', 'Soft']),
    buildColor('SWP-BL03', 'Chambray Sky', '#91B1C4', 'Blues', ['Relaxing', 'Bedroom', 'Light']),
    buildColor('SWP-BL04', 'Slate Harbor Blue', '#4E6E81', 'Blues', ['Balanced', 'Dining Room', 'Classic']),
    buildColor('SWP-BL05', 'Deep Admiral', '#263B52', 'Blues', ['Bold', 'Library', 'Luxury']),
    buildColor('SWP-BL06', 'Aegean Tile', '#3C6E85', 'Blues', ['Coastal', 'Kitchen', 'Refined']),
    buildColor('SWP-BL07', 'Morning Fog Blue', '#B1C0CA', 'Blues', ['Quiet', 'Nursery', 'Cool']),
    buildColor('SWP-BL08', 'Prussian Ink', '#1E3144', 'Blues', ['Dramatic', 'Accent', 'Timeless']),

    // 13. Purples (8)
    buildColor('SWP-PR01', 'Lavender Ash', '#B8AEC4', 'Purples', ['Soft', 'Bedroom', 'Restful']),
    buildColor('SWP-PR02', 'Wisteria Haze', '#CBBFD6', 'Purples', ['Airy', 'Studio', 'Delicate']),
    buildColor('SWP-PR03', 'Smoked Plum', '#5F4359', 'Purples', ['Luxury', 'Dining Room', 'Moody']),
    buildColor('SWP-PR04', 'Heather Velvet', '#8C738B', 'Purples', ['Muted', 'Living Room', 'Elegant']),
    buildColor('SWP-PR05', 'Aubergine Dusk', '#473044', 'Purples', ['Dramatic', 'Powder Room', 'Rich']),
    buildColor('SWP-PR06', 'Lilac Plaster', '#D8CEE0', 'Purples', ['Bright', 'Nursery', 'Gentle']),
    buildColor('SWP-PR07', 'Thistle Grey', '#9C8FA0', 'Purples', ['Architectural', 'Hallway', 'Balanced']),
    buildColor('SWP-PR08', 'Mulberry Ink', '#6D4558', 'Purples', ['Warm', 'Accent', 'Evening']),

    // 14. Neutrals (8)
    buildColor('SWP-NT01', 'Warm Greige', '#C7BFB5', 'Neutrals', ['Versatile', 'Living Room', 'Modern']),
    buildColor('SWP-NT02', 'Stone Putty', '#B5ADA3', 'Neutrals', ['Balanced', 'Hallway', 'Timeless']),
    buildColor('SWP-NT03', 'Limestone Mist', '#D3CDC3', 'Neutrals', ['Open Plan', 'Soft', 'Classic']),
    buildColor('SWP-NT04', 'Taupe Whisper', '#A79D92', 'Neutrals', ['Sophisticated', 'Bedroom', 'Calm']),
    buildColor('SWP-NT05', 'Clay Greige', '#958B80', 'Neutrals', ['Grounded', 'Kitchen', 'Organic']),
    buildColor('SWP-NT06', 'Fossil Pebble', '#837B73', 'Neutrals', ['Architectural', 'Study', 'Rich']),
    buildColor('SWP-NT07', 'Birch Bark', '#CFC9C0', 'Neutrals', ['Scandinavian', 'Bright', 'Subtle']),
    buildColor('SWP-NT08', 'Cashmere Taupe', '#B9B0A4', 'Neutrals', ['Refined', 'Dining Room', 'Warm']),
  ];

  for (const color of initialColors) {
    const existing = await colorRepository.findByName(color.name);
    if (!existing) {
      await colorRepository.create(color);
    } else if (!existing.code && color.code) {
      await colorRepository.update(existing._id.toString(), { code: color.code });
    }
  }

  // 2. Seed Sample Patterns
  const initialPatterns = [
    {
      name: 'Geometric',
      description: 'Contemporary Scandinavian diamond and chevron geometric layout',
      category: 'Modern',
      style: 'Geometric Minimalist',
      imageUrl: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=600&auto=format&fit=crop&q=80',
      scalingInfo: { scale: 1.2, repeat: 'repeat' },
    },
    {
      name: 'Floral',
      description: 'Botanical foliage with subtle organic floral accents',
      category: 'Organic',
      style: 'Botanical Vintage',
      imageUrl: 'https://images.unsplash.com/photo-1579783900882-c0d3dad7b119?w=600&auto=format&fit=crop&q=80',
      scalingInfo: { scale: 1.0, repeat: 'repeat' },
    },
    {
      name: 'Minimal Lines',
      description: 'Refined architectural pinstripes and rhythmic linework',
      category: 'Minimal',
      style: 'Architectural Line Art',
      imageUrl: 'https://images.unsplash.com/photo-1550684848-fac1c5b4e853?w=600&auto=format&fit=crop&q=80',
      scalingInfo: { scale: 1.5, repeat: 'repeat' },
    },
    {
      name: 'Abstract',
      description: 'Curated fluid pastel shapes and soft sculptural forms',
      category: 'Artistic',
      style: 'Abstract Expressionist',
      imageUrl: 'https://images.unsplash.com/photo-1541701494587-cb58502866ab?w=600&auto=format&fit=crop&q=80',
      scalingInfo: { scale: 1.0, repeat: 'repeat' },
    },
    {
      name: 'Brick Texture',
      description: 'Authentic loft exposed white painted masonry brick texture',
      category: 'Textured',
      style: 'Industrial Loft',
      imageUrl: 'https://images.unsplash.com/photo-1513694203232-719a280e022f?w=600&auto=format&fit=crop&q=80',
      scalingInfo: { scale: 0.8, repeat: 'repeat' },
    },
  ];

  for (const pattern of initialPatterns) {
    const existing = await patternRepository.findByName(pattern.name);
    if (!existing) {
      await patternRepository.create(pattern);
    }
  }

  // 3. Seed Default Admin User
  const adminEmail = (process.env.ADMIN_DEFAULT_EMAIL || 'admin@smartpaint.com').toLowerCase();
  let adminUser = await userRepository.findByEmail(adminEmail);
  if (!adminUser) {
    const adminPassword = process.env.ADMIN_DEFAULT_PASSWORD || 'Admin123!';
    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash(adminPassword, salt);

    adminUser = await userRepository.create({
      name: 'Smart Paint Administrator',
      email: adminEmail,
      passwordHash,
      role: 'ADMIN',
      favoriteColors: [],
      favoritePatterns: [],
    });
    console.log(`[Seed] Seeded default administrator: ${adminEmail}`);
  }

  // 4. Seed Demo User & Sample Projects
  const demoEmails = ['designer@smartpaint.com', 'mehekshaik416@gmail.com'];
  let demoUser: any = null;

  for (const demoEmail of demoEmails) {
    let u = await userRepository.findByEmail(demoEmail);
    if (!u) {
      const salt = await bcrypt.genSalt(10);
      const passwordHash = await bcrypt.hash('User123!', salt);

      u = await userRepository.create({
        name: demoEmail.includes('mehek') ? 'Mehek Shaik' : 'Mehek Interior Studio',
        email: demoEmail,
        passwordHash,
        role: 'USER',
        favoriteColors: ['Ocean Breeze Blue', 'Sage Green'],
        favoritePatterns: ['Geometric'],
      });
      console.log(`[Seed] Seeded default designer user: ${demoEmail}`);
    }
    if (!demoUser) {
      demoUser = u;
    }
  }

  // Seed sample starter project for demo user
  const userProjects = await projectRepository.findByUserId(demoUser._id.toString());
  if (userProjects.length === 0) {
    await projectRepository.create({
      userId: demoUser._id,
      name: 'Sunlit Scandinavian Living Room',
      originalImageUrl: 'https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?w=1200&auto=format&fit=crop&q=80',
      wallSelections: [
        {
          id: 'wall-1',
          name: 'Main Accent Wall',
          points: [
            { x: 120, y: 140 },
            { x: 680, y: 130 },
            { x: 670, y: 520 },
            { x: 130, y: 540 },
          ],
          colorHex: '#84A98C',
          finish: 'Eggshell',
          opacity: 0.85,
        },
      ],
      appliedColors: [
        {
          wallId: 'wall-1',
          colorName: 'Sage Green',
          hex: '#84A98C',
          finish: 'Eggshell',
        },
      ],
      appliedPatterns: [],
      settings: {
        brightness: 105,
        contrast: 102,
        opacity: 0.85,
        blendMode: 'multiply',
      },
    });

    await projectRepository.create({
      userId: demoUser._id,
      name: 'Contemporary Bedroom Renovation',
      originalImageUrl: 'https://images.unsplash.com/photo-1616594039964-ae9021a400a0?w=1200&auto=format&fit=crop&q=80',
      wallSelections: [
        {
          id: 'wall-headboard',
          name: 'Headboard Wall',
          points: [
            { x: 180, y: 160 },
            { x: 740, y: 170 },
            { x: 730, y: 580 },
            { x: 170, y: 560 },
          ],
          colorHex: '#2B6CB0',
          finish: 'Matte',
          opacity: 0.8,
        },
      ],
      appliedColors: [
        {
          wallId: 'wall-headboard',
          colorName: 'Ocean Breeze Blue',
          hex: '#2B6CB0',
          finish: 'Matte',
        },
      ],
      appliedPatterns: [],
      settings: {
        brightness: 100,
        contrast: 100,
        opacity: 0.8,
        blendMode: 'multiply',
      },
    });

    console.log('[Seed] Seeded sample starter projects.');
  }

  console.log('[Seed] Database initialization complete.');
}
