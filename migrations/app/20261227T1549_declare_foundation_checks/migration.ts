#!/usr/bin/env -S node
import type { Contract as Start } from '../../snapshots/63ec50794e70e95ace38d02d15f12f52f197d9fc3d4031153d2c7c28996aac29/contract';
import startContract from '../../snapshots/63ec50794e70e95ace38d02d15f12f52f197d9fc3d4031153d2c7c28996aac29/contract.json' with { type: 'json' };
import type { Contract as End } from '../../snapshots/a179d929784dd97689e26ca7532ae20e9dabede6abedb4d431fb599a909f22e9/contract';
import endContract from '../../snapshots/a179d929784dd97689e26ca7532ae20e9dabede6abedb4d431fb599a909f22e9/contract.json' with { type: 'json' };
import { Migration, MigrationCLI, rawSql, sql } from '@prisma/orm-postgres/migration';

export default class M extends Migration<Start, End> {
  override readonly startContractJson = startContract;
  override readonly endContractJson = endContract;

  override get operations() {
    return [
      rawSql({
        id: 'foundation.replace_legacy_check_names',
        label: 'Replace legacy foundation check names',
        operationClass: 'widening',
        target: { id: 'postgres' },
        precheck: [],
        execute: [
          {
            description: 'drop legacy custom checks',
            sql: `ALTER TABLE public.event DROP CONSTRAINT IF EXISTS event_entry_limits_check;
              ALTER TABLE public.outbox_event DROP CONSTRAINT IF EXISTS outbox_attempts_check;
              ALTER TABLE public.rule_revision DROP CONSTRAINT IF EXISTS rule_revision_version_check;
              ALTER TABLE public.tournament
                DROP CONSTRAINT IF EXISTS tournament_daily_match_limit_check,
                DROP CONSTRAINT IF EXISTS tournament_date_order_check,
                DROP CONSTRAINT IF EXISTS tournament_entry_window_check,
                DROP CONSTRAINT IF EXISTS tournament_match_minutes_check,
                DROP CONSTRAINT IF EXISTS tournament_rest_minutes_check;`,
          },
        ],
        postcheck: [
          {
            description: 'legacy custom checks are absent',
            sql: `SELECT COUNT(*) = 0 AS "result"
              FROM pg_catalog.pg_constraint
              WHERE conname IN (
                'event_entry_limits_check',
                'outbox_attempts_check',
                'rule_revision_version_check',
                'tournament_daily_match_limit_check',
                'tournament_date_order_check',
                'tournament_entry_window_check',
                'tournament_match_minutes_check',
                'tournament_rest_minutes_check'
              )`,
          },
        ],
      }),
      this.addCheckConstraint({
        schema: 'public',
        table: 'event',
        constraint: 'business_event_entry_limits_838d3c9f',
        expression: sql`minimum_entries >= 2 AND (maximum_entries IS NULL OR maximum_entries >= minimum_entries)`,
      }),
      this.addCheckConstraint({
        schema: 'public',
        table: 'outbox_event',
        constraint: 'business_outbox_attempts_b3d879c1',
        expression: sql`attempts >= 0`,
      }),
      this.addCheckConstraint({
        schema: 'public',
        table: 'rule_revision',
        constraint: 'business_rule_revision_versions_1bd15b5a',
        expression: sql`version > 0 AND schema_version > 0`,
      }),
      this.addCheckConstraint({
        schema: 'public',
        table: 'tournament',
        constraint: 'business_tournament_daily_limit_b4619e3b',
        expression: sql`max_matches_per_day > 0`,
      }),
      this.addCheckConstraint({
        schema: 'public',
        table: 'tournament',
        constraint: 'business_tournament_date_order_a710e474',
        expression: sql`end_date >= start_date`,
      }),
      this.addCheckConstraint({
        schema: 'public',
        table: 'tournament',
        constraint: 'business_tournament_entry_window_361db519',
        expression: sql`entry_opens_at IS NULL OR entry_closes_at IS NULL OR entry_closes_at >= entry_opens_at`,
      }),
      this.addCheckConstraint({
        schema: 'public',
        table: 'tournament',
        constraint: 'business_tournament_match_minutes_14d50868',
        expression: sql`default_match_minutes > 0`,
      }),
      this.addCheckConstraint({
        schema: 'public',
        table: 'tournament',
        constraint: 'business_tournament_rest_minutes_595ab066',
        expression: sql`default_rest_minutes >= 0`,
      }),
    ];
  }
}

MigrationCLI.run(import.meta.url, M);
