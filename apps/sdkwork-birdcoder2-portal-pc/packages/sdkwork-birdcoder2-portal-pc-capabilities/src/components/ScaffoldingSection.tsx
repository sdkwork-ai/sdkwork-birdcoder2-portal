import React, { useEffect, useMemo, useState } from 'react';
import {
  Check,
  Copy,
  FileCode2,
  FolderTree,
  Rocket,
  Terminal,
} from 'lucide-react';
import { usePreferences } from '@sdkwork/birdcoder2-portal-pc-commons';
import {
  SCAFFOLD_MODULES,
  SCAFFOLD_TEMPLATES,
  ScaffoldModuleId,
  ScaffoldTemplateId,
} from '@sdkwork/birdcoder2-portal-pc-core';
import { ECOSYSTEM_TRANSLATIONS } from '@sdkwork/birdcoder2-portal-pc-commons';
import {
  buildScaffoldCommand,
  getScaffoldFileTree,
  sanitizeProjectName,
} from '@sdkwork/birdcoder2-portal-pc-core';

export function ScaffoldingSection() {
  const { locale, localizeBrandData, formatBrandText } = usePreferences();
  const eco = localizeBrandData(ECOSYSTEM_TRANSLATIONS[locale].scaffolding);

  const [projectName, setProjectName] = useState('birdcoder-pocket-app');
  const [templateId, setTemplateId] = useState<ScaffoldTemplateId>('web-fullstack');
  const [selectedModules, setSelectedModules] = useState<ScaffoldModuleId[]>([
    'auth',
    'postgres',
    'i18n',
    'ci',
  ]);
  const [activeFilePath, setActiveFilePath] = useState<string>('birdcoder.config.ts');
  const [copiedCmd, setCopiedCmd] = useState(false);
  const [launchedNotice, setLaunchedNotice] = useState<string | null>(null);

  const scaffoldCommand = useMemo(
    () => formatBrandText(buildScaffoldCommand(templateId, projectName, selectedModules)),
    [templateId, projectName, selectedModules, formatBrandText]
  );

  const fileTree = useMemo(
    () => localizeBrandData(getScaffoldFileTree(templateId, projectName, selectedModules)),
    [templateId, projectName, selectedModules, localizeBrandData]
  );

  useEffect(() => {
    if (!fileTree.some((node) => node.path === activeFilePath)) {
      setActiveFilePath(fileTree[0]?.path ?? formatBrandText('birdcoder.config.ts'));
    }
  }, [fileTree, activeFilePath, formatBrandText]);

  const activeFile = fileTree.find((node) => node.path === activeFilePath) ?? fileTree[0];

  const handleSelectTemplate = (nextTemplate: ScaffoldTemplateId) => {
    setTemplateId(nextTemplate);
    const tpl = SCAFFOLD_TEMPLATES.find((item) => item.id === nextTemplate);
    if (tpl) {
      setSelectedModules(tpl.defaultModules);
    }
    setLaunchedNotice(null);
  };

  const toggleModule = (mod: ScaffoldModuleId) => {
    setSelectedModules((prev) =>
      prev.includes(mod) ? prev.filter((item) => item !== mod) : [...prev, mod]
    );
    setLaunchedNotice(null);
  };

  const handleCopyCommand = async () => {
    try {
      await navigator.clipboard.writeText(scaffoldCommand);
    } catch {
      // Clipboard fallback
    }
    setCopiedCmd(true);
    window.setTimeout(() => setCopiedCmd(false), 1800);
  };

  const handleLaunchScaffold = () => {
    const safeProject = sanitizeProjectName(projectName);
    setLaunchedNotice(eco.launchedFeedback.replace('{project}', safeProject));
  };

  return (
    <section
      id="scaffolding"
      className="scroll-mt-16 py-12 sm:py-16 bg-white dark:bg-[#060D1A] border-t border-[#0B1B36]/[0.05] dark:border-white/[0.05] transition-colors duration-200"
    >
      <div className="max-w-[1520px] min-[1720px]:max-w-[1680px] mx-auto px-5 sm:px-8 xl:px-10">
        <div className="max-w-2xl mb-8 sm:mb-10">
          <p className="text-[13px] font-medium text-[#2563EB] dark:text-[#38BDF8] mb-2">
            {eco.kicker}
          </p>
          <h2
            className="text-3xl sm:text-4xl lg:text-[40px] font-semibold tracking-[-0.03em] leading-[1.12] text-[#0B1B36] dark:text-white mb-3"
            style={{ textWrap: 'balance' }}
          >
            {eco.headline}
          </h2>
          <p className="text-[15px] sm:text-base leading-[1.6] text-[#4B6488] dark:text-[#93ACD3]">
            {eco.subhead}
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-stretch">
          {/* Left Builder Controls — Flat Borderless Tonal Cards */}
          <div className="lg:col-span-5 space-y-6">
            {/* Project Name Input */}
            <div>
              <label
                htmlFor="scaffold-project-name"
                className="block text-xs font-medium text-[#4B6488] dark:text-[#93ACD3] mb-2"
              >
                {eco.projectLabel}
              </label>
              <input
                id="scaffold-project-name"
                type="text"
                value={projectName}
                onChange={(e) => {
                  setProjectName(e.target.value);
                  setLaunchedNotice(null);
                }}
                className="w-full rounded-xl bg-[#F3F7FF] dark:bg-[#0E1C36] ring-1 ring-[#0B1B36]/[0.07] dark:ring-white/[0.08] px-4 py-2.5 text-sm font-mono text-[#0B1B36] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#2563EB]/45 dark:focus:ring-[#3B82F6]/55 transition-shadow"
              />
            </div>

            {/* Architecture Templates */}
            <div>
              <p className="text-xs font-medium text-[#4B6488] dark:text-[#93ACD3] mb-2.5">
                {eco.templateLabel}
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {SCAFFOLD_TEMPLATES.map((tpl) => {
                  const active = templateId === tpl.id;
                  const tCopy = eco.templates[tpl.id];
                  return (
                    <button
                      key={tpl.id}
                      type="button"
                      onClick={() => handleSelectTemplate(tpl.id)}
                      aria-pressed={active}
                      className={`text-left p-3.5 rounded-xl transition-colors cursor-pointer ${
                        active
                          ? 'bg-[#2563EB] text-white shadow-xs'
                          : 'bg-[#F3F7FF] dark:bg-[#0E1C36] ring-1 ring-[#0B1B36]/[0.06] dark:ring-white/[0.07] text-[#0B1B36] dark:text-white hover:bg-[#E6EFFD] dark:hover:bg-[#142647]'
                      }`}
                    >
                      <p className="text-xs font-semibold mb-1">{tCopy.name}</p>
                      <p
                        className={`text-[11px] leading-snug ${
                          active ? 'text-white/85' : 'text-[#4B6488] dark:text-[#93ACD3]'
                        }`}
                      >
                        {tCopy.stack}
                      </p>
                      <p
                        className={`text-[10px] font-mono mt-2 ${
                          active ? 'text-[#BAE6FD]' : 'text-[#2563EB] dark:text-[#38BDF8]'
                        }`}
                      >
                        {tCopy.runtime}
                      </p>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Optional Engineering Modules */}
            <div>
              <p className="text-xs font-medium text-[#4B6488] dark:text-[#93ACD3] mb-2.5">
                {eco.modulesLabel}
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {SCAFFOLD_MODULES.map((mod) => {
                  const checked = selectedModules.includes(mod.id);
                  return (
                    <button
                      key={mod.id}
                      type="button"
                      onClick={() => toggleModule(mod.id)}
                      aria-pressed={checked}
                      className={`flex items-center justify-between gap-2 px-3 py-2.5 rounded-xl text-xs font-medium transition-colors cursor-pointer ${
                        checked
                          ? 'bg-[#E5EEFE] dark:bg-[#162B52] text-[#0B1B36] dark:text-white'
                          : 'bg-[#F3F7FF] dark:bg-[#0E1C36] text-[#4B6488] dark:text-[#93ACD3] hover:text-[#0B1B36] dark:hover:text-white'
                      }`}
                    >
                      <span className="truncate">{eco.modules[mod.id]}</span>
                      <span
                        className={`w-4 h-4 rounded-md flex items-center justify-center shrink-0 transition-colors ${
                          checked
                            ? 'bg-[#2563EB] text-white'
                            : 'bg-white dark:bg-[#0B172E]'
                        }`}
                      >
                        {checked && <Check className="w-3 h-3" />}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Right Live CLI & Project Tree Workbench (Flat Navy Layers, Zero Borders) */}
          <div className="lg:col-span-7 rounded-2xl bg-[#071226] text-[#EFF6FF] ring-1 ring-white/[0.09] shadow-[0_22px_60px_-20px_rgba(2,6,17,0.55)] overflow-hidden flex flex-col justify-between">
            {/* CLI Bar */}
            <div className="px-5 py-4 bg-[#0D1E3D] space-y-2.5">
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-2 text-xs text-[#93ACD3]">
                  <Terminal className="w-3.5 h-3.5 text-[#38BDF8]" />
                  <span>{eco.cliHeader}</span>
                </div>
                <button
                  type="button"
                  onClick={handleCopyCommand}
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-[#CFE1FF] hover:text-white cursor-pointer whitespace-nowrap"
                >
                  {copiedCmd ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-[#38BDF8]" />
                      <span className="text-[#38BDF8]">{eco.copiedCmd}</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" />
                      <span>{eco.copyCmd}</span>
                    </>
                  )}
                </button>
              </div>
              <div className="rounded-xl bg-[#071226] px-3.5 py-2.5 font-mono text-xs text-[#7DD3FC] overflow-x-auto">
                <span className="text-[#7B97C4] select-none">$ </span>
                {scaffoldCommand}
              </div>
            </div>

            {/* File Tree + Live Preview */}
            <div className="grid grid-cols-1 md:grid-cols-12 flex-1 min-h-[320px] lg:min-h-[380px] xl:min-h-[420px] 2xl:min-h-[460px] gap-px bg-[#0D1E3D]">
              <div className="md:col-span-4 bg-[#09162E] p-4 space-y-1.5">
                <div className="flex items-center gap-2 text-[11px] font-medium text-[#93ACD3] mb-2.5">
                  <FolderTree className="w-3.5 h-3.5 text-[#38BDF8]" />
                  <span>{eco.fileTreeLabel}</span>
                </div>
                {fileTree.map((node) => {
                  const active = node.path === activeFile?.path;
                  return (
                    <button
                      key={node.path}
                      type="button"
                      onClick={() => setActiveFilePath(node.path)}
                      className={`w-full flex items-center gap-2 px-2.5 py-2 rounded-lg text-left font-mono text-xs transition-colors cursor-pointer ${
                        active
                          ? 'bg-[#2563EB] text-white'
                          : 'text-[#B6CAEB] hover:text-white hover:bg-[#102244]'
                      }`}
                    >
                      <FileCode2
                        className={`w-3.5 h-3.5 shrink-0 ${
                          active ? 'text-white' : 'text-[#38BDF8]'
                        }`}
                      />
                      <span className="truncate">{node.path}</span>
                    </button>
                  );
                })}
              </div>

              <div className="md:col-span-8 p-4 sm:p-5 bg-[#071226] flex flex-col">
                <div className="flex items-center justify-between text-[11px] text-[#93ACD3] mb-3">
                  <span>{eco.previewLabel}</span>
                  <span className="font-mono text-[#E2ECFF]">{activeFile?.path}</span>
                </div>
                <pre className="codex-scroll flex-1 font-mono text-[11.5px] leading-[1.65] text-[#D6E4FA] overflow-x-auto whitespace-pre">
                  <code>{activeFile?.code}</code>
                </pre>
              </div>
            </div>

            {/* Workbench Bottom Bar */}
            <div className="px-5 py-3.5 bg-[#0D1E3D] flex flex-wrap items-center justify-between gap-3">
              <span className="text-xs text-[#93ACD3] font-mono tabular-nums">
                {launchedNotice ? (
                  <span className="text-[#7DD3FC] font-sans">{launchedNotice}</span>
                ) : (
                  eco.statsLabel
                    .replace('{files}', String(fileTree.length))
                    .replace('{modules}', String(selectedModules.length))
                )}
              </span>
              <button
                type="button"
                onClick={handleLaunchScaffold}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-medium bg-[#2563EB] text-white hover:bg-[#1D4ED8] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Rocket className="w-3.5 h-3.5 shrink-0" />
                <span>{eco.launchBtn}</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
