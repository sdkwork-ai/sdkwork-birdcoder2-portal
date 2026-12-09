export { HeroCommandCenter } from './components/HeroCommandCenter';
export { HeroModelEcosystemStrip } from './components/HeroBackdropArtwork';
export { BirdcoderIdeWorkbench } from './components/BirdcoderIdeWorkbench';
export { SurfacesSection } from './components/SurfacesSection';
export { MultiAgentParitySection } from './components/MultiAgentParitySection';
export { WorkflowContinuitySection } from './components/WorkflowContinuitySection';
export { IDE_VISUAL_COPY } from './data/idePreviewData';
export type {
  IdeWorkspaceFolder,
  IdeTerminalBlock,
  IdeComparisonRow,
  IdeBackgroundTaskItem,
  IdeTimelineTaskItem,
  IdeTimelineReportItem,
  IdeVisualCopy,
} from './data/idePreviewData';
export {
  AGENT_RUNTIME_SPECS,
  INITIAL_PARALLEL_LANES,
  MULTI_AGENT_UI_COPY,
  getAgentRuntimeSpec,
  filterAgentLanes,
  advanceLaneStatus,
  launchParallelAgentTask,
} from './utils/agentRuntimes';
export type {
  AgentRuntimeId,
  AgentRuntimeSpec,
  AgentLaneStatus,
  ParallelAgentLane,
  MultiAgentSectionCopy,
} from './utils/agentRuntimes';
export { contributeWorkbenchSearch } from './search/workbenchSearch';
