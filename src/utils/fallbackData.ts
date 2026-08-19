export const FALLBACK_PRODUCTS = [
  {
    id: 'prod-beluga-101',
    name: 'Imperial Beluga Caviar',
    slug: 'imperial-beluga',
    description: 'Sourced from the majestic Huso huso sturgeon, our Imperial Beluga represents the absolute pinnacle of caviar craftsmanship. Characterized by exceptionally large, glossy pearls of silver-grey hue, it offers a sublime, creamy texture with a delicate, buttery finish that lingers on the palate.',
    shortDescription: 'The absolute pinnacle of caviar. Large silver-grey pearls with a buttery finish.',
    price: 1400.00,
    stock: 15,
    weights: [30.0, 50.0, 125.0, 250.0],
    imageUris: ['/images/products/beluga.jpg'],
    origin: 'Caspian Sea Basin',
    tastingNotes: ['Rich Butter', 'Roasted Hazelnut', 'Creamy Undertones'],
    servingSuggestions: ['Serve chilled on a mother-of-pearl spoon', 'Pair with warm toasted blinis and crème fraîche', 'Enjoy neat to appreciate the velvety melt'],
    storageInfo: 'Store refrigerated at -2°C to +2°C. Once opened, consume within 24 hours.',
    category: 'Beluga',
    isActive: true,
  },
  {
    id: 'prod-oscietra-102',
    name: 'Royal Oscietra Caviar',
    slug: 'royal-oscietra',
    description: 'Renowned for its deep amber pearls and robust, complex profile, our Royal Oscietra is harvested from the Acipenser gueldenstaedtii sturgeon. Each selection offers a distinct, velvety pop followed by a sophisticated, nutty flavor profile with crisp sea minerals.',
    shortDescription: 'Sophisticated and nutty. Golden-brown amber pearls with a robust sea mineral finish.',
    price: 700.00,
    stock: 24,
    weights: [30.0, 50.0, 125.0, 250.0],
    imageUris: ['/images/products/oscietra.jpg'],
    origin: 'Central Caspian Sea',
    tastingNotes: ['Toasted Walnut', 'Crisp Marine', 'Creamy Finish'],
    servingSuggestions: ['Enjoy pur (alone) to capture full complexity', 'Pair with a chilled mother-of-pearl serving spoon', 'Complement with lightly salted organic egg points'],
    storageInfo: 'Store refrigerated at -2°C to +2°C. Keep sealed until consumption.',
    category: 'Oscietra',
    isActive: true,
  },
  {
    id: 'prod-almas-103',
    name: 'Golden Almas Albino Caviar',
    slug: 'golden-almas',
    description: 'The legendary Almas Caviar is the rarest culinary delicacy in existence, sourced from rare albino sturgeons. Possessing a shimmering, light-golden color, it is celebrated for its highly refined, intensely creamy palate with complex floral notes.',
    shortDescription: 'The rarest caviar in the world. Shimmering light-golden albino pearls with floral notes.',
    price: 3500.00,
    stock: 5,
    weights: [30.0, 50.0, 125.0],
    imageUris: ['/images/products/almas.jpg'],
    origin: 'Southern Caspian Sea',
    tastingNotes: ['Sweet Butter', 'Almond Paste', 'Delicate Florals'],
    servingSuggestions: ['Serve on toasted brioche points', 'Enjoy neat with a sip of pure mineral spring water'],
    storageInfo: 'Store under strict temperature controls (-2°C to +2°C).',
    category: 'Reserve',
    isActive: true,
  },
  {
    id: 'prod-siberian-104',
    name: 'Siberian Sturgeon Caviar (Baerii)',
    slug: 'siberian-baerii',
    description: 'Harvested from the Siberian Acipenser baerii sturgeon, this caviar features small to medium, dark-grey to jet-black pearls. It has a glossy, delicate appearance and delivers an exceptionally pure, clean, and sea-salty mineral flavor.',
    shortDescription: 'Pure and clean mineral flavor. Small to medium glossy jet-black pearls.',
    price: 440.00,
    stock: 45,
    weights: [30.0, 50.0, 125.0, 250.0],
    imageUris: ['/images/products/siberian.jpg'],
    origin: 'Lake Baikal Basin',
    tastingNotes: ['Ocean Minerals', 'Light Brine', 'Earthy Finish'],
    servingSuggestions: ['Accompany with fresh oysters', 'Pair with warm fingerling potato rounds and crème fraîche'],
    storageInfo: 'Store refrigerated at -2°C to +2°C.',
    category: 'Siberian',
    isActive: true,
  },
  {
    id: 'prod-kaluga-105',
    name: 'Amur Kaluga Caviar',
    slug: 'amur-kaluga',
    description: 'Originating from the Kaluga sturgeon (Huso dauricus), these large, dark-bronze pearls boast a firm texture and a rich, savory body. The flavor is robust yet smooth, offering a delightful combination of nuttiness and light sea brine.',
    shortDescription: 'Bold bronze pearls. Firm texture with a robust savory nuttiness.',
    price: 600.00,
    stock: 30,
    weights: [30.0, 50.0, 125.0, 250.0],
    imageUris: ['/images/products/kaluga.jpg'],
    origin: 'Amur River Valley',
    tastingNotes: ['Warm Oak', 'Toasted Sesame', 'Bold Butter'],
    servingSuggestions: ['Exquisite with soft scrambled organic eggs', 'Pair with a mother-of-pearl spoon and toasted brioche'],
    storageInfo: 'Keep chilled between -2°C and +2°C.',
    category: 'Kaluga',
    isActive: true,
  },
  {
    id: 'prod-sevruga-106',
    name: 'Classic Sevruga Caviar',
    slug: 'classic-sevruga',
    description: 'Our Classic Sevruga is sourced from the Acipenser stellatus sturgeon. Its small, steel-grey pearls possess a fragile shell that yields a concentrated, intense marine flavor profile with a sharp, clean finish.',
    shortDescription: 'Concentrated marine flavors. Fragile steel-grey pearls with intense umami.',
    price: 530.00,
    stock: 18,
    weights: [30.0, 50.0, 125.0],
    imageUris: ['/images/products/sevruga.jpg'],
    origin: 'Northern Caspian Sea',
    tastingNotes: ['Concentrated Brine', 'Sea Breeze', 'Intense Umami'],
    servingSuggestions: ['Serve with warm blinis and crème fraîche', 'Excellent garnish for premium seafood tartare'],
    storageInfo: 'Store at -2°C to +2°C. Keep tightly sealed.',
    category: 'Sevruga',
    isActive: true,
  },
  {
    id: 'prod-reserve-107',
    name: 'The Caviarist Private Reserve',
    slug: 'private-reserve',
    description: 'A custom, cellar-aged blend of the finest seasonal Oscietra and Beluga harvests, curated exclusively by our Master Caviarist. Very limited availability. This selection represents the pinnacle of complex flavor development.',
    shortDescription: 'Cellar-aged signature blend. Deep truffly notes with complex oak aging.',
    price: 2000.00,
    stock: 8,
    weights: [50.0, 125.0, 250.0],
    imageUris: ['/images/products/reserve.jpg'],
    origin: 'Caspian Sea Basin',
    tastingNotes: ['Aged Oak', 'Deep Truffle', 'Creamy Hazelnut'],
    servingSuggestions: ['Taste neat to appreciate aging notes', 'Pair with light warm blinis and high-end seafood garnishes'],
    storageInfo: 'Keep chilled between -2°C and +2°C. Consume within 12 hours of opening.',
    category: 'Reserve',
    isActive: true,
  }
];

export const FALLBACK_CMS = {
  key: 'homepage',
  heroTitle: 'THE APEX OF LUXURY CAVIAR',
  heroSubtitle: 'Sourced from the most pristine Caspian waters. Curated for the true connoisseur.',
  heroCtaText: 'Explore the Collection',
  storyTitle: 'Crafted by Heritage. Refined by Time.',
  storyBody: 'At The Caviarist, we believe caviar is not merely a delicacy—it is an art form. Our generations-long relationships with sustainable sturgeon sanctuaries ensure that only the most exquisite pearls reach your table. Every tin is graded, selected, and vacuum-sealed by hand to deliver pure indulgence.',
  storyKeywords: ['Exclusivity', 'Prestige', 'Sustainability'],
};

export const FALLBACK_BANNERS = [
  {
    id: 'mock-banner-1',
    title: 'The Albino Gold Collection',
    subtitle: 'Indulge in Almas, the rarest caviar on Earth. Limited allocation available.',
    imageUri: '/images/banners/almas-banner.jpg',
    link: '/collection/golden-almas',
    isActive: true,
    type: 'HERO',
  },
  {
    id: 'mock-banner-2',
    title: 'Complimentary Armored Fresh Delivery',
    subtitle: 'Receive free next-day cold-chain shipping across the UAE on all orders over 2,000 AED.',
    imageUri: '/images/banners/shipping-banner.jpg',
    link: null,
    isActive: true,
    type: 'PROMO',
  }
];

export const FALLBACK_POSTS = [
  {
    id: 'post-1',
    title: 'The Art of Caviar Presentation: A Connoisseur’s Guide',
    slug: 'art-of-caviar-presentation',
    metaTitle: 'The Art of Caviar Presentation | The Caviarist',
    metaDescription: 'Discover the finest serving methods, presentation tips, and culinary accompaniments for Beluga, Oscietra, and Sevruga caviar.',
    ogImage: '/images/blog/presentation-guide.jpg',
    category: 'Gastronomy',
    author: 'Jean-Pierre Laurent',
    featuredImage: '/images/blog/presentation-guide.jpg',
    content: `<h3>A Symphony of Pearls and Presentation</h3>
<p>To experience caviar is to engage in a ritual of sensory indulgence. While caviar is extraordinary on its own, presenting it with the correct accompaniments elevates the flavor profiles to new heights. Below, we share the definitive guidelines for presenting our signature collections.</p>

<h4>1. The Crème Fraîche and Blini Accompaniment</h4>
<p>There is a reason warm blinis and crème fraîche is the quintessential caviar accompaniment. The light, airy texture of the blini and the subtle tang of crème fraîche enhance the rich, buttery fat of the caviar pearls without overpowering the delicate finish. We recommend serving our <strong>Imperial Beluga</strong> alongside hand-crafted warm buckwheat blinis.</p>

<blockquote>"The creamy tang of fresh crème fraîche lifts the mineral complexity of the sturgeon pearls, creating a harmonious balance that lingers long after the tasting." - Jean-Pierre Laurent</blockquote>

<h4>2. Chilled Purified Mineral Water</h4>
<p>A clean palate is peerless. Chilled, high-quality purified mineral spring water, served cold, offers a clean and neutral counterpart to the intense marine notes of <strong>Classic Sevruga</strong> or <strong>Royal Oscietra</strong>. The fresh water cleanses the taste buds between bites without introducing any competing flavors.</p>

<h4>3. Serving Etiquette</h4>
<ul>
  <li>Always serve caviar chilled using a glass, crystal, or silver bowl filled with crushed ice.</li>
  <li>Never use metal or stainless steel spoons, as they oxidize the caviar and impart a metallic taste. Only use Mother-of-Pearl, bone, or gold spoons.</li>
  <li>Allow the caviar to sit at room temperature for 5-10 minutes before serving to release its full aromatic profile.</li>
</ul>`,
    tags: ['pairing', 'presentation', 'gastronomy', 'beluga'],
    status: 'PUBLISHED',
    publishedAt: '2026-05-15T12:00:00Z',
    createdAt: '2026-05-15T12:00:00Z',
    updatedAt: '2026-05-15T12:00:00Z'
  },
  {
    id: 'post-2',
    title: 'Sourcing the World’s Rarest Sturgeon Pearls',
    slug: 'sourcing-rarest-sturgeon-pearls',
    metaTitle: 'Sourcing Rarest Caviar Pearls | The Caviarist',
    metaDescription: 'An exclusive look behind the scenes at our sustainable sturgeon sanctuaries in the Caspian Sea basin.',
    ogImage: '/images/blog/sourcing-sanctuary.jpg',
    category: 'Heritage',
    author: 'Elena Rostova',
    featuredImage: '/images/blog/sourcing-sanctuary.jpg',
    content: `<h3>The Sanctuary of the Ancients</h3>
<p>True luxury requires time, heritage, and absolute respect for nature. At The Caviarist, we reject mass production in favor of sustainable, artisanal aquaculture. Our sturgeons are raised in clean, deep-water sanctuaries fed by the natural currents of the Caspian Sea basin.</p>

<h4>The Journey of Almas</h4>
<p>The legendary Albino Almas Caviar is harvested from sturgeons that take up to 25 years to mature. Because albino sturgeons are extremely rare, our Master Graders inspect each specimen individually, selecting only those pearls that exhibit the perfect translucent gold coloration and structural integrity.</p>

<h4>Why Sustainability Matters</h4>
<p>By protecting wild sturgeon populations and adhering to strict CITES guidelines, we guarantee that the heritage of caviar harvesting survives for future generations. Each tin we sell is fully traceable, bearing a unique Lloyd's transport registry certificate to guarantee authentic, ethical provenance.</p>`,
    tags: ['heritage', 'sustainability', 'almas', 'sourcing'],
    status: 'PUBLISHED',
    publishedAt: '2026-05-20T10:00:00Z',
    createdAt: '2026-05-20T10:00:00Z',
    updatedAt: '2026-05-20T10:00:00Z'
  },
  {
    id: 'post-3',
    title: 'Understanding Caviar Grading: Color, Texture & Pop',
    slug: 'understanding-caviar-grading',
    metaTitle: 'Guide to Caviar Grading & Selection | The Caviarist',
    metaDescription: 'Learn how luxury caviar is graded by experts based on size, color uniformity, texture, and the perfect pop.',
    ogImage: '/images/blog/grading-pearls.jpg',
    category: 'Education',
    author: 'Marcus Vance',
    featuredImage: '/images/blog/grading-pearls.jpg',
    content: `<h3>The Vocabulary of the Grader</h3>
<p>Much like a master tea or oil taster evaluates fine regional harvests, a Master Caviar Grader evaluates sturgeon pearls using four main dimensions: size, color, firmness, and scent. Understanding these factors will help you select the ideal variety for your next tasting event.</p>

<h4>The Four Dimensions of Quality</h4>
<ol>
  <li><strong>Egg Size:</strong> Larger eggs (usually above 3mm) are associated with older sturgeon species like Beluga, and are generally more expensive due to their rarity and luxurious mouthfeel.</li>
  <li><strong>Color Uniformity:</strong> The color should be consistent across the tin. Ranging from jet black to golden-amber and translucent silver, the hues speak to the species and water conditions.</li>
  <li><strong>Firmness (The "Pop"):</strong> Premium caviar should offer a velvety yet distinct pop when pressed against the roof of the mouth, releasing its creamy butter-fat center. If it is too soft or mushy, it is graded lower.</li>
  <li><strong>Fragrance:</strong> Luxury caviar has a subtle, clean, ocean-breeze fragrance. Any fishy or strong metallic aroma indicates poor handling or oxidation.</li>
</ol>`,
    tags: ['education', 'grading', 'quality', 'guide'],
    status: 'PUBLISHED',
    publishedAt: '2026-05-25T14:30:00Z',
    createdAt: '2026-05-25T14:30:00Z',
    updatedAt: '2026-05-25T14:30:00Z'
  }
];

export const FALLBACK_INSTAGRAM = [
  {
    id: 'ig-1',
    mediaId: 'ig_post_1001',
    mediaUrl: '/images/blog/pairing-guide.jpg',
    permalink: 'https://instagram.com/p/C_caviar1',
    caption: 'Sensory excellence: Golden Almas caviar presented on a hand-carved mother-of-pearl spoon. The absolute apex of gastronomy. #TheCaviarist #Almas #LuxuryTasting',
    isFeatured: true,
    taggedProducts: ['golden-almas'],
    createdAt: '2026-05-28T16:00:00Z'
  },
  {
    id: 'ig-2',
    mediaId: 'ig_post_1002',
    mediaUrl: '/images/products/beluga.jpg',
    permalink: 'https://instagram.com/p/C_caviar2',
    caption: 'Caspian dreams. Our signature Imperial Beluga pearls, hand-selected for size, color uniformity, and the perfect buttery melt. #Beluga #SustainablySourced',
    isFeatured: true,
    taggedProducts: ['imperial-beluga'],
    createdAt: '2026-05-29T11:30:00Z'
  },
  {
    id: 'ig-3',
    mediaId: 'ig_post_1003',
    mediaUrl: '/images/products/oscietra.jpg',
    permalink: 'https://instagram.com/p/C_caviar3',
    caption: 'The art of presentation. Silver-rimmed crystal bowl filled with Royal Oscietra amber pearls on crushed ice. #CaviarGrading #Connoisseur',
    isFeatured: true,
    taggedProducts: ['royal-oscietra'],
    createdAt: '2026-05-30T18:45:00Z'
  },
  {
    id: 'ig-4',
    mediaId: 'ig_post_1004',
    mediaUrl: '/images/products/reserve.jpg',
    permalink: 'https://instagram.com/p/C_caviar4',
    caption: 'Behind the vault: A limited batch of our cellar-aged Private Reserve, resting before direct cold-chain transport to our VIP circle. #PrivateReserve #Prestige',
    isFeatured: true,
    taggedProducts: ['private-reserve'],
    createdAt: '2026-05-31T09:15:00Z'
  },
  {
    id: 'ig-5',
    mediaId: 'ig_post_1005',
    mediaUrl: '/images/products/sevruga.jpg',
    permalink: 'https://instagram.com/p/C_caviar5',
    caption: 'Steel-grey pearls, concentrated ocean breeze. Classic Sevruga captures pure marine complexity in a fragile, elegant shell. #ClassicSevruga #CaviarPairing',
    isFeatured: true,
    taggedProducts: ['classic-sevruga'],
    createdAt: '2026-05-31T14:20:00Z'
  },
  {
    id: 'ig-6',
    mediaId: 'ig_post_1006',
    mediaUrl: '/images/products/siberian.jpg',
    permalink: 'https://instagram.com/p/C_caviar6',
    caption: 'A fresh, crisp finish. Siberian Sturgeon Caviar provides the perfect introduction to fine sturgeon roe with pure sea-salt notes. #SiberianCaviar #Gastronomy',
    isFeatured: true,
    taggedProducts: ['siberian-baerii'],
    createdAt: '2026-05-31T16:40:00Z'
  }
];
