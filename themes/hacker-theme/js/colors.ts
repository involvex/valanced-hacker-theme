import { DarkPalette, LightPalette } from './palette'
import type { ThemeBase, ThemeColors } from '@valenced/themes-api/types'
import type { HackerPalette } from './palette'

const Bases: ThemeBase[] = ['dark', 'darker', 'light', 'midnight']
const Hex = /^#([\da-f]{6}|[\da-f]{8})$/i

type SemanticDefinition = {
	raw?: string
	opacity?: number
}

export type SemanticDefinitions = Record<
	string,
	Partial<Record<ThemeBase, SemanticDefinition | string>>
>

type Rgba = { r: number; g: number; b: number; a: number }

function parseHex(value: string): Rgba | undefined {
	if (!Hex.test(value)) return undefined
	const hex = value.slice(1)
	return {
		r: Number.parseInt(hex.slice(0, 2), 16),
		g: Number.parseInt(hex.slice(2, 4), 16),
		b: Number.parseInt(hex.slice(4, 6), 16),
		a: hex.length === 8 ? Number.parseInt(hex.slice(6, 8), 16) : 255,
	}
}

function toHex({ r, g, b, a }: Rgba): string {
	const rgb = [r, g, b]
		.map(channel => channel.toString(16).padStart(2, '0'))
		.join('')
	return a === 255 ? `#${rgb}` : `#${rgb}${a.toString(16).padStart(2, '0')}`
}

function withAlpha(color: string, alpha: number): string {
	const parsed = parseHex(color)
	if (!parsed) return color
	return toHex({ ...parsed, a: Math.round(alpha * 255) })
}

function keepAlpha(mapped: string, original: string): string {
	const source = parseHex(original)
	if (!source || source.a === 255) return mapped
	return withAlpha(mapped, source.a / 255)
}

function lightness(color: Rgba): number {
	return (0.2126 * color.r + 0.7152 * color.g + 0.0722 * color.b) / 255
}

function saturation(color: Rgba): number {
	const max = Math.max(color.r, color.g, color.b)
	const min = Math.min(color.r, color.g, color.b)
	return max === 0 ? 0 : (max - min) / max
}

function shadeByLightness(
	value: number,
	dark: string,
	mid: string,
	bright: string,
): string {
	if (value < 0.18) return dark
	if (value < 0.55) return mid
	return bright
}

function scaleByStep(name: string, colors: string[]): string {
	const match = name.match(/(\d+)/)
	const step = match ? Number(match[1]) : 50
	const t = Math.min(1, Math.max(0, step / 100))
	const index = Math.min(colors.length - 1, Math.round(t * (colors.length - 1)))
	return colors[index]!
}

function paletteFor(base: ThemeBase): HackerPalette {
	return base === 'light' ? LightPalette : DarkPalette
}

function remapNeutral(palette: HackerPalette, original: Rgba): string {
	const value = lightness(original)
	if (value < 0.04) return palette.bg4
	if (value < 0.08) return palette.bg3
	if (value < 0.14) return palette.bg2
	if (value < 0.22) return palette.bg1
	if (value < 0.4) return palette.text5
	if (value < 0.55) return palette.text4
	if (value < 0.7) return palette.text3
	if (value < 0.85) return palette.text2
	return palette.text1
}

function remapRawColor(
	name: string,
	value: string,
	palette: HackerPalette,
): string {
	if (name === 'TRANSPARENT') return '#00000000'
	const parsed = parseHex(value)
	if (!parsed) return value

	let mapped = value
	if (name === 'BLACK' || name.startsWith('OPACITY_BLACK')) mapped = palette.bg4
	else if (name === 'WHITE' || name.startsWith('OPACITY_WHITE'))
		mapped = palette.text1
	else if (/^(BRAND|BLURPLE|OPACITY_BLURPLE)/.test(name))
		mapped = scaleByStep(name, [
			palette.green5,
			palette.green4,
			palette.green3,
			palette.green2,
			palette.green1,
		])
	else if (/^GREEN/.test(name) || name.startsWith('OPACITY_GREEN'))
		mapped = scaleByStep(name, [
			palette.green5,
			palette.green4,
			palette.green3,
			palette.green2,
			palette.green1,
		])
	else if (/^RED/.test(name) || name.startsWith('OPACITY_RED'))
		mapped = scaleByStep(name, [
			palette.red5,
			palette.red4,
			palette.red3,
			palette.red2,
			palette.red1,
		])
	else if (/^(YELLOW|ORANGE)/.test(name) || name.startsWith('OPACITY_YELLOW'))
		mapped = scaleByStep(name, [
			palette.yellow5,
			palette.yellow4,
			palette.yellow3,
			palette.yellow2,
			palette.yellow1,
		])
	else if (/^BLUE/.test(name) || name.startsWith('ILLO_BLUE'))
		mapped = scaleByStep(name, [
			palette.blue5,
			palette.blue4,
			palette.blue3,
			palette.blue2,
			palette.blue1,
		])
	else if (
		/^(PURPLE|PREMIUM|PLUM_FOR)/.test(name) ||
		name.startsWith('ILLO_PURPLE') ||
		name.startsWith('ILLO_PINK') ||
		name === 'GUILD_BOOSTING_PINK'
	)
		mapped = scaleByStep(name, [
			palette.purple5,
			palette.purple4,
			palette.purple3,
			palette.purple2,
			palette.purple1,
		])
	else if (name.startsWith('ILLO_ORANGE'))
		mapped = scaleByStep(name, [
			palette.yellow5,
			palette.yellow4,
			palette.yellow3,
			palette.yellow2,
			palette.yellow1,
		])
	else if (/^(NEUTRAL|PRIMARY|PLUM)_/.test(name) || /^OPACITY_\d+$/.test(name))
		mapped = remapNeutral(palette, parsed)
	else if (saturation(parsed) < 0.12) mapped = remapNeutral(palette, parsed)
	else if (parsed.g > parsed.r && parsed.g > parsed.b)
		mapped = shadeByLightness(
			lightness(parsed),
			palette.green5,
			palette.green3,
			palette.green1,
		)
	else if (parsed.r > parsed.g && parsed.r > parsed.b)
		mapped = shadeByLightness(
			lightness(parsed),
			palette.red5,
			palette.red3,
			palette.red1,
		)
	else if (parsed.b > parsed.r)
		mapped = shadeByLightness(
			lightness(parsed),
			palette.blue5,
			palette.blue3,
			palette.blue1,
		)

	return keepAlpha(mapped, value)
}

function originalSemanticColor(
	name: string,
	base: ThemeBase,
	raw: Record<string, string>,
	definitions?: SemanticDefinitions,
): string | undefined {
	const definition = definitions?.[name]?.[base]
	if (typeof definition === 'string') return definition
	if (definition?.raw) {
		const value = raw[definition.raw]
		if (!value) return undefined
		if (definition.opacity != null && definition.opacity < 1)
			return withAlpha(value, definition.opacity)
		return value
	}
	return raw[name]
}

function has(name: string, ...parts: string[]): boolean {
	return parts.some(part => name.includes(part))
}

function mapSemanticColor(
	name: string,
	base: ThemeBase,
	original: string | undefined,
): string {
	const palette = paletteFor(base)
	const parsed = original ? parseHex(original) : undefined

	if (name === 'ICON_TRANSPARENT' || original === '#00000000')
		return '#00000000'
	if (has(name, 'SCRIM', 'BACKDROP')) return palette.scrim
	if (has(name, 'MENTION'))
		return has(name, 'FOREGROUND', 'TEXT') ? palette.purple1 : palette.mention
	if (has(name, 'HIGHLIGHT', 'REPLY')) return palette.reply
	if (has(name, 'STATUS_ONLINE', 'FEEDBACK_POSITIVE', 'SUCCESS', 'CONNECTED'))
		return has(name, 'BACKGROUND', 'BORDER') ? palette.active : palette.online
	if (has(name, 'STATUS_IDLE', 'WARNING', 'FEEDBACK_WARNING'))
		return has(name, 'BACKGROUND', 'BORDER') ? palette.yellow5 : palette.idle
	if (has(name, 'STATUS_DND', 'DANGER', 'CRITICAL', 'ERROR', 'VOICE_MUTED'))
		return has(name, 'BACKGROUND') && !has(name, 'TEXT')
			? palette.red4
			: palette.dnd
	if (has(name, 'STATUS_OFFLINE')) return palette.offline
	if (has(name, 'STREAMING', 'PREMIUM', 'EXPRESSIVE', 'EPIC', 'MYTHIC'))
		return has(name, 'TEXT') ? palette.purple1 : palette.streaming
	if (name === 'BACKGROUND_CODE' || name === 'SPOILER_HIDDEN_BACKGROUND')
		return palette.code
	if (has(name, 'MESSAGE_HOVER')) return palette.messageHover
	if (has(name, 'CONTROL_PRIMARY_TEXT', 'OVERLAY_PRIMARY_TEXT'))
		return palette.text0
	if (
		!has(name, 'BORDER') &&
		(has(name, 'CONTROL_PRIMARY', 'BACKGROUND_BRAND', 'BACKGROUND_ACCENT') ||
			name === 'CHAT_INPUT_SEND_BUTTON_ACTIVE_BACKGROUND' ||
			name === 'SWITCH_BACKGROUND_SELECTED_DEFAULT' ||
			name === 'CHECKBOX_BACKGROUND_SELECTED_DEFAULT' ||
			name === 'REDESIGN_INPUT_CONTROL_SELECTED')
	)
		return has(name, 'TEXT', 'ICON') ? palette.text0 : palette.accent3
	if (has(name, 'LINK', 'TEXT_BRAND', 'TEXT_STRONG', 'HEADER', 'HEADING'))
		return palette.text1
	if (has(name, 'TEXT_MUTED', 'TEXT_SUBTLE', 'PLACEHOLDER', 'MUTED_TEXT'))
		return palette.text3
	if (name === 'TEXT_OVERLAY_LIGHT' || name === 'WHITE') return palette.text1
	if (has(name, 'TEXT', 'ICON')) return palette.text2
	if (has(name, 'HOVER', 'MOD_SUBTLE')) return palette.hover
	if (has(name, 'ACTIVE', 'SELECTED', 'MOD_STRONG')) return palette.active
	if (has(name, 'BORDER', 'SPINE', 'DIVIDER')) return palette.border
	if (has(name, 'LOWEST', 'KEYBOARD')) return palette.bg4
	if (has(name, 'SURFACE_HIGHEST', 'FLOATING', 'TOAST', 'ALERT', 'ACTIONSHEET'))
		return palette.bg2
	if (
		has(
			name,
			'BACKGROUND',
			'PANEL',
			'CARD',
			'EMBED',
			'INPUT',
			'CHAT',
			'CHANNEL',
			'COMPOSER',
		)
	)
		return parsed && lightness(parsed) > 0.12 ? palette.bg1 : palette.bg3

	if (parsed) return remapNeutral(palette, parsed)
	return palette.text2
}

export function hackerColors(
	raw: Record<string, string>,
	semanticNames: Iterable<string>,
	definitions?: SemanticDefinitions,
): ThemeColors {
	const rawOut: Record<string, string> = {}
	for (const [name, value] of Object.entries(raw))
		rawOut[name] = remapRawColor(name, value, DarkPalette)

	const semantic = {} as NonNullable<ThemeColors['semantic']>
	const names = new Set(semanticNames)
	if (definitions) for (const name of Object.keys(definitions)) names.add(name)

	for (const base of Bases) {
		const colors: Record<string, string> = {}
		for (const name of names) {
			colors[name] = mapSemanticColor(
				name,
				base,
				originalSemanticColor(name, base, raw, definitions),
			)
		}
		semantic[base] = colors
	}

	return { semantic, raw: rawOut }
}
