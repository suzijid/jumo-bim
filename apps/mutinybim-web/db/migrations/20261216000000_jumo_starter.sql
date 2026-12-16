-- Jumo : le modèle de départ « appartement d'exemple » (relevé importé).
ALTER TABLE public.model_creations DROP CONSTRAINT IF EXISTS model_creations_starter_check;
ALTER TABLE public.model_creations ADD CONSTRAINT model_creations_starter_check CHECK (starter IN ('blank', 'sample', 'jumo-exemple'));
