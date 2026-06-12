/**
 * Shared Types
 * University Strategy OS
 */

// ── Re-export DB types ────────────────────────────────────────────────────────
export type { InferSelectModel, InferInsertModel } from 'drizzle-orm'

// ── Builder state (tracks onboarding progress) ───────────────────────────────
export interface BuilderProgress {
  institutionComplete: boolean
  unitsComplete: boolean
  cycleComplete: boolean
  purposeComplete: boolean
  pillarsComplete: boolean
  objectivesComplete: boolean
  goalsComplete: boolean
  kpisComplete: boolean
  targetsComplete: boolean
  actionsComplete: boolean
  allComplete: boolean
}

export type BuilderStep =
  | 'institution'
  | 'units'
  | 'cycle'
  | 'purpose'
  | 'pillars'
  | 'objectives'
  | 'goals'
  | 'kpis'
  | 'targets'
  | 'actions'

// ── API response shape ────────────────────────────────────────────────────────
export interface ApiResponse<T = unknown> {
  data?: T
  error?: string
  message?: string
}

// ── Cockpit aggregated view ───────────────────────────────────────────────────
export interface CockpitSummary {
  institutionName: string
  cycleName: string
  year: number
  overallRate: number
  overallStatus: string
  pillars: PillarSummary[]
  lastUpdated: string
}

export interface PillarSummary {
  id: string
  name: string
  color?: string
  icon?: string
  overallRate: number
  status: string
  objectives: ObjectiveSummary[]
}

export interface ObjectiveSummary {
  id: string
  name: string
  overallRate: number
  kpiCount: number
  dataCount: number
}

// ── Report types ──────────────────────────────────────────────────────────────
export type ReportType =
  | 'annual_progress'
  | 'pillar_breakdown'
  | 'kpi_detail'
  | 'unit_performance'
  | 'executive_summary'
  | 'data_completeness'
  | 'trend_analysis'
  | 'at_risk_report'
  | 'exceeded_report'
  | 'benchmark_comparison'
  | 'action_plan_status'
  | 'five_year_trajectory'
  | 'board_report'
  | 'accreditation_pack'

export type ExportFormat = 'pdf' | 'excel' | 'json'
