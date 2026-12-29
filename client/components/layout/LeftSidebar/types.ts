export interface LeftSidebarProps {
  onOpenSheet?: (investigatorId: string) => void;
  onCreateInvestigator?: () => void;
  activeTab: string;
  setActiveTab: (tab: string) => void;
}
