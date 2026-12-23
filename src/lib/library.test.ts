import { execFileSync } from 'node:child_process';
import { expect, it } from 'vitest';

it('every built-in library recipe passes the library rules', () => {
	const out = execFileSync(process.execPath, ['--experimental-strip-types', 'scripts/validate-library.ts'], {
		encoding: 'utf8'
	});
	expect(out).toMatch(/files valid/);
});

it('every catalog recipe is stored as the schema reads it', async () => {
	// The app copies catalogs in without parsing them, so a field the schema added since the
	// last import (step amounts) would be missing and crash the recipe page.
	const { readFileSync, readdirSync } = await import('node:fs');
	const { recipeSchema } = await import('./recipe/schema.ts');
	for (const file of readdirSync('src/lib/catalog').filter((f) => f.endsWith('.json'))) {
		const { entries } = JSON.parse(readFileSync(`src/lib/catalog/${file}`, 'utf8')) as { entries: { id: string; recipe: unknown }[] };
		for (const { id, recipe } of entries) expect(recipe, `${file}: ${id}`).toEqual(recipeSchema.parse(recipe));
	}
});
