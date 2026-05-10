"use client";

import {
  Briefcase,
  ChevronRight,
  FolderGit2,
  GraduationCap,
  Newspaper,
  Pencil,
  Plus,
  Save,
  Trash2,
  User,
  Wrench,
  XIcon,
} from "lucide-react";
import { useCallback, useState } from "react";
import {
  saveEducation,
  saveExperiences,
  saveHeadlines,
  saveProfile,
  saveProjects,
  saveSkills,
} from "@/app/(app)/data/actions";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";

interface NamedDescItem {
  id?: string;
  name: string;
  description: string;
}

interface SkillItem {
  id?: string;
  name: string;
}

interface FormState {
  profile: {
    name: string;
    email: string;
    summary: string;
    location: string;
    phoneNumber: string;
  };
  experiences: NamedDescItem[];
  education: NamedDescItem[];
  projects: NamedDescItem[];
  headlines: NamedDescItem[];
  skills: SkillItem[];
}

const sections = [
  { id: "profile", label: "Profile", icon: User },
  { id: "experience", label: "Experience", icon: Briefcase },
  { id: "education", label: "Education", icon: GraduationCap },
  { id: "projects", label: "Projects", icon: FolderGit2 },
  { id: "headlines", label: "Headlines", icon: Newspaper },
  { id: "skills", label: "Skills", icon: Wrench },
] as const;

function SkillsSelector({
  availableSkills,
  selectedSkills,
  onChange,
}: {
  availableSkills: SkillItem[];
  selectedSkills: SkillItem[];
  onChange: (skills: SkillItem[]) => void;
}) {
  const [input, setInput] = useState("");
  const [open, setOpen] = useState(false);

  const normalizedInput = input.trim().toLowerCase();

  const filtered = availableSkills.filter(
    (s) =>
      s.name.toLowerCase().includes(normalizedInput) &&
      !selectedSkills.some(
        (sel) => sel.name.toLowerCase() === s.name.toLowerCase(),
      ),
  );

  const canCreate =
    normalizedInput &&
    !availableSkills.some((s) => s.name.toLowerCase() === normalizedInput) &&
    !selectedSkills.some((s) => s.name.toLowerCase() === normalizedInput);

  const addSkill = useCallback(
    (name: string, id?: string) => {
      onChange([...selectedSkills, { id, name }]);
      setInput("");
      setOpen(false);
    },
    [selectedSkills, onChange],
  );

  const removeSkill = useCallback(
    (index: number) => {
      onChange(selectedSkills.filter((_, i) => i !== index));
    },
    [selectedSkills, onChange],
  );

  return (
    <div className="flex flex-col gap-2">
      <div className="flex flex-wrap gap-1.5">
        {selectedSkills.map((s, idx) => (
          <Badge key={s.name} variant="secondary">
            {s.name}
            <button
              type="button"
              onClick={() => removeSkill(idx)}
              className="ml-1 inline-flex cursor-pointer items-center rounded-sm hover:bg-accent"
            >
              <XIcon className="size-3" />
            </button>
          </Badge>
        ))}
      </div>
      <div className="relative">
        <Input
          value={input}
          onChange={(e) => {
            setInput(e.target.value);
            if (!open) setOpen(true);
          }}
          onFocus={() => setOpen(true)}
          placeholder="Type to search or create a skill..."
        />
        {open && (
          <div className="absolute z-50 mt-1 w-full rounded-lg border bg-popover shadow-lg">
            <div className="max-h-60 overflow-auto p-1">
              {filtered.length === 0 && !canCreate && (
                <div className="px-3 py-2 text-sm text-muted-foreground">
                  No skills found
                </div>
              )}
              {filtered.map((s) => (
                <button
                  key={s.id ?? s.name}
                  type="button"
                  onClick={() => addSkill(s.name, s.id)}
                  className="flex w-full items-center gap-2 rounded-sm px-3 py-2 text-sm text-left hover:bg-accent hover:text-accent-foreground"
                >
                  {s.name}
                </button>
              ))}
              {canCreate && (
                <button
                  type="button"
                  onClick={() => addSkill(input.trim())}
                  className="flex w-full items-center gap-2 rounded-sm px-3 py-2 text-sm text-left hover:bg-accent hover:text-accent-foreground"
                >
                  <Plus className="size-4" />
                  Create &quot;{input.trim()}&quot;
                </button>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function SaveableListSection({
  title,
  description,
  initialItems,
  onSave,
}: {
  title: string;
  description: string;
  initialItems: NamedDescItem[];
  onSave: (
    items: NamedDescItem[],
  ) => Promise<{ success: boolean; error?: string }>;
}) {
  const [items, setItems] = useState(initialItems);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [editingIndex, setEditingIndex] = useState<number | null>(null);
  const [editName, setEditName] = useState("");
  const [editDescription, setEditDescription] = useState("");
  const [addName, setAddName] = useState("");
  const [addDescription, setAddDescription] = useState("");

  const handleSave = async () => {
    setSaving(true);
    const result = await onSave(items);
    setSaving(false);
    if (result.success) {
      setSaved(true);
      setTimeout(() => setSaved(false), 3000);
    }
  };

  const startEditing = (index: number) => {
    setEditingIndex(index);
    setEditName(items[index].name);
    setEditDescription(items[index].description);
  };

  const cancelEditing = () => {
    setEditingIndex(null);
  };

  const confirmEdit = () => {
    if (editingIndex === null) return;
    setItems((prev) =>
      prev.map((item, i) =>
        i === editingIndex
          ? { ...item, name: editName, description: editDescription }
          : item,
      ),
    );
    setEditingIndex(null);
  };

  const addItem = () => {
    if (!addName.trim() && !addDescription.trim()) return;
    setItems((prev) => [
      ...prev,
      { name: addName, description: addDescription },
    ]);
    setAddName("");
    setAddDescription("");
  };

  const removeItem = (index: number) => {
    setItems((prev) => prev.filter((_, i) => i !== index));
    if (editingIndex === index) setEditingIndex(null);
  };

  const empty = items.length === 0;

  return (
    <div className="flex flex-col gap-4">
      <div>
        <h3 className="font-semibold text-lg leading-none">{title}</h3>
        <p className="mt-1 text-muted-foreground text-sm">{description}</p>
      </div>

      <Card>
        <CardContent className="p-4">
          <div className="flex flex-col gap-3">
            <Input
              value={addName}
              onChange={(e) => setAddName(e.target.value)}
              placeholder="Name"
            />
            <Textarea
              value={addDescription}
              onChange={(e) => setAddDescription(e.target.value)}
              placeholder="Description"
              rows={3}
            />
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={addItem}
              className="self-start"
              disabled={!addName.trim() && !addDescription.trim()}
            >
              <Plus className="size-4" />
              Add {title}
            </Button>
          </div>
        </CardContent>
      </Card>

      {empty ? (
        <div className="rounded-lg border border-dashed p-8 text-center">
          <p className="text-sm text-muted-foreground">
            No {title.toLowerCase()} added yet.
          </p>
        </div>
      ) : (
        <div className="overflow-hidden rounded-lg border">
          <table className="w-full">
            <thead>
              <tr className="border-b bg-muted/30">
                <th className="px-4 py-2.5 text-left text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  Name
                </th>
                <th className="px-4 py-2.5 text-left text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  Description
                </th>
                <th className="w-14 px-4 py-2.5" />
              </tr>
            </thead>
            <tbody>
              {items.map((item, i) => {
                const isEditing = editingIndex === i;
                const itemKey = item.id ?? `${title}-${i}`;

                if (isEditing) {
                  return (
                    <tr
                      key={`edit-${itemKey}`}
                      className="border-b last:border-b-0"
                    >
                      <td colSpan={3} className="px-4 py-3">
                        <div className="flex flex-col gap-3">
                          <div className="flex items-start gap-2">
                            <Input
                              value={editName}
                              onChange={(e) => setEditName(e.target.value)}
                              placeholder="Name"
                              className="flex-1"
                            />
                            <Button
                              type="button"
                              size="sm"
                              onClick={confirmEdit}
                            >
                              <Save className="size-3.5" />
                              Save
                            </Button>
                            <Button
                              type="button"
                              variant="outline"
                              size="sm"
                              onClick={() => removeItem(i)}
                              className="text-muted-foreground hover:text-destructive"
                            >
                              <Trash2 className="size-3.5" />
                              Delete
                            </Button>
                            <Button
                              type="button"
                              variant="ghost"
                              size="sm"
                              onClick={cancelEditing}
                            >
                              Cancel
                            </Button>
                          </div>
                          <Textarea
                            value={editDescription}
                            onChange={(e) => setEditDescription(e.target.value)}
                            placeholder="Description"
                            rows={3}
                          />
                        </div>
                      </td>
                    </tr>
                  );
                }

                return (
                  <tr
                    key={itemKey}
                    className="group border-b transition-colors hover:bg-muted/20 last:border-b-0"
                  >
                    <td className="px-4 py-3 text-sm font-medium">
                      {item.name || "\u2014"}
                    </td>
                    <td className="px-4 py-3 text-sm text-muted-foreground">
                      {item.description || "\u2014"}
                    </td>
                    <td className="px-4 py-3">
                      <button
                        type="button"
                        onClick={() => startEditing(i)}
                        className="inline-flex size-7 items-center justify-center rounded-md opacity-0 transition-opacity text-muted-foreground hover:bg-accent hover:text-accent-foreground group-hover:opacity-100"
                      >
                        <Pencil className="size-3.5" />
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {!empty && (
        <div className="flex items-center gap-2">
          {saved && (
            <span className="text-sm text-emerald-600 font-medium">Saved</span>
          )}
          <Button onClick={handleSave} loading={saving} className="self-start">
            <Save className="size-4" />
            Save
          </Button>
        </div>
      )}
    </div>
  );
}

function ProfileSection({
  initialData,
}: {
  initialData: FormState;
  allSkills: SkillItem[];
}) {
  const [editingProfile, setEditingProfile] = useState(false);
  const [profile, setProfile] = useState(initialData.profile);
  const [experiences, setExperiences] = useState(initialData.experiences);
  const [education, setEducation] = useState(initialData.education);
  const [projects, setProjects] = useState(initialData.projects);
  const [headlines, setHeadlines] = useState(initialData.headlines);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [editingEntry, setEditingEntry] = useState<{
    section: "experiences" | "education" | "projects" | "headlines";
    index: number;
  } | null>(null);
  const [editName, setEditName] = useState("");
  const [editDescription, setEditDescription] = useState("");
  const [entrySaving, setEntrySaving] = useState(false);

  const updateProfile = (field: keyof FormState["profile"], value: string) => {
    setProfile((prev) => ({ ...prev, [field]: value }));
  };

  const handleSaveProfile = async () => {
    setSaving(true);
    setError(null);
    const result = await saveProfile(profile);
    setSaving(false);
    if (result.success) {
      setEditingProfile(false);
      setSaved(true);
      setTimeout(() => setSaved(false), 3000);
    } else {
      setError(result.error ?? "Failed to save");
    }
  };

  const handleCancelProfile = () => {
    setProfile(initialData.profile);
    setEditingProfile(false);
    setError(null);
  };

  const startEditing = (
    section: "experiences" | "education" | "projects" | "headlines",
    index: number,
    item: NamedDescItem,
  ) => {
    setEditingEntry({ section, index });
    setEditName(item.name);
    setEditDescription(item.description);
  };

  const cancelEditing = () => {
    setEditingEntry(null);
  };

  const saveEntry = async () => {
    if (!editingEntry) return;
    setEntrySaving(true);

    const { section, index } = editingEntry;
    const updateList = (list: NamedDescItem[]) =>
      list.map((item, i) =>
        i === index
          ? { ...item, name: editName, description: editDescription }
          : item,
      );

    let updatedList: NamedDescItem[];
    let saveFn: (
      items: NamedDescItem[],
    ) => Promise<{ success: boolean; error?: string }>;

    switch (section) {
      case "experiences":
        updatedList = updateList(experiences);
        setExperiences(updatedList);
        saveFn = saveExperiences;
        break;
      case "education":
        updatedList = updateList(education);
        setEducation(updatedList);
        saveFn = saveEducation;
        break;
      case "projects":
        updatedList = updateList(projects);
        setProjects(updatedList);
        saveFn = saveProjects;
        break;
      case "headlines":
        updatedList = updateList(headlines);
        setHeadlines(updatedList);
        saveFn = saveHeadlines;
        break;
    }

    const result = await saveFn(updatedList);
    setEntrySaving(false);
    if (result.success) {
      setEditingEntry(null);
    }
  };

  const renderSection = (
    label: string,
    section: "experiences" | "education" | "projects" | "headlines",
    items: NamedDescItem[],
  ) => {
    if (items.length === 0) return null;
    return (
      <div className="flex flex-col gap-2">
        <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
          {label}
        </h3>
        <div className="overflow-hidden rounded-lg border">
          <table className="w-full">
            <thead>
              <tr className="border-b bg-muted/30">
                <th className="px-4 py-2.5 text-left text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  Name
                </th>
                <th className="px-4 py-2.5 text-left text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  Description
                </th>
                <th className="w-12 px-4 py-2.5" />
              </tr>
            </thead>
            <tbody>
              {items.map((item, i) => {
                const isEditing =
                  editingEntry?.section === section &&
                  editingEntry?.index === i;
                const itemKey = item.id ?? `${section}-${item.name || i}`;

                if (isEditing) {
                  return (
                    <tr
                      key={`edit-${itemKey}`}
                      className="border-b last:border-b-0"
                    >
                      <td colSpan={3} className="px-4 py-3">
                        <div className="flex flex-col gap-3">
                          <div className="flex items-start gap-2">
                            <div className="flex-1">
                              <Input
                                value={editName}
                                onChange={(e) => setEditName(e.target.value)}
                                placeholder="Name"
                              />
                            </div>
                            <Button
                              type="button"
                              size="sm"
                              onClick={saveEntry}
                              loading={entrySaving}
                            >
                              <Save className="size-3.5" />
                              Save
                            </Button>
                            <Button
                              type="button"
                              variant="ghost"
                              size="sm"
                              onClick={cancelEditing}
                            >
                              Cancel
                            </Button>
                          </div>
                          <Textarea
                            value={editDescription}
                            onChange={(e) => setEditDescription(e.target.value)}
                            placeholder="Description"
                            rows={3}
                          />
                        </div>
                      </td>
                    </tr>
                  );
                }

                return (
                  <tr
                    key={itemKey}
                    className="group border-b transition-colors hover:bg-muted/20 last:border-b-0"
                  >
                    <td className="px-4 py-3 text-sm font-medium">
                      {item.name}
                    </td>
                    <td className="px-4 py-3 text-sm text-muted-foreground">
                      {item.description || "\u2014"}
                    </td>
                    <td className="px-4 py-3">
                      <button
                        type="button"
                        onClick={() => startEditing(section, i, item)}
                        className="inline-flex size-7 items-center justify-center rounded-md opacity-0 transition-opacity text-muted-foreground hover:bg-accent hover:text-accent-foreground group-hover:opacity-100"
                      >
                        <Pencil className="size-3.5" />
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    );
  };

  if (editingProfile) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Edit Profile</CardTitle>
          <CardDescription>Update your basic information.</CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="flex flex-col gap-1.5">
              <label htmlFor="edit-name" className="text-sm font-medium">
                Name
              </label>
              <Input
                id="edit-name"
                value={profile.name}
                onChange={(e) => updateProfile("name", e.target.value)}
                placeholder="Your full name"
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <label htmlFor="edit-email" className="text-sm font-medium">
                Email
              </label>
              <Input
                id="edit-email"
                type="email"
                value={profile.email}
                onChange={(e) => updateProfile("email", e.target.value)}
                placeholder="you@example.com"
              />
            </div>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="flex flex-col gap-1.5">
              <label htmlFor="edit-location" className="text-sm font-medium">
                Location
              </label>
              <Input
                id="edit-location"
                value={profile.location}
                onChange={(e) => updateProfile("location", e.target.value)}
                placeholder="City, Country"
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <label htmlFor="edit-phone" className="text-sm font-medium">
                Phone
              </label>
              <Input
                id="edit-phone"
                value={profile.phoneNumber}
                onChange={(e) => updateProfile("phoneNumber", e.target.value)}
                placeholder="+1 234 567 890"
              />
            </div>
          </div>
          <div className="flex flex-col gap-1.5">
            <label htmlFor="edit-summary" className="text-sm font-medium">
              Summary
            </label>
            <Textarea
              id="edit-summary"
              value={profile.summary}
              onChange={(e) => updateProfile("summary", e.target.value)}
              placeholder="A short summary about yourself..."
              rows={4}
            />
          </div>
        </CardContent>
        <CardFooter className="flex items-center justify-between border-t pt-6">
          <div className="flex items-center gap-2 text-sm">
            {saved && (
              <span className="text-emerald-600 font-medium">Saved</span>
            )}
            {error && (
              <span className="text-destructive-foreground">{error}</span>
            )}
          </div>
          <div className="flex gap-2">
            <Button type="button" variant="ghost" onClick={handleCancelProfile}>
              Cancel
            </Button>
            <Button onClick={handleSaveProfile} loading={saving}>
              <Save className="size-4" />
              Save
            </Button>
          </div>
        </CardFooter>
      </Card>
    );
  }

  return (
    <div className="flex flex-col gap-6">
      <Card>
        <CardHeader>
          <div className="flex items-start justify-between">
            <div>
              <CardTitle>Profile</CardTitle>
              <CardDescription>Your personal information.</CardDescription>
            </div>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setEditingProfile(true)}
            >
              <Pencil className="size-3.5" />
              Edit
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <dl className="grid grid-cols-1 gap-x-6 gap-y-3 sm:grid-cols-2">
            <div>
              <dt className="text-sm text-muted-foreground">Name</dt>
              <dd className="text-sm font-medium">
                {profile.name || "\u2014"}
              </dd>
            </div>
            <div>
              <dt className="text-sm text-muted-foreground">Email</dt>
              <dd className="text-sm font-medium">
                {profile.email || "\u2014"}
              </dd>
            </div>
            <div>
              <dt className="text-sm text-muted-foreground">Location</dt>
              <dd className="text-sm font-medium">
                {profile.location || "\u2014"}
              </dd>
            </div>
            <div>
              <dt className="text-sm text-muted-foreground">Phone</dt>
              <dd className="text-sm font-medium">
                {profile.phoneNumber || "\u2014"}
              </dd>
            </div>
            <div className="col-span-1 sm:col-span-2">
              <dt className="text-sm text-muted-foreground">Summary</dt>
              <dd className="mt-0.5 whitespace-pre-wrap text-sm">
                {profile.summary || "\u2014"}
              </dd>
            </div>
          </dl>
        </CardContent>
      </Card>

      {renderSection("Experience", "experiences", experiences)}
      {renderSection("Education", "education", education)}
      {renderSection("Projects", "projects", projects)}
      {renderSection("Headlines", "headlines", headlines)}

      {initialData.skills.length > 0 && (
        <div className="flex flex-col gap-2">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            Skills
          </h3>
          <div className="flex flex-wrap gap-1.5">
            {initialData.skills.map((s) => (
              <Badge key={s.name} variant="secondary">
                {s.name}
              </Badge>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

export function DataForm({
  initialData,
  allSkills,
}: {
  initialData: FormState;
  allSkills: SkillItem[];
}) {
  const [activeSection, setActiveSection] = useState<string>("profile");

  return (
    <div className="flex h-full">
      <aside className="hidden w-56 shrink-0 border-r bg-sidebar md:block">
        <div className="flex flex-col gap-1 p-3">
          <div className="mb-2 px-2">
            <span className="text-xs font-semibold uppercase tracking-wider text-sidebar-foreground/60">
              Sections
            </span>
          </div>
          {sections.map((section) => (
            <button
              key={section.id}
              type="button"
              onClick={() => setActiveSection(section.id)}
              className={cn(
                "flex items-center gap-2 rounded-lg px-3 py-2 text-sm transition-colors",
                activeSection === section.id
                  ? "bg-sidebar-accent font-medium text-sidebar-accent-foreground"
                  : "text-sidebar-foreground hover:bg-sidebar-accent/50 hover:text-sidebar-accent-foreground",
              )}
            >
              <section.icon className="size-4 shrink-0" />
              <span className="flex-1 text-left">{section.label}</span>
              <ChevronRight
                className={cn(
                  "size-3.5 shrink-0 transition-opacity",
                  activeSection === section.id ? "opacity-100" : "opacity-0",
                )}
              />
            </button>
          ))}
        </div>
      </aside>

      <main className="flex-1 overflow-auto">
        <div className="mx-auto max-w-3xl p-6 md:p-10">
          {activeSection === "profile" && (
            <ProfileSection initialData={initialData} allSkills={allSkills} />
          )}
          {activeSection === "experience" && (
            <SaveableListSection
              title="Experience"
              description="Your work history and roles."
              initialItems={initialData.experiences}
              onSave={saveExperiences}
            />
          )}
          {activeSection === "education" && (
            <SaveableListSection
              title="Education"
              description="Schools, degrees, and certifications."
              initialItems={initialData.education}
              onSave={saveEducation}
            />
          )}
          {activeSection === "projects" && (
            <SaveableListSection
              title="Projects"
              description="Notable projects you have worked on."
              initialItems={initialData.projects}
              onSave={saveProjects}
            />
          )}
          {activeSection === "headlines" && (
            <SaveableListSection
              title="Headlines"
              description="Key headlines or achievements."
              initialItems={initialData.headlines}
              onSave={saveHeadlines}
            />
          )}
          {activeSection === "skills" && (
            <SkillsSection
              allSkills={allSkills}
              initialItems={initialData.skills}
            />
          )}
        </div>
      </main>
    </div>
  );
}

function SkillsSection({
  allSkills,
  initialItems,
}: {
  allSkills: SkillItem[];
  initialItems: SkillItem[];
}) {
  const [skills, setSkills] = useState(initialItems);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  const handleSave = async () => {
    setSaving(true);
    const result = await saveSkills(skills);
    setSaving(false);
    if (result.success) {
      setSaved(true);
      setTimeout(() => setSaved(false), 3000);
    }
  };

  return (
    <div className="flex flex-col gap-4">
      <Card>
        <CardHeader>
          <CardTitle>Skills</CardTitle>
          <CardDescription>
            Select from existing skills or create new ones.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <SkillsSelector
            availableSkills={allSkills}
            selectedSkills={skills}
            onChange={setSkills}
          />
        </CardContent>
      </Card>
      <div className="flex items-center gap-2">
        {saved && (
          <span className="text-sm text-emerald-600 font-medium">Saved</span>
        )}
        <Button onClick={handleSave} loading={saving} className="self-start">
          <Save className="size-4" />
          Save
        </Button>
      </div>
    </div>
  );
}
