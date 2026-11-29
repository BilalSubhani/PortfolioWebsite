import Readme from './Readme';
import { ContactPanel, GitLog, Issues, LabPanel, ManPage, Repos, StackPanel, Whoami } from './Sections';

// The System mode: the portfolio as a tool you operate. Sections are files and commands
// (README, whoami, issues/, lab/, stack.json, repos/, git log, man, contact.sh), number keys
// jump between them, and the terminal is the main way around.
export default function System() {
  return (
    <div className="mode-dev">
      <Readme />
      <Whoami />
      <Issues />
      <LabPanel />
      <StackPanel />
      <Repos />
      <GitLog />
      <ManPage />
      <ContactPanel />
    </div>
  );
}
