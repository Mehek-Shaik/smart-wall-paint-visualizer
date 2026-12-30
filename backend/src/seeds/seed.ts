import bcrypt from 'bcryptjs';
import { colorRepository } from '../repositories/color.repository';
import { patternRepository } from '../repositories/pattern.repository';
import { userRepository } from '../repositories/user.repository';
import { projectRepository } from '../repositories/project.repository';

export async function seedDatabase() {
  console.log('[Seed] Checking and seeding initial data...');

  // 1. Seed Sample Colours
  const initialColors = [
    {
      name: 'Ocean Breeze Blue',
      hex: '#2B6CB0',
      rgb: '43, 108, 176',
      brand: 'Smart Paint Co.',
      manufacturer: 'Smart Color Labs',
      finishOptions: ['Matte', 'Eggshell', 'Satin', 'Semi-Gloss'],
      category: 'Blue',
      tags: ['Calm', 'Living Room', 'Accent', 'Cool'],
      swatchImage: '',
    },
    {
      name: 'Soft Ivory',
      hex: '#FAF7F2',
      rgb: '250, 247, 242',
      brand: 'Smart Paint Co.',
      manufacturer: 'Smart Color Labs',
      finishOptions: ['Matte', 'Eggshell', 'Satin'],
      category: 'Neutral',
      tags: ['Warm', 'Timeless', 'Hallway', 'Bright'],
      swatchImage: '',
    },
    {
      name: 'Sage Green',
      hex: '#84A98C',
      rgb: '132, 169, 140',
      brand: 'Smart Paint Co.',
      manufacturer: 'Smart Color Labs',
      finishOptions: ['Matte', 'Eggshell', 'Satin', 'Semi-Gloss'],
      category: 'Green',
      tags: ['Earthy', 'Bedroom', 'Relaxing', 'Nature'],
      swatchImage: '',
    },
    {
      name: 'Warm Beige',
      hex: '#D4C5B9',
      rgb: '212, 197, 185',
      brand: 'Smart Paint Co.',
      manufacturer: 'Smart Color Labs',
      finishOptions: ['Matte', 'Eggshell', 'Satin'],
      category: 'Neutral',
      tags: ['Cozy', 'Living Room', 'Neutral', 'Classic'],
      swatchImage: '',
    },
    {
      name: 'Terracotta',
      hex: '#C86D51',
      rgb: '200, 109, 81',
      brand: 'Smart Paint Co.',
      manufacturer: 'Smart Color Labs',
      finishOptions: ['Matte', 'Eggshell', 'Satin'],
      category: 'Earth Tone',
      tags: ['Bold', 'Dining Room', 'Warm', 'Rustic'],
      swatchImage: '',
    },
    {
      name: 'Charcoal Grey',
      hex: '#333A42',
      rgb: '51, 58, 66',
      brand: 'Smart Paint Co.',
      manufacturer: 'Smart Color Labs',
      finishOptions: ['Matte', 'Eggshell', 'Semi-Gloss'],
      category: 'Grey',
      tags: ['Modern', 'Dramatic', 'Study', 'Accent'],
      swatchImage: '',
    },
    {
      name: 'Misty White',
      hex: '#F4F6F8',
      rgb: '244, 246, 248',
      brand: 'Smart Paint Co.',
      manufacturer: 'Smart Color Labs',
      finishOptions: ['Matte', 'Eggshell', 'Satin', 'Semi-Gloss'],
      category: 'Neutral',
      tags: ['Clean', 'Minimalist', 'Kitchen', 'Modern'],
      swatchImage: '',
    },
    {
      name: 'Dusty Rose',
      hex: '#C58882',
      rgb: '197, 136, 130',
      brand: 'Smart Paint Co.',
      manufacturer: 'Smart Color Labs',
      finishOptions: ['Matte', 'Eggshell', 'Satin'],
      category: 'Pastel',
      tags: ['Elegant', 'Bedroom', 'Soft', 'Chic'],
      swatchImage: '',
    },
  ];

  for (const color of initialColors) {
    const existing = await colorRepository.findByName(color.name);
    if (!existing) {
      await colorRepository.create(color);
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
