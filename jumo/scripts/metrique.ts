// Passe un modèle en métrique (utilisé pour le modèle vide de Jumo).
import { building, defineScript } from "@permitzip/bim-script";
export default defineScript({ kind: "layout", reads: {}, parameters: {}, run(ctx) { building.setUnitSystem(ctx, "metric"); ctx.label("Modèle en métrique"); } });
