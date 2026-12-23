/** Public address of the site, or null when it has not been configured (then no canonical URLs are emitted). */
export const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL?.trim().replace(/\/+$/, "") || null;

export const TITLE = "Moses Adera, web developer and aspiring DevOps engineer";
export const DESCRIPTION =
  "Moses Adera is a student from Nairobi. Projects: PitchEdge AI, StudyBridge, Atlas Radio, NebulaVPN and Office Installer, covering football forecasts, translated lectures, live world radio, a self-hosted VPN and Windows setup.";
export const GITHUB = "https://github.com/mosesadera777-dev";
