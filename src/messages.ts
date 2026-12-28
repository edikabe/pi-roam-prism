import { prism } from "./plugin.ts";

const names = {
	aurora: "Aurora",
	espresso: "Espresso Sunset",
	tokyo: "Tokyo After Dark",
	kyoto: "Kyoto Garden",
	palm: "Palm Springs",
	orbital: "Orbital",
	burgundy: "Burgundy Club",
	riviera: "Riviera 76",
};

export const messages = prism.messages({
	en: {
		...names,
		title: "Prism",
		gallery: "Themes",
		preview: "Pick a landscape to preview it before turning it on.",
		live: "Choose another theme to switch instantly.",
		enable: (name: string) => `Enable ${name}`,
		hint: "Only in this tab, until you reload it or turn the theme off.",
		intensity: "Light intensity",
		soft: "Soft",
		balanced: "Balanced",
		vivid: "Vivid",
		icons: "Adaptive icons",
		iconsHint: "Subtly tint secondary icons, including access marks. Custom folder colors stay unchanged.",
		tuning: "Tuning detected. Its sidebar layout, folder symbols and accent stay in place.",
		safe: "Prism changes the colors, not the sidebar layout.",
		unsupported: "Prism needs a browser that supports modern theme colors and :has().",
		contrast: "Your display preferences are limiting the visual effects.",
	},
	fr: {
		...names,
		title: "Prism",
		gallery: "Thèmes",
		preview: "Sélectionnez un paysage pour l’aperçu avant activation.",
		live: "Sélectionnez un autre thème pour changer immédiatement d’ambiance.",
		enable: (name: string) => `Activer ${name}`,
		hint: "Uniquement dans cet onglet, jusqu’au rechargement ou à la désactivation du thème.",
		intensity: "Intensité lumineuse",
		soft: "Douce",
		balanced: "Équilibrée",
		vivid: "Vive",
		icons: "Icônes adaptatives",
		iconsHint: "Teinte les icônes secondaires et les cadenas, sans modifier les couleurs de dossiers personnalisées.",
		tuning:
			"Tuning détecté. La disposition de la barre latérale, les symboles des dossiers et la couleur d’accent sont préservés.",
		safe: "Prism change les couleurs, pas la disposition de la barre latérale.",
		unsupported: "Prism nécessite un navigateur compatible avec les couleurs modernes et le sélecteur :has().",
		contrast: "Les préférences d’affichage limitent les effets visuels.",
	},
});
