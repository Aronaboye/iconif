"""Collection « Réel » (ADR-013) : scène, matières, éclairage et rendu communs à toutes les icônes.

Unité : 1 = 1 cm. Le guichet est face à la caméra (axe -Y), le haut est +Z.
Rien ici ne dépend d'une icône précise : voir objets.py (pièces) et scenes.py (compositions).
"""
import math
import bpy
from mathutils import Vector

# ---------------------------------------------------------------- scène

def scene_vide():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    sc = bpy.context.scene
    sc.unit_settings.system = 'METRIC'
    return sc


def reglages_rendu(sc, taille=1024, echantillons=160):
    sc.render.engine = 'CYCLES'
    sc.cycles.device = 'CPU'
    sc.cycles.samples = echantillons
    sc.cycles.use_adaptive_sampling = True
    sc.cycles.use_denoising = True
    sc.cycles.max_bounces = 8
    sc.render.film_transparent = True          # fond transparent, ombre conservée par l'attrape-ombre
    sc.render.resolution_x = taille
    sc.render.resolution_y = taille
    sc.render.resolution_percentage = 100
    sc.render.image_settings.file_format = 'PNG'
    sc.render.image_settings.color_mode = 'RGBA'
    sc.render.image_settings.color_depth = '16'
    vs = sc.view_settings
    vs.view_transform = 'AgX'
    try:
        vs.look = 'AgX - Medium High Contrast'
    except TypeError:
        pass


# ---------------------------------------------------------------- matières

def _principled(nom):
    m = bpy.data.materials.new(nom)
    m.use_nodes = True
    bsdf = m.node_tree.nodes.get('Principled BSDF')
    return m, bsdf


def _entree(bsdf, *noms):
    """Première entrée existante parmi plusieurs noms (les noms changent selon les versions)."""
    for n in noms:
        if n in bsdf.inputs:
            return bsdf.inputs[n]
    return None


def matiere(nom, couleur, metal=0.0, rugosite=0.4, vernis=0.0, emission=None, force=0.0):
    m, b = _principled(nom)
    b.inputs['Base Color'].default_value = (*couleur, 1)
    b.inputs['Metallic'].default_value = metal
    b.inputs['Roughness'].default_value = rugosite
    if vernis and (e := _entree(b, 'Coat Weight', 'Clearcoat')):
        e.default_value = vernis
    if emission:
        _entree(b, 'Emission Color', 'Emission').default_value = (*emission, 1)
        _entree(b, 'Emission Strength').default_value = force
    return m


def matiere_degrade(nom, c1, c2, metal=0.5, rugosite=0.25, vernis=1.0):
    """Matière en dégradé diagonal (de c1 à c2), pour les cartes imprimées en couleur."""
    m = matiere(nom, c1, metal=metal, rugosite=rugosite, vernis=vernis)
    nt = m.node_tree
    b = nt.nodes.get('Principled BSDF')
    coord = nt.nodes.new('ShaderNodeTexCoord')
    mapping = nt.nodes.new('ShaderNodeMapping')
    mapping.inputs['Rotation'].default_value = (0, 0, 0.6)
    grad = nt.nodes.new('ShaderNodeTexGradient')
    rampe = nt.nodes.new('ShaderNodeValToRGB')
    rampe.color_ramp.elements[0].color = (*c1, 1)
    rampe.color_ramp.elements[1].color = (*c2, 1)
    nt.links.new(coord.outputs['Generated'], mapping.inputs['Vector'])
    nt.links.new(mapping.outputs['Vector'], grad.inputs['Vector'])
    nt.links.new(grad.outputs['Fac'], rampe.inputs['Fac'])
    nt.links.new(rampe.outputs['Color'], b.inputs['Base Color'])
    return m


def carte_motif(nom, motif, fond, trait, metal=0.6, rugosite=0.24):
    """Matière de carte à motif procédural : le motif choisit le dessin, `fond` et `trait` les deux teintes.
    Motifs : sobre, guilloche, ondes, bande, facettes, transparent."""
    if motif == 'transparent':
        m = matiere(nom, fond, metal=0.0, rugosite=0.3, vernis=1.0)
        b = m.node_tree.nodes.get('Principled BSDF')
        if e := _entree(b, 'Transmission Weight', 'Transmission'):
            e.default_value = 1.0
        b.inputs['IOR'].default_value = 1.49
        b.inputs['Roughness'].default_value = 0.12
        return m
    m = matiere(nom, fond, metal=metal, rugosite=rugosite, vernis=1.0)
    if motif == 'sobre':
        return m
    nt = m.node_tree
    b = nt.nodes.get('Principled BSDF')
    coord = nt.nodes.new('ShaderNodeTexCoord')
    rampe = nt.nodes.new('ShaderNodeValToRGB')
    el = rampe.color_ramp.elements
    el[0].color = (*fond, 1)
    el[1].color = (*trait, 1)
    if motif == 'guilloche':
        # fines lignes concentriques entrelacées, comme sur un billet ou une carte premium
        t = nt.nodes.new('ShaderNodeTexWave')
        t.wave_type = 'RINGS'
        t.inputs['Scale'].default_value = 0.9
        t.inputs['Distortion'].default_value = 2.0
        t.inputs['Detail'].default_value = 1.0
        # centre des cercles sur la partie visible de la carte (le centre de l'objet est dans la fente)
        mapping = nt.nodes.new('ShaderNodeMapping')
        mapping.inputs['Location'].default_value = (-1.5, 3.2, 0)
        nt.links.new(coord.outputs['Object'], mapping.inputs['Vector'])
        nt.links.new(mapping.outputs['Vector'], t.inputs['Vector'])
        el[0].position, el[1].position = 0.86, 0.97
        sortie = t.outputs['Fac']
    elif motif == 'ondes':
        # larges vagues diagonales et fluides
        t = nt.nodes.new('ShaderNodeTexWave')
        t.wave_type = 'BANDS'
        t.bands_direction = 'DIAGONAL'
        t.inputs['Scale'].default_value = 0.22
        t.inputs['Distortion'].default_value = 4
        nt.links.new(coord.outputs['Object'], t.inputs['Vector'])
        el[0].position, el[1].position = 0.35, 0.75
        sortie = t.outputs['Fac']
    elif motif == 'bande':
        # carte bicolore : un aplat franc coupé en biais sur le dernier tiers
        mapping = nt.nodes.new('ShaderNodeMapping')
        mapping.inputs['Rotation'].default_value = (0, 0, -1.3)
        t = nt.nodes.new('ShaderNodeTexGradient')
        nt.links.new(coord.outputs['Generated'], mapping.inputs['Vector'])
        nt.links.new(mapping.outputs['Vector'], t.inputs['Vector'])
        rampe.color_ramp.interpolation = 'CONSTANT'
        el[0].color, el[1].color = (*trait, 1), (*fond, 1)   # bout de la carte foncé, reste argent
        el[0].position, el[1].position = 0.0, 0.3
        sortie = t.outputs['Fac']
    elif motif == 'facettes':
        # losanges géométriques discrets (damier tourné de 45°)
        mapping = nt.nodes.new('ShaderNodeMapping')
        mapping.inputs['Rotation'].default_value = (0, 0, math.radians(45))
        t = nt.nodes.new('ShaderNodeTexChecker')
        t.inputs['Scale'].default_value = 1.4
        t.inputs['Color1'].default_value = (1, 1, 1, 1)
        t.inputs['Color2'].default_value = (0, 0, 0, 1)
        nt.links.new(coord.outputs['Object'], mapping.inputs['Vector'])
        nt.links.new(mapping.outputs['Vector'], t.inputs['Vector'])
        sortie = t.outputs['Fac']
    else:
        raise ValueError(motif)
    nt.links.new(sortie, rampe.inputs['Fac'])
    nt.links.new(rampe.outputs['Color'], b.inputs['Base Color'])
    # léger relief du motif (gravure)
    bump = nt.nodes.new('ShaderNodeBump')
    bump.inputs['Strength'].default_value = 0.08
    nt.links.new(sortie, bump.inputs['Height'])
    nt.links.new(bump.outputs['Normal'], b.inputs['Normal'])
    return m


def metal_brosse(nom='alu brossé', couleur=(0.72, 0.73, 0.75), sens='X'):
    """Aluminium brossé : rugosité striée par un bruit très étiré dans le sens du brossage."""
    m, b = _principled(nom)
    nt = m.node_tree
    b.inputs['Base Color'].default_value = (*couleur, 1)
    b.inputs['Metallic'].default_value = 1.0
    if e := _entree(b, 'Anisotropic'):
        e.default_value = 0.6
    coord = nt.nodes.new('ShaderNodeTexCoord')
    mapping = nt.nodes.new('ShaderNodeMapping')
    echelle = {'X': (0.4, 60, 60), 'Y': (60, 0.4, 60), 'Z': (60, 60, 0.4)}[sens]
    mapping.inputs['Scale'].default_value = echelle
    bruit = nt.nodes.new('ShaderNodeTexNoise')
    bruit.inputs['Scale'].default_value = 6
    bruit.inputs['Detail'].default_value = 12
    rampe = nt.nodes.new('ShaderNodeMapRange')
    rampe.inputs['To Min'].default_value = 0.22
    rampe.inputs['To Max'].default_value = 0.34
    nt.links.new(coord.outputs['Object'], mapping.inputs['Vector'])
    nt.links.new(mapping.outputs['Vector'], bruit.inputs['Vector'])
    nt.links.new(bruit.outputs['Fac'], rampe.inputs['Value'])
    nt.links.new(rampe.outputs['Result'], b.inputs['Roughness'])
    return m


# ---------------------------------------------------------------- formes

def _attribuer(obj, mat):
    obj.data.materials.clear()
    obj.data.materials.append(mat)


def boite(nom, dims, pos=(0, 0, 0), rayon=0.0, axe='Y', chanfrein=0.03, mat=None):
    """Pavé aux coins arrondis (arêtes parallèles à `axe`) et aux arêtes légèrement adoucies."""
    bpy.ops.mesh.primitive_cube_add(size=1, location=pos)
    o = bpy.context.active_object
    o.name = nom
    o.scale = dims
    bpy.ops.object.transform_apply(scale=True)
    i = 'XYZ'.index(axe)
    if rayon > 0:
        poids = o.data.attributes.new('bevel_weight_edge', 'FLOAT', 'EDGE')
        for e in o.data.edges:
            a, b = (o.data.vertices[v].co for v in e.vertices)
            d = b - a
            parallele = abs(d[i]) > 1e-6 and all(abs(d[j]) < 1e-6 for j in range(3) if j != i)
            poids.data[e.index].value = 1.0 if parallele else 0.0
        m = o.modifiers.new('arrondi', 'BEVEL')
        m.limit_method = 'WEIGHT'
        m.width = rayon
        m.segments = 12
    if chanfrein > 0:
        m = o.modifiers.new('adouci', 'BEVEL')
        m.limit_method = 'ANGLE'
        m.angle_limit = math.radians(40)
        m.width = chanfrein
        m.segments = 3
        m.harden_normals = True
    bpy.ops.object.shade_smooth()
    if mat:
        _attribuer(o, mat)
    return o


def fantome(nom, couleur, opacite=0.3):
    """Matière translucide pour les traces de mouvement (copies de la carte qui s'effacent)."""
    m = matiere(nom, couleur, metal=0.3, rugosite=0.3)
    m.node_tree.nodes.get('Principled BSDF').inputs['Alpha'].default_value = opacite
    return m


def profil(nom, points, epaisseur=0.18, pos=(0, 0, 0), rot=(0, 0, 0), chanfrein=0.05, mat=None):
    """Plaque épaisse découpée selon un contour 2D (x, y) : flèches, chevrons. Arêtes adoucies."""
    import bmesh
    me = bpy.data.meshes.new(nom)
    bm = bmesh.new()
    vs = [bm.verts.new((x, y, -epaisseur / 2)) for x, y in points]
    f = bm.faces.new(vs)
    r = bmesh.ops.extrude_face_region(bm, geom=[f])
    for v in [g for g in r['geom'] if isinstance(g, bmesh.types.BMVert)]:
        v.co.z += epaisseur
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    bm.to_mesh(me)
    bm.free()
    o = bpy.data.objects.new(nom, me)
    bpy.context.collection.objects.link(o)
    o.location, o.rotation_euler = pos, rot
    if chanfrein > 0:
        m = o.modifiers.new('adouci', 'BEVEL')
        m.limit_method = 'ANGLE'
        m.width = chanfrein
        m.segments = 3
        m.harden_normals = True
    if mat:
        _attribuer(o, mat)
    return o


def fleche(nom, longueur=2.4, largeur=0.5, tete=1.1, pos=(0, 0, 0), rot=(0, 0, 0), epaisseur=0.18, mat=None):
    """Flèche pleine pointant vers +Y dans son plan local (contour : tige puis pointe)."""
    l, w, t = longueur, largeur / 2, tete
    pts = [(-w, -l / 2), (w, -l / 2), (w, l / 2 - t), (t * 0.62, l / 2 - t), (0, l / 2), (-t * 0.62, l / 2 - t), (-w, l / 2 - t)]
    return profil(nom, pts, epaisseur, pos, rot, mat=mat)


def chevron(nom, taille=1.0, trait=0.32, pos=(0, 0, 0), rot=(0, 0, 0), epaisseur=0.16, mat=None):
    """Chevron « ^ » pointant vers +Y."""
    a, e = taille, trait
    pts = [(-a, -a * 0.55), (0, a * 0.45), (a, -a * 0.55), (a - e * 1.2, -a * 0.55 - e * 0.25), (0, a * 0.45 - e * 1.5), (-a + e * 1.2, -a * 0.55 - e * 0.25)]
    return profil(nom, pts, epaisseur, pos, rot, mat=mat)


def tube_courbe(nom, points, rayon=0.13, mat=None):
    """Tube lisse passant par `points` (liste de (x, y, z)), pour une flèche courbe."""
    cu = bpy.data.curves.new(nom, 'CURVE')
    cu.dimensions = '3D'
    cu.bevel_depth = rayon
    cu.bevel_resolution = 6
    cu.use_fill_caps = True
    sp = cu.splines.new('POLY')
    sp.points.add(len(points) - 1)
    for p, c in zip(sp.points, points):
        p.co = (*c, 1)
    o = bpy.data.objects.new(nom, cu)
    bpy.context.collection.objects.link(o)
    if mat:
        o.data.materials.append(mat)
    return o


def pointe(nom, base, direction, rayon=0.42, longueur=0.9, mat=None):
    """Cône orienté selon `direction`, base posée en `base` (pointe de la flèche courbe)."""
    d = Vector(direction).normalized()
    bpy.ops.mesh.primitive_cone_add(vertices=48, radius1=rayon, radius2=0, depth=longueur, location=Vector(base) + d * longueur / 2)
    o = bpy.context.active_object
    o.name = nom
    o.rotation_euler = d.to_track_quat('Z', 'Y').to_euler()
    bpy.ops.object.shade_smooth()
    if mat:
        _attribuer(o, mat)
    return o


def creuser(cible, outil):
    """Différence booléenne : `outil` creuse `cible`, puis disparaît du rendu."""
    m = cible.modifiers.new('creux', 'BOOLEAN')
    m.operation = 'DIFFERENCE'
    m.solver = 'EXACT'
    m.object = outil
    # le booléen avant les arrondis, pour que l'ouverture soit adoucie aussi
    cible.modifiers.move(cible.modifiers.find(m.name), 0)
    outil.hide_render = True
    outil.hide_viewport = True
    return m


def texte(nom, corps, pos, rot=(0, 0, 0), taille=0.4, relief=0.012, mat=None):
    c = bpy.data.curves.new(nom, 'FONT')
    c.body = corps
    c.size = taille
    c.extrude = relief
    c.align_x = 'CENTER'
    c.align_y = 'CENTER'
    o = bpy.data.objects.new(nom, c)
    bpy.context.collection.objects.link(o)
    o.location = pos
    o.rotation_euler = rot
    if mat:
        c.materials.append(mat)
    return o


def parent(enfants, nom='groupe'):
    vide = bpy.data.objects.new(nom, None)
    bpy.context.collection.objects.link(vide)
    for e in enfants:
        e.parent = vide
    return vide


# ---------------------------------------------------------------- lumière et caméra

def studio(centre=(0, 0, 0)):
    """Studio neutre : grande boîte à lumière en haut à gauche, contre-jour, débouchage doux,
    et deux panneaux invisibles à la caméra qui donnent des reflets nets sur le métal."""
    w = bpy.data.worlds.new('studio')
    w.use_nodes = True
    fond = w.node_tree.nodes['Background']
    fond.inputs['Color'].default_value = (0.32, 0.33, 0.35, 1)
    fond.inputs['Strength'].default_value = 0.35
    bpy.context.scene.world = w

    c = Vector(centre)

    def lampe(nom, pos, energie, taille, couleur=(1, 1, 1)):
        d = bpy.data.lights.new(nom, 'AREA')
        d.energy = energie
        d.size = taille
        d.color = couleur
        o = bpy.data.objects.new(nom, d)
        bpy.context.collection.objects.link(o)
        o.location = c + Vector(pos)
        o.rotation_euler = (c - o.location).to_track_quat('-Z', 'Y').to_euler()
        return o

    lampe('principale', (-30, -40, 45), 60000, 40)
    lampe('debouchage', (40, -35, -5), 16000, 50, (0.95, 0.97, 1))
    lampe('bas', (-10, -40, -30), 6000, 40)
    lampe('contre-jour', (10, 45, 30), 25000, 25)

    # panneaux de reflet (visibles seulement dans les reflets)
    blanc = matiere('panneau', (1, 1, 1), emission=(1, 1, 1), force=4)
    for nom, pos, dims in [('reflet-haut', (0, -10, 40), (60, 30, 0.1)), ('reflet-gauche', (-45, -20, 10), (0.1, 40, 40))]:
        p = boite(nom, dims, tuple(c + Vector(pos)), chanfrein=0, mat=blanc)
        p.visible_camera = False
        p.visible_shadow = False


def attrape_ombre(z, taille=200):
    bpy.ops.mesh.primitive_plane_add(size=taille, location=(0, 0, z))
    sol = bpy.context.active_object
    sol.name = 'attrape-ombre'
    sol.is_shadow_catcher = True
    return sol


def camera(cible_objets, direction=(-0.55, -1.0, 0.42), focale=85, marge=1.18):
    """Caméra trois-quarts, cadrée exactement sur les objets visibles (camera_fit_coords), puis reculée de `marge`."""
    bpy.context.view_layer.update()
    deps = bpy.context.evaluated_depsgraph_get()
    coins = []
    for o in cible_objets:
        if o.type in {'MESH', 'FONT', 'CURVE'} and not o.hide_render:
            ev = o.evaluated_get(deps)
            coins += [ev.matrix_world @ Vector(v) for v in ev.bound_box]
    centre = sum(coins, Vector()) / len(coins)

    cam = bpy.data.cameras.new('camera')
    cam.lens = focale
    cam.sensor_width = 36
    o = bpy.data.objects.new('camera', cam)
    bpy.context.collection.objects.link(o)
    d = Vector(direction).normalized()
    o.location = centre + d * 100
    o.rotation_euler = (-d).to_track_quat('-Z', 'Y').to_euler()
    bpy.context.scene.camera = o
    bpy.context.view_layer.update()
    plat = [c for p in coins for c in p]
    position, _ = o.camera_fit_coords(bpy.context.evaluated_depsgraph_get(), plat)
    o.location = centre + (Vector(position) - centre) * marge
    return o, centre


def rendre(sc, chemin):
    sc.render.filepath = chemin
    bpy.ops.render.render(write_still=True)
