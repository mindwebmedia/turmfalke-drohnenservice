#!/usr/bin/env python3
"""Prompt Bausteine der Bildwelt von Turmfalke Drohnenservice.

Quelle der Bausteine: 02_design/art-direction.md, Abschnitt 1.10 (Fotos) und Abschnitt 2 (eigene Drohne).
Ein Prompt entsteht aus: Grundton + Motiv + Sicht + Licht + Ort, danach der Block Vermeiden.

Aufruf:
  python3 prompts.py --liste                       alle Namen
  python3 prompts.py hero-dachinspektion           druckt den fertigen Prompt
  python3 prompts.py --json hero-dachinspektion    druckt Prompt und Parameter als JSON

Die Datei hat keine Abhängigkeiten und ändert nichts. Sie ist die einzige Stelle, an der Prompts stehen.
"""
import hashlib
import json
import sys

GRUNDTON = (
    "Photorealistic aerial photograph taken by a camera drone. Calm, documentary and precise, like a frame from an "
    "inspection flight. Natural colors with a cool, slightly muted grade. Everything in sharp focus. "
    "Small-town and rural southwest Germany."
)
# Für die drei Motive am Boden oder am Tisch (art-direction.md 1.2, Bodennähe): gleiche Haltung, ohne Luftbild.
GRUNDTON_BODEN = (
    "Photorealistic documentary photograph taken on site. Calm and precise, like a frame from a site visit. "
    "Natural colors with a cool, slightly muted grade. Small-town and rural southwest Germany."
)
# Für die Serie der eigenen Drohne (Gruppe drohne-serie).
GRUNDTON_DROHNE = (
    "Photorealistic photograph of one small survey drone at work. Calm, documentary and precise. "
    "Natural colors with a cool, slightly muted grade. Small-town and rural southwest Germany."
)

SICHT = {
    "AUFSICHT": "Seen straight down from above at 90 degrees, like an orthophoto. Edges of the subject run parallel to the image borders.",
    "STEILBLICK": "Steep view from above at about 70 degrees. Roof surfaces and one facade edge are visible.",
    "SCHRAEG": "Oblique aerial view at about 40 degrees. The horizon stays outside the frame.",
    "NAHSICHT": "Telephoto close-up from above. The detail fills the frame.",
    "BODEN": "Close-up at eye level with shallow depth of field and a quiet background.",
    "TISCH": "A desk seen from directly above, objects neatly arranged.",
}

LICHT = {
    "BEDECKT": "Soft overcast daylight without hard shadows.",
    "MORGEN": "Early morning with low sun from the upper left, long soft shadows and a little mist in low ground.",
    "SONNE": "Clear mid-morning sun with short, crisp shadows.",
    "DAEMMERUNG": "Cold winter dawn in the blue hour, frost on roofs and lawns.",
    "ABEND": "Low evening sun with long shadows, warmth held back, no orange sky.",
}

ORT = {
    "DORF": "A village in Saarland: plastered and quarry-stone houses with gable roofs, clay tiles in red-brown and anthracite, a few slate roofs, narrow plots with gardens, wooded hills around.",
    "GEWERBE": "A commercial area: halls with trapezoidal sheet metal and light grey membrane roofs, skylight strips, loading yards, vans and trucks without lettering.",
    "PFALZ": "Rhineland-Palatinate: vineyard rows on a slope, walls of red sandstone, mixed forest of beech, oak and pine.",
    "FELD": "Meadows, maize and grain fields with hedges and forest edges. No rapeseed in bloom.",
}

VERMEIDEN = (
    "No text, no letters, no numbers, no logos, no signs, no license plates, no watermark. No sky and no horizon in the frame. "
    "No people in the foreground and no recognizable faces. No drone visible. No lens flare, no HDR look, no heavy saturation, "
    "no teal and orange grading, no vignette, no fisheye distortion. No yellow objects as eye-catchers. No landmarks and no "
    "recognizable real places. Straight edges and plausible construction: no warped roof lines, no melted tiles, no merged solar modules."
)

# Die eigene Drohne („Ringrahmen“), art-direction.md Abschnitt 2.2 bis 2.4. Steht in jedem Prompt der Serie.
DROHNE = (
    "The aircraft is one original survey quadcopter and must match the attached reference images exactly: a thin closed circular "
    "ring frame made of matte dark violet-grey tube, about 60 cm in diameter. Four motors sit directly on the ring at the four "
    "diagonal positions, each with one dark three-blade propeller whose disc overlaps the ring and reaches beyond it. A round flat "
    "matte light grey disc body sits in the center and is joined to the four motor mounts by four thin straight spokes. One small "
    "dark hemispherical sensor dome with a narrow violet ring at its base hangs under the center of the body. Four short straight "
    "legs stand under the motor mounts. One short violet bar on the front of the ring marks the flight direction. Everything is matte. "
    "It has no folding arms, no boxy fuselage, no battery block on top, no camera gimbal at the nose, no landing skids, "
    "no propeller guards, no antennas, no lights and no markings."
)
VERMEIDEN_DROHNE = (
    "No text, no letters, no numbers, no logos, no stickers, no signs, no license plates, no watermark. No sky and no horizon in the frame. "
    "No people and no faces. Exactly one drone, no second aircraft. No lens flare, no HDR look, no heavy saturation, "
    "no teal and orange grading, no vignette, no fisheye distortion. No yellow objects as eye-catchers. No landmarks and no "
    "recognizable real places. Straight edges and plausible construction. The drone does not resemble any existing commercial product."
)

# Die 22 Bildplätze mit Quelle „KI Foto“ in der Reihenfolge aus art-direction.md 1.9. Motivzeilen wörtlich aus 1.10.
MOTIVE = {
    "hero-dachinspektion": dict(ratio="3:2", sicht="STEILBLICK", licht="MORGEN", ort="DORF", text=(
        "A clay tile gable roof of a detached house with ridge, a brick chimney with lead flashing and one roof window. "
        "One tile near the center has slipped out of line and leaves a narrow dark gap. A gutter runs along the lower edge.")),
    "hero-baudokumentation": dict(ratio="3:2", sicht="AUFSICHT", licht="BEDECKT", ort=None, text=(
        "A construction site of an apartment building in shell state: a concrete floor slab with wall outlines, one tower crane, "
        "the edge of the excavation pit, stacked formwork and rebar, one site container, tire tracks in the soil. "
        "Machines in white, grey or red.")),
    "hero-3d-visualisierung": dict(ratio="3:2", sicht="STEILBLICK", licht="BEDECKT", ort="DORF", text=(
        "A residential street with houses and gardens. On one empty plot stands a planned house as a clean white architectural "
        "massing model without textures. It is clearly a model and casts a soft shadow.")),
    "hero-luftaufnahmen": dict(ratio="3:2", sicht="SCHRAEG", licht="ABEND", ort="GEWERBE", text=(
        "The premises of a medium-sized craft business: a hall with an office annex, a paved yard, parking spaces, an access road "
        "and a row of trees along the edge. No company lettering anywhere.")),
    "hero-industrieinspektion": dict(ratio="3:2", sicht="STEILBLICK", licht="BEDECKT", ort=None, text=(
        "The roof of an industrial hall with ventilation units, pipe runs, cable trays, skylight domes and a narrow maintenance "
        "walkway. Grey sheet metal and bitumen surfaces.")),
    "hero-wild-und-landwirtschaft": dict(ratio="3:2", sicht="AUFSICHT", licht="MORGEN", ort="FELD", text=(
        "A tall uncut meadow with soft tractor tracks and light morning mist. A forest edge runs along one side. "
        "Nothing else in the field.")),
    "hero-branchen": dict(ratio="3:2", sicht="SCHRAEG", licht="BEDECKT", ort="DORF", text=(
        "The edge of a small town where detached houses with gardens, two halls, a small construction site and fields meet in one frame.")),
    "hero-branche-solar": dict(ratio="3:2", sicht="STEILBLICK", licht="SONNE", ort="GEWERBE", text=(
        "The flat roof of a hall with long rows of solar modules. Two installers in plain work clothes, seen small and from above, "
        "stand between the rows.")),
    "hero-branche-dachdecker": dict(ratio="3:2", sicht="STEILBLICK", licht="BEDECKT", ort="DORF", text=(
        "Two roofers at work on a pitched roof, seen from above and from behind. One half of the roof shows bare battens, "
        "the other half new clay tiles. Stacks of tiles, a roof ladder and scaffolding along the eaves.")),
    "hero-branche-bauunternehmen": dict(ratio="3:2", sicht="AUFSICHT", licht="BEDECKT", ort=None, text=(
        "A larger construction site with two tower cranes, a deep excavation pit with shoring, site containers in a row and "
        "material stores. Machines in white, grey or red.")),
    "hero-branche-architekten": dict(ratio="3:2", sicht="TISCH", licht=None, ort=None, boden=True, text=(
        "Soft window light from the left. A large paper site plan with fine drawn lines but no readable text, a scale ruler, "
        "a pencil and an open laptop. The laptop screen shows only a simple white 3D model of a building on a dark background, "
        "with no interface elements.")),
    "hero-branche-hausverwaltung": dict(ratio="3:2", sicht="STEILBLICK", licht="BEDECKT", ort="DORF", text=(
        "A residential complex of four apartment houses with gable roofs, courtyards between them, a parking area and mature trees.")),
    "hero-branche-industrie": dict(ratio="3:2", sicht="STEILBLICK", licht="BEDECKT", ort="GEWERBE", text=(
        "A commercial area with several large hall roofs, some of them covered with solar modules, with roads and parking areas in between.")),
    "hero-branche-landwirtschaft-jagd": dict(ratio="3:2", sicht="STEILBLICK", licht="MORGEN", ort="FELD", text=(
        "A field edge at first light: a meadow, a wooden raised hide at the forest edge and a strip of maize.")),
    "hero-branche-kommunen": dict(ratio="3:2", sicht="STEILBLICK", licht="BEDECKT", ort="DORF", text=(
        "The center of a small town: a town hall, a school with its schoolyard, a sports hall with a flat roof and a parking area. "
        "An ordinary place without landmarks.")),
    "hero-branche-versicherungen": dict(ratio="3:2", sicht="STEILBLICK", licht="BEDECKT", ort="DORF", text=(
        "A pitched tile roof after a storm: one patch with missing and broken tiles and visible battens. A grey tarpaulin, "
        "weighted with wooden battens, covers part of the damage.")),
    "hero-einsatzgebiet": dict(ratio="3:2", sicht="SCHRAEG", licht="MORGEN", ort="FELD", text=(
        "Wide rolling hill country seen from high altitude: forest, fields, one small village and a winding country road.")),
    "hero-ratgeber-drohnenvermessung-genauigkeit-kosten": dict(ratio="3:2", sicht="BODEN", licht="BEDECKT", ort=None, boden=True, text=(
        "A square ground control target with a black and white checker pattern lies on gravel, in sharp focus. Behind it, "
        "out of focus, an open building plot with wooden survey stakes.")),
    "hero-ratgeber-waermebildkamera-leihen-oder-beauftragen": dict(ratio="3:2", sicht="BODEN", licht="DAEMMERUNG", ort=None, boden=True, text=(
        "A hand holds a compact handheld thermal camera toward the plastered facade of a house. The device is a plain matte dark "
        "grey body seen from behind. Its screen is not visible and it carries no markings.")),
    "hero-ratgeber-kitzrettung-drohne-ablauf": dict(ratio="3:2", sicht="STEILBLICK", licht="MORGEN", ort="FELD", text=(
        "A tall meadow at first light with long shadows. At the edge of the field a tractor with a mounted mower stands still. "
        "The tractor is muted red or green.")),
    "detail-dach-schaden": dict(ratio="4:3", sicht="NAHSICHT", licht="BEDECKT", ort=None, text=(
        "The joint between a brick chimney and a clay tile roof. The lead flashing has a visible crack and has lifted at one corner.")),
}

# Serie der eigenen Drohne. Jeder Prompt bekommt DROHNE und VERMEIDEN_DROHNE. Referenzbilder: Zeichnung und Referenzblatt.
DROHNE_SERIE = {
    "drohne-referenzblatt": dict(ratio="3:2", frei=True, text=(
        "Product reference sheet, a turnaround model sheet of one original small survey quadcopter: four consistent views of the "
        "identical object in one row, evenly spaced, from left to right: top view straight from above, three-quarter view from above, "
        "side view at eye level, underside view from below. Identical object, proportions and colors in all four views. "
        "Seamless light grey studio background, soft diffused studio lighting, photorealistic product photography, propellers at rest. "
        "Follow the attached technical drawing exactly (its left half is the top view, its right half is the side view) and turn it "
        "into a real physical object. A thin closed circular ring frame is the main structure; the tube is about 3.5 percent of the "
        "ring diameter thick. Four motors sit exactly on the ring at 45, 135, 225 and 315 degrees, each with one three-blade propeller "
        "whose diameter is about 36 percent of the ring diameter, so the propeller discs overlap the ring and reach beyond it. "
        "A round flat disc body, about 26 percent of the ring diameter wide and 10 percent high, sits in the center and is joined to "
        "the four motor mounts by four thin straight spokes. Under the center of the body hangs one small hemispherical sensor dome "
        "with a narrow ring at its base. Under each motor mount stands one short straight leg. One short bar on the front of the ring "
        "marks the flight direction. Ring, spokes, motor mounts and legs are matte dark violet-grey (#171234). The body disc is matte "
        "light grey (#D9D6E9). The narrow ring at the sensor dome and the short direction bar are violet (#7552DB). Propeller blades "
        "are dark and matte. Everything is matte: no gloss, no chrome, no visible carbon fibre weave. "
        "No folding arms with hinges, no X-shaped arms without the ring, no boxy fuselage, no battery block on top, no camera gimbal "
        "on an arm under the nose, no multi-lens camera head, no sensor eyes and no face on the front, no landing skids, no tall "
        "landing gear, no cage around the aircraft, no guard rings around single propellers, no antennas, no lights, no light strips, "
        "no glossy white plastic, no orange and no red accents. No text, no letters, no numbers, no labels, no dimension lines, "
        "no logos, no stickers, no watermark, no frame borders. The object does not resemble any existing commercial drone.")),
    "drohne-pv-park": dict(ratio="3:2", text=(
        "The drone flies low over a ground-mounted solar park: long, straight, parallel rows of dark blue solar modules on metal "
        "racks with strips of mown grass between the rows. The camera looks down on the drone from above and behind at about "
        "55 degrees, so the ring frame reads as an ellipse and the module rows run diagonally through the frame beneath it. "
        "The propellers spin and appear as pale translucent discs. The drone sits in the left third of the frame and takes up about "
        "one quarter of the image width. Clear mid-morning sun with short, crisp shadows.")),
    "drohne-dachlandschaft": dict(ratio="3:2", text=(
        "Seen straight down from above at 90 degrees: the drone hovers above the roofscape of a small town in Saarland. Far below it, "
        "slightly soft, lie gable roofs with clay tiles in red-brown and anthracite, a few slate roofs, narrow streets and gardens. "
        "From directly above the drone shows its full circular ring frame, the four propeller discs on the ring, the four spokes and "
        "the round light grey body in the center. The propellers spin and appear as pale translucent discs. The drone sits slightly "
        "right of the center and takes up about one third of the image width. Soft overcast daylight without hard shadows.")),
    "drohne-baustelle": dict(ratio="3:2", text=(
        "The drone hovers above a construction site in shell state: a concrete floor slab with wall outlines, the base of a tower "
        "crane, stacked formwork, one white site container and tire tracks in the soil. The camera looks down at about 40 degrees "
        "from the side, so the drone is seen in a three-quarter view from above with the site spread out beneath it. Machines in "
        "white, grey or red. The propellers spin and appear as pale translucent discs. The drone sits in the right third of the "
        "frame and takes up about one quarter of the image width. Soft overcast daylight without hard shadows.")),
    "drohne-industriehalle": dict(ratio="3:2", text=(
        "The drone hovers about three meters above a paved yard in front of an industrial hall. The camera is at the same height and "
        "sees the drone exactly from the side: the ring frame appears as a thin horizontal line with the flat disc body in the middle, "
        "the small sensor dome below it, the short legs, and the spinning propellers as pale flat discs just above the ring. "
        "Behind it, slightly out of focus, the facade of the hall fills the whole background: grey trapezoidal sheet metal, one closed "
        "roller door and a strip of windows. No lettering on the building. The drone sits in the left third of the frame and takes "
        "up about one third of the image width. Soft overcast daylight without hard shadows.")),
    "drohne-wiese-waldrand": dict(ratio="3:2", text=(
        "The drone flies low over a tall uncut meadow toward the camera. The camera looks slightly down at about 20 degrees and sees "
        "the drone from the front in a three-quarter view; the short violet bar on the ring points toward the camera. Behind it the "
        "dark edge of a mixed forest of beech, oak and pine fills the whole background, with a little morning mist over the grass. "
        "The propellers spin and appear as pale translucent discs. The drone sits in the right third of the frame and takes up about "
        "one third of the image width. Early morning with low sun from the upper left and long soft shadows.")),
    "drohne-boden-start": dict(ratio="3:2", text=(
        "The drone stands on its four short legs on a plain dark grey rubber mat on a gravel path at the edge of a meadow, ready for "
        "take-off. The propellers stand still, each motor carries one three-blade propeller. Close-up from a low angle, about "
        "30 degrees above the ground, in a three-quarter view, so the ring frame reads as a flat ellipse. Behind it, out of focus, "
        "tall grass with dew and a hedge. Nobody in the frame. The drone sits slightly left of the center and takes up about half of "
        "the image width. Early morning light, soft and cool.")),
}

# Nachträge für Wiederholungen: Name der Variante -> (Basis, Zusatz hinter der Motivzeile oder Ersatz ganzer Felder).
VARIANTEN = {}


def basis(name):
    if name in VARIANTEN:
        base_name, change = VARIANTEN[name]
        entry = dict(basis(base_name))
        if "zusatz" in change:
            entry["text"] = entry["text"] + " " + change["zusatz"]
        for key, value in change.items():
            if key != "zusatz":
                entry[key] = value
        return entry
    if name in MOTIVE:
        return dict(MOTIVE[name], gruppe="foto")
    if name in DROHNE_SERIE:
        return dict(DROHNE_SERIE[name], gruppe="drohne-serie")
    raise KeyError(name)


def prompt(name):
    e = basis(name)
    if e["gruppe"] == "drohne-serie":
        if e.get("frei"):
            return e["text"]
        return " ".join([GRUNDTON_DROHNE, e["text"], DROHNE]) + "\n\n" + VERMEIDEN_DROHNE
    parts = [GRUNDTON_BODEN if e.get("boden") else GRUNDTON, e["text"]]
    if e.get("sicht"):
        parts.append(SICHT[e["sicht"]])
    if e.get("licht"):
        parts.append(LICHT[e["licht"]])
    if e.get("ort"):
        parts.append(ORT[e["ort"]])
    vermeiden = e.get("vermeiden", VERMEIDEN)
    return " ".join(parts) + "\n\n" + vermeiden


def alle():
    return list(MOTIVE) + list(DROHNE_SERIE) + list(VARIANTEN)


def digest(names=None):
    h = hashlib.sha256()
    for n in names or alle():
        h.update(n.encode() + b"\0" + prompt(n).encode() + b"\0")
    return h.hexdigest()[:16]


if __name__ == "__main__":
    args = sys.argv[1:]
    try:
        import prompts_nachtrag  # noqa: F401  (optionale Datei mit weiteren Varianten)
    except ImportError:
        pass
    if not args or args[0] == "--liste":
        for n in alle():
            print(n)
        print("digest", digest())
    elif args[0] == "--json":
        print(json.dumps({n: {"ratio": basis(n)["ratio"], "gruppe": basis(n)["gruppe"], "prompt": prompt(n)} for n in args[1:]}, ensure_ascii=False, indent=2))
    else:
        for n in args:
            print(prompt(n))
            print()
