// Prompts ElevenLabs pour la 3D (ADR-002). Modèle : gpt-image-2.5-sunburst,
// références branchées : Portfolio/public/images/services/design.webp et backend.webp.
// Validé sur carte-retirer le 2026-12-11 (variante 4 retenue).

export const STYLE =
  'A single 3D icon in exactly the same style as the two reference images: soft matte clay render, rounded chunky shapes, ' +
  'gentle studio lighting, subtle soft contact shadow, palette of deep teal (#1F4E55), terracotta orange (#D2603A), ' +
  'warm cream (#F3E3C8) and soft gold. ';
export const CADRE =
  ' Three-quarter view from slightly above, object centered, nothing else in the scene, no text, no letters, no logos, ' +
  'plain pure white background, square composition.';

export const sujets = {
  'carte-retirer': 'Subject: the card slot module of a bank ATM (a rounded teal block with a dark horizontal slot), with a terracotta bank card half sticking out of the slot toward the viewer, gold chip visible, and a chunky cream arrow pointing out of the slot toward the viewer, meaning "take your card back".',
  'carte-inserer': 'Subject: the card slot module of a bank ATM (a rounded teal block with a cream-framed horizontal slot), with a terracotta bank card entering the slot, gold chip visible, and a chunky cream arrow pointing into the slot, meaning "insert your card".',
  'carte-retenue': 'Subject: the card slot module of a bank ATM (a rounded teal block with a cream-framed horizontal slot), only the edge of a terracotta card visible inside the slot, and a chunky cream padlock in front of it, meaning "your card has been retained".',
  'carte-sans-contact': 'Subject: a terracotta bank card standing upright with a gold chip, and three chunky cream contactless wave arcs coming out of its right side, meaning "tap your card".',
  'code-saisir': 'Subject: a rounded teal ATM keypad with twelve chunky cream keys, one terracotta key bottom right, and above it a small teal display showing four cream dots, meaning "enter your PIN".',
  'clavier-cacher': 'Subject: a rounded teal ATM keypad with chunky cream keys, and a stylised dark brown clay hand hovering over it to shield it, meaning "cover the keypad while typing your PIN".',
  'billets-prendre': 'Subject: the cash dispenser of a bank ATM (a wide rounded teal block with a cream-framed slot), with a small stack of sage green banknotes sticking out toward the viewer, and a chunky cream arrow pointing toward the viewer, meaning "take your cash".',
  'ticket-prendre': 'Subject: the receipt printer of a bank ATM (a small rounded teal block with a narrow slot), with a cream paper receipt with a zigzag edge and terracotta printed lines coming out toward the viewer, and a chunky terracotta arrow pointing toward the viewer, meaning "take your receipt".',
  'depot-billets': 'Subject: the deposit slot of a bank ATM (a wide rounded teal block with a terracotta-framed slot), with sage green banknotes going into the slot, and a chunky cream arrow pointing into the slot, meaning "deposit your banknotes".',
  'retrait-qr': 'Subject: a rounded teal smartphone showing a chunky cream QR code on its screen, with a small sage green banknote peeking from behind it, meaning "cardless withdrawal with a QR code".',
  'patienter': 'Subject: a chunky hourglass with a teal frame, clear glass and terracotta sand flowing down, meaning "please wait".',
  'hors-service': 'Subject: a small rounded teal ATM machine with a dark screen, and a chunky terracotta round badge with a cream cross in front of it, meaning "out of service".',
};

export const prompt = slug => STYLE + sujets[slug] + CADRE;

// ---- Collections (ADR-007), générées sur Higgsfield (gpt_image_2_6, 1k, fond transparent, 1 crédit)
// Références : sources/3d/carte-retirer/v4.png, billets-prendre/v4.png, code-saisir/v2.png.
// Même palette pour toutes les collections : la recoloration (ADR-006) en dépend.
export const COLLECTIONS3D = {
  argile: 'A single 3D icon in exactly the same soft matte clay style, lighting, camera angle and palette as the reference images (deep teal #1F4E55, terracotta #D2603A, warm cream #F3E3C8, soft gold).',
  satin: 'Redraw in a refined PROFESSIONAL style: smooth satin plastic with soft glossy highlights, crisp precise bevels, slimmer and more exact proportions, subtle fine details, premium product render, soft studio light. Palette: deep teal #1F4E55, terracotta #D2603A, warm cream #F3E3C8, soft gold.',
  verre: 'Redraw in a PREMIUM GLASS style: frosted translucent deep teal glass (#1F4E55) with soft inner glow and polished edges, glossy terracotta #D2603A accents, thin brushed metal trim, satin warm cream #F3E3C8 details, elegant high-end fintech 3D render.',
  bloc: 'Redraw in a BOLD CHUNKY style: very thick, inflated, heavily rounded forms, oversized simplified shapes, extra fat arrows, almost no small details, strong readable silhouette, matte finish. Palette: deep teal #1F4E55, terracotta #D2603A, warm cream #F3E3C8, soft gold.',
};
export const FIN = ' Single object, no text, no letters, no logo, transparent background.';
