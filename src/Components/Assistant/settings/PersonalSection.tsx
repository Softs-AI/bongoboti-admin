import { Segmented, SelectField, Switch, TextAreaField, TextField } from "@/Components/ui";
import type { AssistantPreferences } from "@/services/assistantServices";
import { SectionTitle, SettingRow } from "./shared";

const LANGUAGES = [
  { value: "auto", label: "Same as my message" },
  { value: "bangla", label: "বাংলা" },
  { value: "banglish", label: "Banglish" },
  { value: "english", label: "English" },
];
const LENGTHS: { value: AssistantPreferences["length"]; label: string }[] = [
  { value: "short", label: "Short" },
  { value: "balanced", label: "Balanced" },
  { value: "detailed", label: "Detailed" },
];
const TONES: { value: AssistantPreferences["tone"]; label: string }[] = [
  { value: "friendly", label: "Friendly" },
  { value: "formal", label: "Formal" },
  { value: "direct", label: "Direct" },
];

/** Fields only: the dialog keeps the draft and saves it. */
const PersonalSection = ({
  draft,
  startersText,
  onChange,
  onStartersChange,
}: {
  draft: AssistantPreferences;
  startersText: string;
  onChange: (change: Partial<AssistantPreferences>) => void;
  onStartersChange: (text: string) => void;
}) => (
  <div>
    <SectionTitle title="Personalization" description="How Advance AI talks to you. Other admins have their own." />
    <SettingRow label="What Advance AI calls you">
      <TextField
        aria-label="What Advance AI calls you"
        className="w-56"
        maxLength={40}
        placeholder="Sir"
        value={draft.nickname}
        onChange={(event) => onChange({ nickname: event.target.value })}
      />
    </SettingRow>
    <SettingRow label="Reply language">
      <SelectField
        aria-label="Reply language"
        className="w-56"
        options={LANGUAGES}
        value={draft.language}
        onChange={(event) => onChange({ language: event.target.value as AssistantPreferences["language"] })}
      />
    </SettingRow>
    <SettingRow label="Reply length">
      <Segmented label="Reply length" value={draft.length} options={LENGTHS} onChange={(length) => onChange({ length })} />
    </SettingRow>
    <SettingRow label="Tone">
      <Segmented label="Tone" value={draft.tone} options={TONES} onChange={(tone) => onChange({ tone })} />
    </SettingRow>
    <SettingRow
      stacked
      label="Your instructions"
      description="Advance AI follows these in every chat. They go to Gemini, so leave out passwords, phone numbers and links."
    >
      <TextAreaField
        aria-label="Your instructions"
        rows={4}
        maxLength={600}
        placeholder="Example: always show the profit first when I ask about sales."
        value={draft.instructions}
        onChange={(event) => onChange({ instructions: event.target.value })}
      />
    </SettingRow>
    <SettingRow
      stacked
      label="Your shortcuts"
      description="Buttons shown on a new chat. One per line, up to 6. Leave empty for the standard ones."
    >
      <TextAreaField
        aria-label="Your shortcuts"
        rows={4}
        placeholder={"ajker order gulo dekhao\nstock kom kon product er?"}
        value={startersText}
        onChange={(event) => onStartersChange(event.target.value)}
      />
    </SettingRow>
    <SettingRow label="Enter sends the message" description="When off, Enter starts a new line and Ctrl + Enter sends.">
      <Switch aria-label="Enter sends the message" checked={draft.enterSends} onChange={(enterSends) => onChange({ enterSends })} />
    </SettingRow>
  </div>
);

export default PersonalSection;
