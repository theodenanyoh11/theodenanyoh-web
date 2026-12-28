import { MigrateUpArgs, sql } from '@payloadcms/db-postgres'

// FounderHubOS was shut down on 28 December 2026. This takes it off the site.
// Safe to run twice. The logo file stays in the media library.
export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
    DELETE FROM "projects" WHERE "slug" = 'founderhubos';
    DELETE FROM "site_settings_logo_strip" WHERE "name" = 'FounderHubOS';
  `)
}

// The old entry is in git history, in src/seed/content.ts.
export async function down(): Promise<void> {}
