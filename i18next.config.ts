export default {
  locales: ['en', 'pl', 'uk', 'ru', 'be', 'es', 'de'],
  extract: {
    primaryLanguage: 'en',
    input: 'src/**/*.{js,jsx,ts,tsx}',
    // beUI components carry their own English strings (src/hooks/useMessages.tsx), not our translation keys
    ignore: [
      'src/ui/components/{UITabs,UISwitch,UITooltip,UITable,UICheckbox,UICard,UIModal,UITextField}/**',
      'src/hooks/{useMessages,useDismiss,useTapGesture,useHoverGesture,useFocusTrap}.ts*',
      'src/utils/{ease,touch,layers,mergeRefs,focusable,scrollLock}.ts',
    ],
    output: 'src/locales/{{language}}/{{namespace}}.json',
  },
};
