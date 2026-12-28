import { prism } from "./plugin.ts";
export const messages = prism.messages({
	en: {
		title: "Prism",
		theme: "Aurora",
		enable: "Enable Aurora",
		hint: "Only in this tab, until you reload it or turn the theme off.",
		intensity: "Light intensity",
		soft: "Soft",
		balanced: "Balanced",
		vivid: "Vivid",
		icons: "Adaptive icons",
		iconsHint: "Subtly tint secondary icons, including access marks. Custom folder colors stay unchanged.",
		tuning: "Tuning detected. Its sidebar layout, folder symbols and accent stay in place.",
		safe: "Prism changes the colors, not the sidebar layout.",
		unsupported: "Aurora needs a browser that supports modern theme colors and :has().",
		contrast: "Your display preferences are limiting the visual effects.",
	},
	fr: {
		title: "Prism",
		theme: "Aurora",
		enable: "Activer Aurora",
		hint: "Uniquement dans cet onglet, jusqu’au rechargement ou à la désactivation du thème.",
		intensity: "Intensité lumineuse",
		soft: "Douce",
		balanced: "Équilibrée",
		vivid: "Vive",
		icons: "Icônes adaptatives",
		iconsHint:
			"Nuance les icônes secondaires, y compris les cadenas. Les couleurs personnalisées des dossiers sont conservées.",
		tuning:
			"Tuning détecté. La disposition de la barre latérale, les symboles des dossiers et la couleur d’accent sont préservés.",
		safe: "Prism change les couleurs, pas la disposition de la barre latérale.",
		unsupported: "Aurora nécessite un navigateur compatible avec les couleurs modernes et le sélecteur :has().",
		contrast: "Les préférences d’affichage de votre appareil limitent les effets visuels.",
	},
});
