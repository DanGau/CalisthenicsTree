export type Kind = 'strength' | 'movement' | 'mobility'

export type Skill = {
  id: string
  name: string
  branch: string
  tier: number
  lane: number
  requires: string[]
  what: string
  cues: string[]
  challenges: string[]
}

export type Branch = { id: string; name: string; kind: Kind; blurb: string }

export type Option = { label: string; grants?: string[]; focus?: string[] }
export type Question = { id: string; ask: string; options: Option[]; multi?: boolean }

export type Status = 'locked' | 'open' | 'active' | 'mastered'
