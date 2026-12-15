import type { StaticImageData } from "next/image";
import gdiscord_timestamps_1 from "@/public/projects/gallery/discord-timestamps-1.jpg";
import gemojidig_1 from "@/public/projects/gallery/emojidig-1.jpg";
import gfontglitch_1 from "@/public/projects/gallery/fontglitch-1.jpg";
import ghelm_1 from "@/public/projects/gallery/helm-1.jpg";
import ghelm_2 from "@/public/projects/gallery/helm-2.jpg";
import gmetadata_remover_1 from "@/public/projects/gallery/metadata-remover-1.jpg";
import gsentinel_1 from "@/public/projects/gallery/sentinel-1.jpg";
import gtrashai_1 from "@/public/projects/gallery/trashai-1.jpg";

/** more pictures of each project, by its address under /work; used where there is no film */
export const gallery: Record<string, StaticImageData[]> = {
  "discord-timestamps": [gdiscord_timestamps_1],
  "emojidig": [gemojidig_1],
  "fontglitch": [gfontglitch_1],
  "helm": [ghelm_1, ghelm_2],
  "metadata-remover": [gmetadata_remover_1],
  "sentinel": [gsentinel_1],
  "trashai": [gtrashai_1],
};
