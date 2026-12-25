/**
 * Hacker theme for Valenced.
 * Colors come from the Equicord Hacker CSS theme: Matrix green on pure black.
 */

/// <reference types="@valenced/themes-api" />

import { Tokens } from '@valenced/discord/common/tokens'
import { hackerColors } from './colors'
import { FallbackSemanticKeys } from './keys'
import type { SemanticDefinitions } from './colors'

function semanticDefinitions(): SemanticDefinitions | undefined {
	try {
		const definitions = Tokens?.SemanticColor
		if (definitions && typeof definitions === 'object')
			return definitions as SemanticDefinitions
	} catch {
		// Tokens can be unavailable during the first theme preview.
	}
	return undefined
}

function semanticNames(definitions?: SemanticDefinitions): string[] {
	if (definitions) return Object.keys(definitions)
	return [...FallbackSemanticKeys]
}

export default plugin({
	preInit({ themes }) {
		themes.registerGroup('hacker', {
			name: 'Hacker',
			description: 'Matrix green on pure black, with an AMOLED dark palette.',
		})

		themes.registerTheme('hacker', 'matrix', {
			name: 'Hacker',
			description:
				'Terminal-inspired Matrix green (#00ff41) on pure black (#000000).',
			getColors: discord => {
				const definitions = semanticDefinitions()
				return hackerColors(
					discord.raw,
					semanticNames(definitions),
					definitions,
				)
			},
		})
	},
})
