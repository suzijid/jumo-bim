// Import de l'appartement d'exemple (relevé RoomPlan, préparé par services/exports) dans un modèle Jumo.
// Les cotes viennent du relevé : rien n'est inventé. Épaisseur des murs : 10 cm (absente du scan).
import { building, defineScript, units } from "@permitzip/bim-script";

const RELEVE = {"h": 2.44, "murs": [{"a": [3.687, 3.151], "b": [3.687, -1.395], "o": [{"t": "window", "p": 3.866, "l": 0.892, "z": 1.662, "hh": 0.9}]}, {"a": [3.687, -1.395], "b": [0.239, -1.395], "o": []}, {"a": [0.239, 3.151], "b": [3.687, 3.151], "o": [{"t": "window", "p": 0.825, "l": 0.905, "z": 1.671, "hh": 0.907}]}, {"a": [-3.659, 3.151], "b": [-0.407, 3.151], "o": [{"t": "window", "p": 2.441, "l": 0.841, "z": 1.673, "hh": 0.854}]}, {"a": [0.239, -1.395], "b": [0.239, -3.209], "o": [{"t": "door", "p": 0.449, "l": 0.724, "z": 1.017, "hh": 2.035}]}, {"a": [-1.835, -2.389], "b": [-3.659, -2.389], "o": []}, {"a": [0.548, -3.209], "b": [0.239, -3.209], "o": []}, {"a": [-1.835, -2.079], "b": [-1.835, -2.389], "o": []}, {"a": [-1.008, -3.112], "b": [-1.835, -3.112], "o": []}, {"a": [0.239, 3.151], "b": [0.239, 1.617], "o": []}, {"a": [-0.407, 3.151], "b": [-0.407, 1.617], "o": []}, {"a": [-1.008, 1.617], "b": [-0.407, 1.617], "o": []}, {"a": [-0.407, 1.617], "b": [0.239, 1.617], "o": []}, {"a": [-1.008, -2.079], "b": [-1.008, -0.514], "o": []}, {"a": [-1.008, -3.112], "b": [-1.008, -2.079], "o": []}, {"a": [-1.008, -2.079], "b": [-1.835, -2.079], "o": []}, {"a": [-3.659, -2.389], "b": [-3.659, 3.151], "o": [{"t": "window", "p": 3.966, "l": 0.929, "z": 1.684, "hh": 0.789}]}, {"a": [0.239, 1.617], "b": [0.239, -1.395], "o": [{"t": "door", "p": 2.572, "l": 0.634, "z": 1.02, "hh": 2.04}]}, {"a": [-1.008, -0.514], "b": [-3.659, -0.514], "o": [{"t": "door", "p": 2.112, "l": 0.751, "z": 1.039, "hh": 2.079}]}, {"a": [-1.008, -0.514], "b": [-1.008, 1.617], "o": [{"t": "door", "p": 0.587, "l": 0.73, "z": 1.023, "hh": 2.046}]}], "pieces": [{"nom": "Chambre 1", "poly": [[3.687, 3.151], [3.687, -1.395], [0.239, -1.395], [0.239, 1.617], [0.239, 3.151]]}, {"nom": "Chambre 2", "poly": [[-3.659, 3.151], [-0.407, 3.151], [-0.407, 1.617], [-1.008, 1.617], [-1.008, -0.514], [-3.659, -0.514]]}, {"nom": "Salle de bain", "poly": [[-1.835, -2.389], [-3.659, -2.389], [-3.659, -0.514], [-1.008, -0.514], [-1.008, -2.079], [-1.835, -2.079]]}]};

export default defineScript({
  kind: "layout",
  reads: { levels: true },
  parameters: {},
  run(ctx) {
    building.setUnitSystem(ctx, "metric");
    const niveau = ctx.model.levels()[0];
    if (!niveau) throw new Error("Le modèle n'a pas de niveau");
    const m = (v: number) => units.m(v);
    const pt = (p: readonly number[]) => ({ x: m(p[0]), y: m(p[1]) });
    let fenetres = 0, portes = 0;
    for (const mur of RELEVE.murs) {
      const id = building.wall(ctx, { level: niveau.id, from: pt(mur.a), to: pt(mur.b), thickness: units.mm(100), height: m(RELEVE.h) });
      for (const o of mur.o) {
        if (o.t === "window") {
          fenetres++;
          building.window(ctx, { wall: id, along: m(o.p), width: m(o.l), height: m(o.hh), sill: m(o.z - o.hh / 2), mark: `F${fenetres}` });
        } else {
          portes++;
          building.door(ctx, { wall: id, along: m(o.p), width: m(o.l), height: m(o.hh), mark: `P${portes}` });
        }
      }
    }
    RELEVE.pieces.forEach((p, i) => building.room(ctx, { level: niveau.id, number: String(i + 1), name: p.nom, outline: p.poly.map(pt) }));
    ctx.label(`Relevé importé : ${RELEVE.murs.length} murs, ${fenetres} fenêtres, ${portes} portes, ${RELEVE.pieces.length} pièces`);
  },
});
