// node build.mjs → dist/2d/<style>/<slug>.svg, dist/catalogue.json, ../docs/liste-icones.md
// La 3D (dist/3d) vient de scripts/detourer-3d.py (ADR-002).
import { mkdirSync, writeFileSync, existsSync, rmSync, readdirSync, readFileSync } from 'node:fs';
import { familles, icones } from './src/liste.mjs';
import { motsCles } from './src/mots-cles.mjs';
import { icones2d, svg2d, STYLES } from './src/icones2d.mjs';
import { maitreIllu } from './src/illustration.mjs';

const COLLECTIONS = ['argile', 'bloc', 'satin', 'verre', 'reel']; // reel : rendus Blender (ADR-013), publiés par scripts/publier-reel.py

rmSync('dist/2d', { recursive: true, force: true });
for (const style of STYLES) {
  mkdirSync(`dist/2d/${style}`, { recursive: true });
  for (const slug of Object.keys(icones2d)) writeFileSync(`dist/2d/${style}/${slug}.svg`, svg2d(slug, style) + '\n');
}

// Style illustration (ADR-021) : un fichier maître par icône, options appliquées par l'API
rmSync('dist/illu', { recursive: true, force: true });
mkdirSync('dist/illu', { recursive: true });
for (const slug of Object.keys(icones2d)) writeFileSync(`dist/illu/${slug}.svg`, maitreIllu(slug) + '\n');

// Scènes illustrées dessinées à la main (offre Studio, ADR-024) : sources/illustration/<slug>.svg
rmSync('dist/scenes', { recursive: true, force: true });
mkdirSync('dist/scenes', { recursive: true });
// absentes du dépôt public (offre Studio) : le build continue sans elles
const scenes = (existsSync('sources/illustration') ? readdirSync('sources/illustration') : []).filter(f => f.endsWith('.svg') && icones2d[f.slice(0, -4)]);
// var(--x,#hex) → couleur figée (JSVG, le moteur SVG de l'API, ne connaît pas var()).
// Couleurs de la marque (ADR-025) : fond lime, couleur forte bleu banque, couleur claire blanche.
const MARQUE = { f: '#DCEEB1', a: '#13357A', c: '#FFFFFF' };
for (const f of scenes) writeFileSync(`dist/scenes/${f}`, readFileSync(`sources/illustration/${f}`, 'utf8').replace(/var\(--([a-z]+),\s*(#[0-9a-fA-F]{3,6})\)/g, (_, v, d) => MARQUE[v] ?? d));

const sansMots = icones.map(i => i[0]).filter(s => !motsCles[s]?.length);
if (sansMots.length) throw new Error('Mots-clés manquants (src/mots-cles.mjs) : ' + sansMots.join(', '));
const manquantes = icones.map(i => i[0]).filter(s => !icones2d[s]);
if (manquantes.length) throw new Error('Icônes 2D manquantes : ' + manquantes.join(', '));

const catalogue = {
  familles,
  icones: icones.map(([slug, famille, nom, consigne, priorite]) => ({
    slug, famille, nom, consigne, priorite, motsCles: motsCles[slug],
    collections: COLLECTIONS.filter(c => existsSync(`dist/3d/${c}/${slug}.png`)),
  })),
};
writeFileSync('dist/catalogue.json', JSON.stringify(catalogue, null, 2));

// Données du catalogue pour l'API (Liquibase, rejoué à chaque modification de la liste)
const q = s => `'${String(s).replace(/'/g, "''")}'`;
let sql = `--liquibase formatted sql\n\n--changeset atmstudio:0002-catalogue runOnChange:true\n-- Généré par icons/build.mjs : ne pas modifier à la main.\n`;
familles.forEach((f, i) => {
  sql += `insert into famille (id, nom, ordre) values (${q(f.id)}, ${q(f.nom)}, ${i}) on conflict (id) do update set nom = excluded.nom, ordre = excluded.ordre;\n`;
});
catalogue.icones.forEach((i, n) => {
  sql += `insert into icone (slug, famille_id, nom, consigne, priorite, a_3d, collections_3d, mots_cles, ordre) values (${q(i.slug)}, ${q(i.famille)}, ${q(i.nom)}, ${q(i.consigne)}, ${i.priorite}, ${i.collections.length > 0}, ${q(i.collections.join(','))}, ${q(i.motsCles.join('|'))}, ${n}) ` +
    `on conflict (slug) do update set famille_id = excluded.famille_id, nom = excluded.nom, consigne = excluded.consigne, priorite = excluded.priorite, a_3d = excluded.a_3d, collections_3d = excluded.collections_3d, mots_cles = excluded.mots_cles, ordre = excluded.ordre;\n`;
});
sql += `delete from icone where slug not in (${catalogue.icones.map(i => q(i.slug)).join(', ')});\n--rollback empty\n`;
writeFileSync('../backend/src/main/resources/db/changelog/0002-catalogue.sql', sql);

let md = `# Liste des icônes ATM Studio\n\nGénéré par \`node icons/build.mjs\` depuis \`icons/src/liste.mjs\`. Priorité : 1 = indispensable, 2 = courant, 3 = selon la banque.\n`;
for (const f of familles) {
  md += `\n## ${f.nom}\n\n| Fichier | Nom | Consigne à l'écran | Priorité | Collections 3D |\n|---|---|---|---|---|\n`;
  for (const i of catalogue.icones.filter(i => i.famille === f.id)) md += `| \`${i.slug}\` | ${i.nom} | ${i.consigne} | ${i.priorite} | ${i.collections.join(', ') || 'à générer'} |\n`;
}
writeFileSync('../docs/liste-icones.md', md);
console.log(`${Object.keys(icones2d).length} icônes 2D × ${STYLES.length} styles, illustration, ${scenes.length} scènes ; 3D : ${COLLECTIONS.map(c => c + ' ' + catalogue.icones.filter(i => i.collections.includes(c)).length).join(', ')}`);
